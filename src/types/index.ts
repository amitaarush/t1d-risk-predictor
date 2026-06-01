/**
 * Shared domain types for the T1D Risk Predictor.
 *
 * IMPORTANT: This tool is an educational / research-grade decision-support
 * prototype. It is NOT a diagnostic medical device and is NOT FDA/CE cleared.
 */

// ---------------------------------------------------------------------------
// Inputs
// ---------------------------------------------------------------------------

/** HLA class II haplotype risk categories. The dominant genetic signal in T1D. */
export type HlaCategory =
  | 'high' // e.g. DR3/DR4-DQ8 combined — highest risk
  | 'moderate' // single DR3 or DR4
  | 'neutral' // no notable risk/protective haplotype
  | 'protective' // e.g. DR15-DQ6 — strongly protective
  | 'unknown'; // user does not know — model degrades gracefully

/** Risk-allele dosage for a SNP: number of copies of the risk allele. */
export type AlleleDosage = 0 | 1 | 2 | 'unknown';

/** Identifiers for the non-HLA SNPs included in the model. */
export type SnpId = 'INS' | 'PTPN22' | 'IL2RA' | 'CTLA4' | 'IFIH1' | 'SH2B3';

export type SnpDosages = Record<SnpId, AlleleDosage>;

/** First-degree family history of T1D. */
export type FamilyHistory = 'none' | 'parent' | 'sibling' | 'multiple' | 'unknown';

export type Sex = 'female' | 'male';

/**
 * Islet autoantibody status. Optional — these are extremely strong predictors
 * and, when present, the result shifts from "pre-symptomatic risk" toward
 * near-clinical staging. Surfaced clearly in the UI.
 */
export type AutoantibodyStatus = 'unknown' | 'negative' | 'single' | 'multiple';

export interface RiskInput {
  hla: HlaCategory;
  snps: SnpDosages;
  familyHistory: FamilyHistory;
  // Phenotypic / clinical
  ageYears: number;
  sex: Sex;
  bmi: number;
  vitaminD: number; // serum 25-OH vitamin D, ng/mL
  autoantibodies: AutoantibodyStatus;
}

// ---------------------------------------------------------------------------
// Outputs
// ---------------------------------------------------------------------------

export type RiskTier = 'Low' | 'Moderate' | 'High' | 'Very High';

export interface FeatureContribution {
  /** Stable key, e.g. "hla". */
  feature: string;
  /** Human-readable label, e.g. "HLA genotype". */
  label: string;
  /** Additive log-odds contribution (signed). */
  contribution: number;
  direction: 'increases' | 'decreases' | 'neutral';
  /** True when the user reported "unknown" and a neutral default was used. */
  imputed: boolean;
}

export interface RiskResult {
  /** Calibrated probability in [0, 1]. */
  riskProbability: number;
  riskTier: RiskTier;
  /** Uncertainty band [low, high] in [0, 1]. Widens with missing inputs. */
  confidenceInterval: [number, number];
  /** Per-feature additive log-odds contributions, sorted by magnitude. */
  featureContributions: FeatureContribution[];
  /** Labels of the strongest risk-increasing drivers. */
  topDrivers: string[];
  /** Number of fields the user marked "unknown". Drives uncertainty width. */
  unknownCount: number;
  disclaimer: string;
}
