/** Seed example profiles so the app is immediately usable. */
import type { RiskInput, SnpDosages } from '@/types';

function snps(dosages: Partial<SnpDosages>): SnpDosages {
  return {
    INS: 0,
    PTPN22: 0,
    IL2RA: 0,
    CTLA4: 0,
    IFIH1: 0,
    SH2B3: 0,
    ...dosages,
  };
}

export interface ExampleProfile {
  id: string;
  name: string;
  description: string;
  input: RiskInput;
}

export const EXAMPLE_PROFILES: ExampleProfile[] = [
  {
    id: 'high-risk-child',
    name: 'High-risk child',
    description: 'Young child, high-risk HLA, affected sibling, several risk alleles.',
    input: {
      hla: 'high',
      snps: snps({ PTPN22: 2, INS: 1, IL2RA: 1 }),
      familyHistory: 'sibling',
      ageYears: 6,
      sex: 'male',
      bmi: 16,
      vitaminD: 18,
      autoantibodies: 'unknown',
    },
  },
  {
    id: 'low-risk-adult',
    name: 'Low-risk adult',
    description: 'Adult with protective HLA, no family history, replete vitamin D.',
    input: {
      hla: 'protective',
      snps: snps({}),
      familyHistory: 'none',
      ageYears: 42,
      sex: 'female',
      bmi: 23,
      vitaminD: 48,
      autoantibodies: 'negative',
    },
  },
  {
    id: 'moderate-genetic',
    name: 'Moderate genetic risk',
    description: 'Moderate HLA haplotype, a parent with T1D, average phenotype.',
    input: {
      hla: 'moderate',
      snps: snps({ PTPN22: 1, INS: 1 }),
      familyHistory: 'parent',
      ageYears: 22,
      sex: 'female',
      bmi: 24,
      vitaminD: 28,
      autoantibodies: 'unknown',
    },
  },
  {
    id: 'antibody-positive',
    name: 'Autoantibody positive',
    description: 'Relative with T1D and multiple islet autoantibodies present.',
    input: {
      hla: 'high',
      snps: snps({ PTPN22: 1 }),
      familyHistory: 'parent',
      ageYears: 14,
      sex: 'male',
      bmi: 19,
      vitaminD: 22,
      autoantibodies: 'multiple',
    },
  },
];

/** Sensible neutral defaults for a fresh form. */
export const DEFAULT_INPUT: RiskInput = {
  hla: 'unknown',
  snps: snps({}),
  familyHistory: 'unknown',
  ageYears: 30,
  sex: 'female',
  bmi: 24,
  vitaminD: 30,
  autoantibodies: 'unknown',
};
