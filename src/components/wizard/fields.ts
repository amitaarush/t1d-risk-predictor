/** Option lists and plain-language tooltips shared across wizard steps. */
import type { AlleleDosage, AutoantibodyStatus, FamilyHistory, HlaCategory, SnpId } from '@/types';

export const HLA_OPTIONS: { value: HlaCategory; label: string }[] = [
  { value: 'high', label: 'High risk (e.g. DR3/DR4-DQ8)' },
  { value: 'moderate', label: 'Moderate (single DR3 or DR4)' },
  { value: 'neutral', label: 'Neutral (no notable haplotype)' },
  { value: 'protective', label: 'Protective (e.g. DR15-DQ6)' },
  { value: 'unknown', label: "I don't know" },
];

export const FAMILY_OPTIONS: { value: FamilyHistory; label: string }[] = [
  { value: 'none', label: 'No affected first-degree relative' },
  { value: 'parent', label: 'A parent has T1D' },
  { value: 'sibling', label: 'A sibling has T1D' },
  { value: 'multiple', label: 'Multiple first-degree relatives' },
  { value: 'unknown', label: "I don't know" },
];

export const AUTOANTIBODY_OPTIONS: { value: AutoantibodyStatus; label: string }[] = [
  { value: 'unknown', label: "Not tested / I don't know" },
  { value: 'negative', label: 'Tested negative' },
  { value: 'single', label: 'One autoantibody positive' },
  { value: 'multiple', label: 'Two or more positive' },
];

export const DOSAGE_OPTIONS: { value: AlleleDosage; label: string }[] = [
  { value: 0, label: '0 copies' },
  { value: 1, label: '1 copy' },
  { value: 2, label: '2 copies' },
  { value: 'unknown', label: 'Unknown' },
];

export const SNP_META: { id: SnpId; gene: string; hint: string }[] = [
  { id: 'PTPN22', gene: 'PTPN22 (rs2476601)', hint: 'Strong non-HLA risk locus (OR ~1.9).' },
  { id: 'INS', gene: 'INS (rs689)', hint: 'Insulin gene region; second strongest after HLA.' },
  { id: 'IL2RA', gene: 'IL2RA / CD25', hint: 'Immune regulation locus.' },
  { id: 'CTLA4', gene: 'CTLA4', hint: 'T-cell regulation locus.' },
  { id: 'IFIH1', gene: 'IFIH1 / MDA5', hint: 'Viral-sensing immunity locus.' },
  { id: 'SH2B3', gene: 'SH2B3 (rs3184504)', hint: 'Shared autoimmune locus.' },
];

export const HLA_HINT =
  'HLA class II haplotypes are the strongest genetic determinant of T1D risk. If you have had HLA typing, choose the matching category; otherwise select "I don\'t know".';

export const VITD_HINT = 'Serum 25-hydroxyvitamin D in ng/mL. Typical replete range is roughly 30–50.';
