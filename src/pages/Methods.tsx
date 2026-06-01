import { Card } from '@/components/ui/primitives';
import { MODEL_CONFIG } from '@/model/weights.config';

export function Methods() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Methods &amp; Limitations</h1>

      <Card className="mt-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">The model</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          The estimate is produced by a transparent, logistic-regression-style model. Each input
          contributes an additive term in log-odds space:
        </p>
        <pre className="mt-3 overflow-x-auto rounded-xl border border-slate-800 bg-slate-900 p-4 text-xs text-slate-100 dark:bg-slate-950">
          logOdds = intercept + Σ(feature contributions){'\n'}
          probability = sigmoid(logOdds)
        </pre>
        <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          Because the model is linear in log-odds, each factor's contribution is exact and can be
          shown directly — this is what powers the “what's driving your estimate” chart. The genetic
          inputs (HLA category + non-HLA SNP dosages) together form a simple genetic risk score
          (GRS).
        </p>
      </Card>

      <Card className="mt-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Inputs &amp; rationale</h2>
        <ul className="mt-2 space-y-2 text-sm text-slate-700 dark:text-slate-300">
          <li>
            <strong>HLA class II</strong> — the dominant genetic signal. High-risk DR3/DR4-DQ8 raises
            risk most; DR15-DQ6 is protective.
          </li>
          <li>
            <strong>Non-HLA SNPs</strong> — PTPN22, INS, IL2RA, CTLA4, IFIH1, SH2B3, each as a
            risk-allele dosage (0/1/2).
          </li>
          <li>
            <strong>Family history</strong> — first-degree relatives substantially raise risk.
          </li>
          <li>
            <strong>Phenotype</strong> — age, sex, BMI, vitamin D.
          </li>
          <li>
            <strong>Islet autoantibodies (optional)</strong> — when present these dominate the
            estimate and shift it from pre-symptomatic risk toward clinical staging.
          </li>
        </ul>
      </Card>

      <Card className="mt-6 border-amber-200 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-950/40">
        <h2 className="text-lg font-semibold text-amber-900 dark:text-amber-200">Limitations — please read</h2>
        <ul className="mt-2 list-disc space-y-2 pl-5 text-sm text-amber-900 dark:text-amber-200">
          <li>
            The coefficients are <strong>illustrative</strong> (config version{' '}
            <code>{MODEL_CONFIG.version}</code>), informed by published effect sizes but{' '}
            <strong>not</strong> trained or calibrated on a real cohort.
          </li>
          <li>
            The tool cannot diagnose T1D, cannot account for every relevant variant, and does not
            replace clinical judgement or validated screening.
          </li>
          <li>
            At T1D's low population base rate, even a well-discriminating model has limited positive
            predictive value. Treat any single number with caution.
          </li>
          <li>It is not a medical device and is not FDA/CE cleared.</li>
        </ul>
      </Card>

      <Card className="mt-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Replacing the weights with a real model</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          The prediction engine and UI are decoupled from the coefficients. To plug in a validated
          model, replace the values in{' '}
          <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">src/model/weights.config.ts</code> (or load an
          exported <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">model_weights.json</code> with the
          same shape). The <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">predict()</code> contract in{' '}
          <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">src/model/predict.ts</code> stays unchanged, so
          a properly trained and calibrated model drops straight in.
        </p>
      </Card>
    </div>
  );
}
