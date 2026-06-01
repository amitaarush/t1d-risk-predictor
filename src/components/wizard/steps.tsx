import type { AlleleDosage, RiskInput, SnpId } from '@/types';
import { Field, NumberInput, Select } from '@/components/ui/primitives';
import {
  AUTOANTIBODY_OPTIONS,
  DOSAGE_OPTIONS,
  FAMILY_OPTIONS,
  HLA_HINT,
  HLA_OPTIONS,
  SNP_META,
  VITD_HINT,
} from './fields';

interface StepProps {
  input: RiskInput;
  setInput: (patch: Partial<RiskInput>) => void;
}

export function GeneticsStep({ input, setInput }: StepProps) {
  return (
    <div className="space-y-5">
      <Field label="HLA genotype" htmlFor="hla" hint={HLA_HINT}>
        <Select
          id="hla"
          value={input.hla}
          aria-describedby="hla-hint"
          onChange={(e) => setInput({ hla: e.target.value as RiskInput['hla'] })}
        >
          {HLA_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      </Field>
    </div>
  );
}

export function SnpsStep({ input, setInput }: StepProps) {
  const setSnp = (id: SnpId, raw: string) => {
    const value: AlleleDosage = raw === 'unknown' ? 'unknown' : (Number(raw) as 0 | 1 | 2);
    setInput({ snps: { ...input.snps, [id]: value } });
  };
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {SNP_META.map((snp) => (
        <Field key={snp.id} label={snp.gene} htmlFor={`snp-${snp.id}`} hint={snp.hint}>
          <Select
            id={`snp-${snp.id}`}
            value={String(input.snps[snp.id])}
            onChange={(e) => setSnp(snp.id, e.target.value)}
          >
            {DOSAGE_OPTIONS.map((o) => (
              <option key={String(o.value)} value={String(o.value)}>
                {o.label}
              </option>
            ))}
          </Select>
        </Field>
      ))}
    </div>
  );
}

export function FamilyStep({ input, setInput }: StepProps) {
  return (
    <div className="space-y-5">
      <Field
        label="First-degree family history of T1D"
        htmlFor="family"
        hint="First-degree relatives are parents and siblings."
      >
        <Select
          id="family"
          value={input.familyHistory}
          onChange={(e) => setInput({ familyHistory: e.target.value as RiskInput['familyHistory'] })}
        >
          {FAMILY_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      </Field>
      <Field
        label="Islet autoantibody status (optional)"
        htmlFor="autoab"
        hint="Autoantibodies (GADA, IA-2A, ZnT8) are very strong predictors. Leave as 'Not tested' if unknown — this keeps the estimate a pre-symptomatic one."
      >
        <Select
          id="autoab"
          value={input.autoantibodies}
          onChange={(e) =>
            setInput({ autoantibodies: e.target.value as RiskInput['autoantibodies'] })
          }
        >
          {AUTOANTIBODY_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      </Field>
    </div>
  );
}

export function ClinicalStep({ input, setInput }: StepProps) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label="Age (years)" htmlFor="age">
        <NumberInput
          id="age"
          min={0}
          max={120}
          value={input.ageYears}
          onChange={(e) => setInput({ ageYears: clampNum(e.target.value, 0, 120, 30) })}
        />
      </Field>
      <Field label="Sex" htmlFor="sex">
        <Select
          id="sex"
          value={input.sex}
          onChange={(e) => setInput({ sex: e.target.value as RiskInput['sex'] })}
        >
          <option value="female">Female</option>
          <option value="male">Male</option>
        </Select>
      </Field>
      <Field label="BMI (kg/m²)" htmlFor="bmi">
        <NumberInput
          id="bmi"
          min={10}
          max={80}
          step={0.1}
          value={input.bmi}
          onChange={(e) => setInput({ bmi: clampNum(e.target.value, 10, 80, 24) })}
        />
      </Field>
      <Field label="Vitamin D (ng/mL)" htmlFor="vitd" hint={VITD_HINT}>
        <NumberInput
          id="vitd"
          min={0}
          max={150}
          step={0.5}
          value={input.vitaminD}
          onChange={(e) => setInput({ vitaminD: clampNum(e.target.value, 0, 150, 30) })}
        />
      </Field>
    </div>
  );
}

function clampNum(raw: string, min: number, max: number, fallback: number): number {
  const n = Number(raw);
  if (Number.isNaN(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}
