import { describe, expect, it } from 'vitest';
import { geneticRiskScore, predict, sigmoid, SNP_IDS } from './predict';
import { MODEL_CONFIG } from './weights.config';
import type { RiskInput, SnpDosages } from '@/types';

function snps(dosage: 0 | 1 | 2): SnpDosages {
  return SNP_IDS.reduce((acc, id) => {
    acc[id] = dosage;
    return acc;
  }, {} as SnpDosages);
}

const baseInput: RiskInput = {
  hla: 'neutral',
  snps: snps(0),
  familyHistory: 'none',
  ageYears: 30,
  sex: 'female',
  bmi: 25,
  vitaminD: 30,
  autoantibodies: 'unknown',
};

describe('sigmoid', () => {
  it('maps 0 to 0.5', () => {
    expect(sigmoid(0)).toBeCloseTo(0.5, 10);
  });

  it('is monotonic and bounded in (0, 1)', () => {
    expect(sigmoid(-100)).toBeGreaterThanOrEqual(0);
    expect(sigmoid(100)).toBeLessThanOrEqual(1);
    expect(sigmoid(-1)).toBeLessThan(sigmoid(1));
  });

  it('does not overflow for extreme inputs', () => {
    expect(Number.isFinite(sigmoid(1000))).toBe(true);
    expect(Number.isFinite(sigmoid(-1000))).toBe(true);
  });
});

describe('predict — basic contract', () => {
  it('returns a probability in [0, 1] and a confidence band that contains it', () => {
    const r = predict(baseInput);
    expect(r.riskProbability).toBeGreaterThanOrEqual(0);
    expect(r.riskProbability).toBeLessThanOrEqual(1);
    const [lo, hi] = r.confidenceInterval;
    expect(lo).toBeLessThanOrEqual(r.riskProbability);
    expect(hi).toBeGreaterThanOrEqual(r.riskProbability);
    expect(lo).toBeGreaterThanOrEqual(0);
    expect(hi).toBeLessThanOrEqual(1);
  });

  it('always returns one contribution per feature group', () => {
    const r = predict(baseInput);
    const features = r.featureContributions.map((c) => c.feature).sort();
    expect(features).toEqual(
      ['age', 'autoantibodies', 'bmi', 'familyHistory', 'hla', 'sex', 'snps', 'vitaminD'].sort(),
    );
  });

  it('includes a disclaimer string', () => {
    expect(predict(baseInput).disclaimer.toLowerCase()).toContain('not a medical diagnosis');
  });
});

describe('predict — monotonicity (core safety property)', () => {
  it('higher-risk HLA never lowers predicted risk', () => {
    const protectiveR = predict({ ...baseInput, hla: 'protective' }).riskProbability;
    const neutralR = predict({ ...baseInput, hla: 'neutral' }).riskProbability;
    const moderateR = predict({ ...baseInput, hla: 'moderate' }).riskProbability;
    const highR = predict({ ...baseInput, hla: 'high' }).riskProbability;
    expect(protectiveR).toBeLessThan(neutralR);
    expect(neutralR).toBeLessThanOrEqual(moderateR);
    expect(moderateR).toBeLessThan(highR);
  });

  it('more risk alleles never lowers predicted risk', () => {
    const r0 = predict({ ...baseInput, snps: snps(0) }).riskProbability;
    const r1 = predict({ ...baseInput, snps: snps(1) }).riskProbability;
    const r2 = predict({ ...baseInput, snps: snps(2) }).riskProbability;
    expect(r0).toBeLessThanOrEqual(r1);
    expect(r1).toBeLessThanOrEqual(r2);
  });

  it('stronger family history never lowers predicted risk', () => {
    const none = predict({ ...baseInput, familyHistory: 'none' }).riskProbability;
    const parent = predict({ ...baseInput, familyHistory: 'parent' }).riskProbability;
    const multiple = predict({ ...baseInput, familyHistory: 'multiple' }).riskProbability;
    expect(none).toBeLessThanOrEqual(parent);
    expect(parent).toBeLessThanOrEqual(multiple);
  });

  it('multiple autoantibodies dominate and raise risk sharply', () => {
    const neg = predict({ ...baseInput, autoantibodies: 'negative' }).riskProbability;
    const multi = predict({ ...baseInput, autoantibodies: 'multiple' }).riskProbability;
    expect(multi).toBeGreaterThan(neg);
    expect(multi).toBeGreaterThan(0.3);
  });
});

describe('predict — missing data handling', () => {
  it('treats unknown inputs as neutral and counts them', () => {
    const r = predict({
      ...baseInput,
      hla: 'unknown',
      familyHistory: 'unknown',
      autoantibodies: 'negative', // isolate the count to the three below
      snps: { ...snps(0), INS: 'unknown' },
    });
    expect(r.unknownCount).toBe(3); // hla + family + snp group
    r.featureContributions
      .filter((c) => c.imputed)
      .forEach((c) => expect(c.contribution).toBe(0));
  });

  it('widens the confidence band as more inputs are unknown (at equal central estimate)', () => {
    // Both profiles have identical central log-odds (all contributions are 0),
    // so the only difference is how many inputs are unknown. This isolates the
    // band-widening effect from the sigmoid's tail compression.
    const fewer = predict({ ...baseInput, hla: 'neutral', familyHistory: 'none' });
    const more = predict({ ...baseInput, hla: 'unknown', familyHistory: 'unknown' });
    expect(more.unknownCount).toBeGreaterThan(fewer.unknownCount);
    const fewerWidth = fewer.confidenceInterval[1] - fewer.confidenceInterval[0];
    const moreWidth = more.confidenceInterval[1] - more.confidenceInterval[0];
    expect(moreWidth).toBeGreaterThan(fewerWidth);
  });
});

describe('predict — tiers and extremes', () => {
  it('assigns Low tier to a fully protective profile', () => {
    const r = predict({
      ...baseInput,
      hla: 'protective',
      vitaminD: 60,
      autoantibodies: 'negative',
    });
    expect(r.riskTier).toBe('Low');
  });

  it('assigns Very High tier to a maximal-risk profile', () => {
    const r = predict({
      hla: 'high',
      snps: snps(2),
      familyHistory: 'multiple',
      ageYears: 5,
      sex: 'male',
      bmi: 28,
      vitaminD: 8,
      autoantibodies: 'multiple',
    });
    expect(r.riskTier).toBe('Very High');
    expect(r.topDrivers.length).toBeGreaterThan(0);
  });

  it('handles extreme phenotype values without producing NaN', () => {
    const r = predict({ ...baseInput, ageYears: 0, bmi: 80, vitaminD: 0 });
    expect(Number.isNaN(r.riskProbability)).toBe(false);
  });
});

describe('geneticRiskScore', () => {
  it('sums HLA and SNP log-odds and ignores phenotype', () => {
    const grs = geneticRiskScore({ ...baseInput, hla: 'high', snps: snps(2) });
    const expectedSnps =
      2 * SNP_IDS.reduce((s, id) => s + MODEL_CONFIG.snps[id], 0);
    expect(grs).toBeCloseTo(MODEL_CONFIG.hla.high + expectedSnps, 6);
  });
});
