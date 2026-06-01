import { Wizard } from '@/components/wizard/Wizard';

export function Predictor() {
  return (
    <div>
      <div className="mx-auto max-w-3xl px-4 pt-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Risk assessment</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Enter what you know across four short steps. Everything stays on your device.
        </p>
      </div>
      <Wizard />
    </div>
  );
}
