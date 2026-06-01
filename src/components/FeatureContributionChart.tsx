import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { RiskResult } from '@/types';
import { useTheme } from '@/store/useTheme';

/**
 * Diverging bar chart of additive log-odds contributions (a SHAP-like view for
 * a linear model). Risk-increasing factors point right, protective left.
 */
const INCREASE = '#D55E00'; // vermillion
const DECREASE = '#0072B2'; // blue

export function FeatureContributionChart({ result }: { result: RiskResult }) {
  const isDark = useTheme((s) => s.theme === 'dark');
  const data = result.featureContributions
    .filter((c) => Math.abs(c.contribution) > 1e-6 || c.imputed)
    .map((c) => ({
      label: c.imputed ? `${c.label} (unknown)` : c.label,
      value: Number(c.contribution.toFixed(3)),
      imputed: c.imputed,
    }));

  if (data.length === 0) {
    return (
      <p className="text-sm text-slate-500 dark:text-slate-400">
        No notable contributing factors for this profile.
      </p>
    );
  }

  const maxAbs = Math.max(0.5, ...data.map((d) => Math.abs(d.value)));

  return (
    // Axis ticks/labels inherit `currentColor`, so the text color set here
    // adapts to light/dark automatically.
    <div
      className="w-full text-slate-500 dark:text-slate-400"
      style={{ height: Math.max(220, data.length * 44) }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 8, right: 24, top: 8, bottom: 8 }}>
          <XAxis
            type="number"
            domain={[-maxAbs, maxAbs]}
            tickFormatter={(v: number) => v.toFixed(1)}
            fontSize={11}
            tick={{ fill: 'currentColor' }}
            label={{
              value: 'log-odds contribution',
              position: 'insideBottom',
              offset: -2,
              fontSize: 11,
              fill: 'currentColor',
            }}
          />
          <YAxis
            type="category"
            dataKey="label"
            width={160}
            fontSize={11}
            tick={{ fill: 'currentColor' }}
          />
          <ReferenceLine x={0} stroke="#94a3b8" />
          <Tooltip
            formatter={(v: number) => [v.toFixed(3), 'log-odds']}
            cursor={{ fill: 'rgba(127,127,127,0.12)' }}
            contentStyle={{
              fontSize: 12,
              backgroundColor: isDark ? '#1e293b' : '#ffffff',
              border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
              borderRadius: 8,
              color: isDark ? '#e2e8f0' : '#0f172a',
            }}
            labelStyle={{ color: isDark ? '#e2e8f0' : '#0f172a' }}
            itemStyle={{ color: isDark ? '#e2e8f0' : '#0f172a' }}
          />
          <Bar dataKey="value" radius={[3, 3, 3, 3]} isAnimationActive={false}>
            {data.map((d, i) => (
              <Cell key={i} fill={d.value >= 0 ? INCREASE : DECREASE} fillOpacity={d.imputed ? 0.35 : 1} />
            ))}
            <LabelList
              dataKey="value"
              position="right"
              formatter={(v: number) => v.toFixed(2)}
              fontSize={10}
              fill="currentColor"
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div className="mt-2 flex gap-4 text-xs text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded-sm" style={{ background: INCREASE }} /> increases risk
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded-sm" style={{ background: DECREASE }} /> decreases risk
        </span>
      </div>
    </div>
  );
}
