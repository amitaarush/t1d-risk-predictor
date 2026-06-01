/**
 * predict.ts
 * =================================================================
 * The prediction engine. Pure, deterministic, UI-agnostic.
 *
 * A transparent logistic-regression-style model:
 *   logOdds = intercept + Σ(featureContributions)
 *   probability = sigmoid(logOdds)
 *
 * The `predict()` signature is the stable contract. A future trained model
 * (ONNX / TF.js / exported JSON coefficients) can be swapped in behind it
 * without changing any caller.
 * =================================================================
 */

import type {
  AlleleDosage,
  FeatureContribution,
  RiskInput,
  RiskResult,
  RiskTier,
  SnpDosages,
  SnpId,
} from '@/types';
import { FEATURE_LABELS, MODEL_CONFIG, STANDARD_DISCLAIMER, type ModelConfig } from './weights.config';

export const SNP_IDS: SnpId[] = ['INS', 'PTPN22', 'IL2RA', 'CTLA4', 'IFIH1', 'SH2B3'];

/** Numerically stable logistic sigmoid. */
export function sigmoid(x: number): number {
  if (x >= 0) {
    const z = Math.exp(-x);
    return 1 / (1 + z);
  }
  const z = Math.exp(x);
  return z / (1 + z);
}

function clamp01(x: number): number {
  return Math.min(1, Math.max(0, x));
}

function dosageValue(d: AlleleDosage): { value: number; unknown: boolean } {
  if (d === 'unknown') return { value: 0, unknown: true };
  return { value: d, unknown: false };
}

function direction(contribution: number): FeatureContribution['direction'] {
  if (contribution > 1e-9) return 'increases';
  if (contribution < -1e-9) return 'decreases';
  return 'neutral';
}

function tierFor(probability: number, cfg: ModelConfig): RiskTier {
  if (probability >= cfg.tiers.veryHigh) return 'Very High';
  if (probability >= cfg.tiers.high) return 'High';
  if (probability >= cfg.tiers.moderate) return 'Moderate';
  return 'Low';
}

/** Sum the additive log-odds contribution of all non-HLA SNPs (the GRS). */
function snpGrsContribution(snps: SnpDosages, cfg: ModelConfig): { value: number; unknown: boolean } {
  let total = 0;
  let anyUnknown = false;
  for (const id of SNP_IDS) {
    const { value, unknown } = dosageValue(snps[id]);
    if (unknown) anyUnknown = true;
    total += value * cfg.snps[id];
  }
  return { value: total, unknown: anyUnknown };
}

/**
 * Core prediction. Returns calibrated probability, tier, an uncertainty band,
 * and a transparent per-feature additive attribution (SHAP-like for a linear
 * model: each term's exact contribution to the log-odds).
 */
export function predict(input: RiskInput, config: ModelConfig = MODEL_CONFIG): RiskResult {
  const cfg = config;
  const contributions: FeatureContribution[] = [];
  let unknownCount = 0;

  // --- HLA -----------------------------------------------------------------
  {
    const hla = input.hla;
    const imputed = hla === 'unknown';
    if (imputed) unknownCount++;
    const c = hla === 'unknown' ? 0 : cfg.hla[hla];
    contributions.push({
      feature: 'hla',
      label: FEATURE_LABELS.hla,
      contribution: c,
      direction: direction(c),
      imputed,
    });
  }

  // --- Non-HLA SNP GRS -----------------------------------------------------
  {
    const { value, unknown } = snpGrsContribution(input.snps, cfg);
    if (unknown) unknownCount++;
    contributions.push({
      feature: 'snps',
      label: FEATURE_LABELS.snps,
      contribution: value,
      direction: direction(value),
      imputed: unknown,
    });
  }

  // --- Family history ------------------------------------------------------
  {
    const fh = input.familyHistory;
    const imputed = fh === 'unknown';
    if (imputed) unknownCount++;
    const c = fh === 'unknown' ? 0 : cfg.familyHistory[fh];
    contributions.push({
      feature: 'familyHistory',
      label: FEATURE_LABELS.familyHistory,
      contribution: c,
      direction: direction(c),
      imputed,
    });
  }

  // --- Autoantibodies (optional, very strong) ------------------------------
  {
    const ab = input.autoantibodies;
    const imputed = ab === 'unknown';
    if (imputed) unknownCount++;
    const c = ab === 'unknown' ? 0 : cfg.autoantibodies[ab];
    contributions.push({
      feature: 'autoantibodies',
      label: FEATURE_LABELS.autoantibodies,
      contribution: c,
      direction: direction(c),
      imputed,
    });
  }

  // --- Continuous phenotype (standardized) ---------------------------------
  const p = cfg.phenotype;
  {
    const z = (input.ageYears - p.ageMean) / p.ageSd;
    const c = z * p.agePerSd;
    contributions.push({
      feature: 'age',
      label: FEATURE_LABELS.age,
      contribution: c,
      direction: direction(c),
      imputed: false,
    });
  }
  {
    const z = (input.bmi - p.bmiMean) / p.bmiSd;
    const c = z * p.bmiPerSd;
    contributions.push({
      feature: 'bmi',
      label: FEATURE_LABELS.bmi,
      contribution: c,
      direction: direction(c),
      imputed: false,
    });
  }
  {
    const z = (input.vitaminD - p.vitaminDMean) / p.vitaminDSd;
    const c = z * p.vitaminDPerSd;
    contributions.push({
      feature: 'vitaminD',
      label: FEATURE_LABELS.vitaminD,
      contribution: c,
      direction: direction(c),
      imputed: false,
    });
  }
  {
    const c = input.sex === 'male' ? p.maleOffset : 0;
    contributions.push({
      feature: 'sex',
      label: FEATURE_LABELS.sex,
      contribution: c,
      direction: direction(c),
      imputed: false,
    });
  }

  // --- Aggregate -----------------------------------------------------------
  const logOdds =
    cfg.intercept + contributions.reduce((sum, c) => sum + c.contribution, 0);
  const riskProbability = clamp01(sigmoid(logOdds));

  // Uncertainty band: base width plus growth per unknown input, in log-odds
  // space, mapped back through the sigmoid so the band is asymmetric and
  // correctly bounded in [0, 1].
  const halfWidth =
    cfg.uncertainty.baseLogOdds + unknownCount * cfg.uncertainty.perUnknownLogOdds;
  const confidenceInterval: [number, number] = [
    clamp01(sigmoid(logOdds - halfWidth)),
    clamp01(sigmoid(logOdds + halfWidth)),
  ];

  const sorted = [...contributions].sort(
    (a, b) => Math.abs(b.contribution) - Math.abs(a.contribution),
  );
  const topDrivers = sorted
    .filter((c) => c.direction === 'increases')
    .slice(0, 3)
    .map((c) => c.label);

  return {
    riskProbability,
    riskTier: tierFor(riskProbability, cfg),
    confidenceInterval,
    featureContributions: sorted,
    topDrivers,
    unknownCount,
    disclaimer: STANDARD_DISCLAIMER,
  };
}

/** Convenience: the raw genetic risk score (log-odds from HLA + SNPs only). */
export function geneticRiskScore(input: RiskInput, config: ModelConfig = MODEL_CONFIG): number {
  const hla = input.hla === 'unknown' ? 0 : config.hla[input.hla];
  const { value } = snpGrsContribution(input.snps, config);
  return hla + value;
}
