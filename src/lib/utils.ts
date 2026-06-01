import type { RiskTier } from '@/types';

/** Tiny classNames joiner (avoids an extra dependency). */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export function formatPercent(value: number, digits = 1): string {
  return `${(value * 100).toFixed(digits)}%`;
}

/** Maps a risk tier to its color-blind-safe hex color (see tailwind config). */
export const TIER_COLOR: Record<RiskTier, string> = {
  Low: '#0072B2',
  Moderate: '#E69F00',
  'High': '#D55E00',
  'Very High': '#CC79A7',
};

/** Tailwind utility classes for tier badges (background + text). */
export const TIER_BADGE: Record<RiskTier, string> = {
  Low: 'bg-[#0072B2] text-white',
  Moderate: 'bg-[#E69F00] text-black',
  High: 'bg-[#D55E00] text-white',
  'Very High': 'bg-[#CC79A7] text-black',
};
