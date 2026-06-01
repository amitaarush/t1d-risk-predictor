import { Link, Navigate } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';
import { Badge, Button, Card } from '@/components/ui/primitives';
import { RiskGauge } from '@/components/RiskGauge';
import { FeatureContributionChart } from '@/components/FeatureContributionChart';
import { buildInterpretation, buildRecommendations } from '@/lib/interpretation';
import { TIER_BADGE } from '@/lib/utils';

export function Results() {
  const result = useAppStore((s) => s.result);
  const input = useAppStore((s) => s.input);

  // No result yet (e.g. direct navigation / reload) → back to the wizard.
  if (!result) return <Navigate to="/predict" replace />;

  const interpretation = buildInterpretation(input, result);
  const recommendations = buildRecommendations(input, result);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="no-print mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Your risk estimate</h1>
        <div className="flex gap-2">
          <Link to="/predict">
            <Button variant="secondary">Edit inputs</Button>
          </Link>
          <Button onClick={() => window.print()}>Export PDF</Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="flex flex-col items-center justify-center">
          <Badge className={TIER_BADGE[result.riskTier]}>{result.riskTier} risk</Badge>
          <div className="mt-4">
            <RiskGauge result={result} />
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">What this means</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{interpretation}</p>
          {result.topDrivers.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Top risk drivers
              </p>
              <ul className="mt-1 list-disc pl-5 text-sm text-slate-700 dark:text-slate-300">
                {result.topDrivers.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      </div>

      <Card className="mt-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">What's driving your estimate</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Each bar is a factor's additive contribution to the log-odds of the estimate. Faded bars
          were left as “unknown” and treated as neutral.
        </p>
        <div className="mt-4">
          <FeatureContributionChart result={result} />
        </div>
      </Card>

      <Card className="mt-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">General guidance</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Non-prescriptive, general information only — not advice tailored to you.
        </p>
        <ul className="mt-4 space-y-3">
          {recommendations.map((r) => (
            <li key={r.title} className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{r.title}</p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{r.body}</p>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="mt-6 border-amber-200 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-950/40">
        <p className="text-xs leading-relaxed text-amber-900 dark:text-amber-200">{result.disclaimer}</p>
      </Card>
    </div>
  );
}
