import { Link } from 'react-router-dom';
import { Button, Card } from '@/components/ui/primitives';

const FEATURES = [
  {
    title: 'Genetic + clinical',
    body: 'Combines HLA genotype, T1D-associated SNPs, family history, and phenotype (age, BMI, vitamin D).',
  },
  {
    title: 'Interpretable',
    body: 'Every estimate comes with a transparent breakdown of which factors drive it, up or down.',
  },
  {
    title: 'Private by design',
    body: 'All computation runs in your browser. No data is sent anywhere.',
  },
];

export function Landing() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="text-center">
        <span className="inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-100">
          Precision medicine · educational prototype
        </span>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 sm:text-5xl">
          T1D Risk Predictor
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600 dark:text-slate-300">
          Estimate an individual's future risk of developing Type 1 Diabetes from genetic and
          clinical data — with an interpretable, factor-by-factor explanation of the result.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/predict">
            <Button>Start risk assessment →</Button>
          </Link>
          <Link to="/methods">
            <Button variant="secondary">How it works</Button>
          </Link>
        </div>
      </div>

      <div className="mt-12 grid gap-4 sm:grid-cols-3">
        {FEATURES.map((f) => (
          <Card key={f.title}>
            <h3 className="font-semibold text-slate-900 dark:text-slate-100">{f.title}</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{f.body}</p>
          </Card>
        ))}
      </div>

      <Card className="mt-8 border-amber-200 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-950/40">
        <h3 className="font-semibold text-amber-900 dark:text-amber-200">Important</h3>
        <p className="mt-2 text-sm text-amber-900 dark:text-amber-200">
          This tool is an educational, research-grade prototype built with <em>illustrative</em>{' '}
          risk weights. It is not a medical device, not FDA/CE cleared, and must not be used to make
          medical decisions. See{' '}
          <Link to="/methods" className="underline">
            Methods &amp; Limitations
          </Link>
          .
        </p>
      </Card>
    </div>
  );
}
