/**
 * Generates plain-language interpretation and non-prescriptive guidance from a
 * RiskResult. All language is intentionally cautious and never directive about
 * specific medical action.
 */
import type { RiskInput, RiskResult } from '@/types';
import { formatPercent } from './utils';

export function buildInterpretation(input: RiskInput, result: RiskResult): string {
  const pct = formatPercent(result.riskProbability);
  const [lo, hi] = result.confidenceInterval;
  const band = `${formatPercent(lo)}–${formatPercent(hi)}`;
  const drivers =
    result.topDrivers.length > 0
      ? result.topDrivers.join(', ').toLowerCase()
      : 'no single dominant factor';

  const tierSentence: Record<string, string> = {
    Low: 'This profile falls in the lower range relative to the general population.',
    Moderate:
      'This profile is somewhat above the general-population baseline, largely driven by genetic factors.',
    High: 'This profile shows a notably elevated estimate relative to the general population.',
    'Very High':
      'This profile shows a strongly elevated estimate. Several major risk factors are present together.',
  };

  let extra = '';
  if (input.autoantibodies === 'single' || input.autoantibodies === 'multiple') {
    extra =
      ' Note: reported islet autoantibodies substantially influence this estimate; the presence of ' +
      'autoantibodies is a clinically significant finding that warrants professional evaluation.';
  } else if (result.unknownCount > 0) {
    extra = ` ${result.unknownCount} field(s) were left as "unknown", so the uncertainty band is wider than it would be with complete data.`;
  }

  return (
    `The model estimates an illustrative future T1D risk of about ${pct} ` +
    `(uncertainty band ${band}). ${tierSentence[result.riskTier]} ` +
    `The largest contributors to this estimate are: ${drivers}.${extra}`
  );
}

export interface Recommendation {
  title: string;
  body: string;
}

export function buildRecommendations(input: RiskInput, result: RiskResult): Recommendation[] {
  const recs: Recommendation[] = [
    {
      title: 'This is not a diagnosis',
      body: 'No action should be taken on the basis of this estimate alone. It is an educational prototype using illustrative weights.',
    },
    {
      title: 'Discuss with a clinician',
      body: 'If you have concerns about Type 1 Diabetes, share your family history and any genetic testing with a qualified healthcare professional.',
    },
  ];

  if (
    input.familyHistory !== 'none' &&
    input.familyHistory !== 'unknown' &&
    input.autoantibodies === 'unknown'
  ) {
    recs.push({
      title: 'Autoantibody screening exists',
      body: 'For individuals with a first-degree relative who has T1D, validated islet-autoantibody screening programs exist. A clinician can advise whether screening is appropriate.',
    });
  }

  if (result.riskTier === 'High' || result.riskTier === 'Very High') {
    recs.push({
      title: 'Know the warning signs',
      body: 'Increased thirst, frequent urination, unexplained weight loss, and fatigue can be early signs of T1D. Seek medical care promptly if these appear — this is general health information, not a directive based on your score.',
    });
  }

  return recs;
}
