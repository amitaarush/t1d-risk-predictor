import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { RiskInput, RiskResult } from '@/types';
import { DEFAULT_INPUT } from '@/data/examples';
import { predict } from '@/model/predict';

interface AppState {
  /** Whether the user has acknowledged the not-medical-advice consent gate. */
  consented: boolean;
  /** Current working input across the wizard. */
  input: RiskInput;
  /** Most recent computed result (null until the wizard is completed). */
  result: RiskResult | null;

  giveConsent: () => void;
  setInput: (patch: Partial<RiskInput>) => void;
  loadProfile: (input: RiskInput) => void;
  compute: () => RiskResult;
  reset: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      consented: false,
      input: DEFAULT_INPUT,
      result: null,

      giveConsent: () => set({ consented: true }),

      setInput: (patch) => set((s) => ({ input: { ...s.input, ...patch } })),

      loadProfile: (input) => set({ input, result: null }),

      compute: () => {
        const result = predict(get().input);
        set({ result });
        return result;
      },

      reset: () => set({ input: DEFAULT_INPUT, result: null }),
    }),
    {
      name: 't1d-risk-predictor', // localStorage — data never leaves the browser
      // Only persist consent + input; recompute results on demand.
      partialize: (s) => ({ consented: s.consented, input: s.input }),
    },
  ),
);
