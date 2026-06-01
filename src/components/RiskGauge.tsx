import type { RiskResult } from '@/types';
import { formatPercent, TIER_COLOR } from '@/lib/utils';

/**
 * Semicircular risk gauge rendered as accessible SVG. Shows the point estimate
 * as a needle and the confidence band as a translucent arc.
 *
 * The probability axis is sqrt-scaled so the clinically meaningful low range
 * (0–20%) is legible rather than crushed against the left edge.
 */
const SIZE = 280;
const CX = SIZE / 2;
const CY = SIZE / 2;
const R = 110;

function scale(p: number): number {
  return Math.sqrt(Math.min(1, Math.max(0, p)));
}

/** Map a scaled value [0,1] to a point on the upper semicircle (180°→0°). */
function pointOnArc(scaled: number, radius = R): { x: number; y: number } {
  const angle = Math.PI * (1 - scaled); // 180deg at 0, 0deg at 1
  return { x: CX + radius * Math.cos(angle), y: CY - radius * Math.sin(angle) };
}

function arcPath(fromScaled: number, toScaled: number, radius = R): string {
  const start = pointOnArc(fromScaled, radius);
  const end = pointOnArc(toScaled, radius);
  const largeArc = Math.abs(toScaled - fromScaled) > 0.5 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

export function RiskGauge({ result }: { result: RiskResult }) {
  const p = result.riskProbability;
  const [lo, hi] = result.confidenceInterval;
  const color = TIER_COLOR[result.riskTier];
  const needle = pointOnArc(scale(p), R - 6);

  return (
    <figure className="flex flex-col items-center">
      <svg
        width={SIZE}
        height={CY + 24}
        viewBox={`0 0 ${SIZE} ${CY + 24}`}
        role="img"
        aria-label={`Estimated risk ${formatPercent(p)}, ${result.riskTier} tier, uncertainty band ${formatPercent(lo)} to ${formatPercent(hi)}.`}
      >
        {/* Track */}
        <path
          d={arcPath(0, 1)}
          fill="none"
          className="stroke-slate-200 dark:stroke-slate-700"
          strokeWidth={16}
          strokeLinecap="round"
        />
        {/* Confidence band */}
        <path
          d={arcPath(scale(lo), scale(hi))}
          fill="none"
          stroke={color}
          strokeOpacity={0.3}
          strokeWidth={16}
          strokeLinecap="round"
        />
        {/* Point estimate needle */}
        <line x1={CX} y1={CY} x2={needle.x} y2={needle.y} stroke={color} strokeWidth={4} strokeLinecap="round" />
        <circle cx={CX} cy={CY} r={7} fill={color} />
        {/* Endpoint labels */}
        <text x={CX - R} y={CY + 18} textAnchor="middle" className="fill-slate-400 text-[10px] dark:fill-slate-500">
          0%
        </text>
        <text x={CX + R} y={CY + 18} textAnchor="middle" className="fill-slate-400 text-[10px] dark:fill-slate-500">
          100%
        </text>
      </svg>
      <figcaption className="mt-1 text-center">
        <div className="text-4xl font-extrabold tabular-nums" style={{ color }}>
          {formatPercent(p)}
        </div>
        <div className="text-sm text-slate-500 dark:text-slate-400">
          Uncertainty band {formatPercent(lo)} – {formatPercent(hi)}
        </div>
      </figcaption>
    </figure>
  );
}
