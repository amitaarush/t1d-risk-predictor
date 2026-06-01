# T1D Risk Predictor

[![CI](https://github.com/amitaarush/t1d-risk-predictor/actions/workflows/ci.yml/badge.svg)](https://github.com/amitaarush/t1d-risk-predictor/actions/workflows/ci.yml)

An interpretable, privacy-preserving web app that estimates an individual's **future risk of developing Type 1 Diabetes (T1D)** from genetic and clinical inputs — and explains, factor by factor, why.

> ## ⚠️ Not for clinical use
> This is an **educational / research-grade prototype** built with **illustrative** risk weights informed by the published literature but **NOT trained or calibrated on a real cohort**. It is **not a medical device**, is **not FDA/CE cleared**, and **cannot diagnose** any condition. Do not make medical decisions based on it. Consult a qualified healthcare professional for any concerns about T1D risk.

---

## What it does

- Collects **HLA genotype**, **T1D-associated SNPs** (PTPN22, INS, IL2RA, CTLA4, IFIH1, SH2B3), **family history**, optional **islet autoantibody status**, and **phenotype** (age, sex, BMI, vitamin D) through a short 4-step wizard.
- Produces a **personalized risk estimate** with an **uncertainty band** that widens when inputs are left unknown.
- Shows a **transparent, SHAP-like breakdown** of which factors push risk up or down (exact, because the model is linear in log-odds).
- Generates **plain-language interpretation** and **non-prescriptive general guidance**.
- Runs **entirely in the browser** — no data is ever transmitted. Export results to PDF via the browser print dialog.

## Tech stack

React 18 · TypeScript (strict) · Vite 6 · Tailwind CSS · React Router · Zustand · Recharts · Vitest + Testing Library.

## Getting started

```bash
npm install
npm run dev        # start dev server (http://localhost:5173)
```

Other scripts:

```bash
npm run build      # typecheck + production build to dist/
npm run preview    # serve the production build
npm test           # run the model unit tests once
npm run test:watch # tests in watch mode
npm run typecheck  # tsc --noEmit
npm run lint       # eslint
npm run format     # prettier --write
```

## How the model works

The estimate is a **transparent, logistic-regression-style** model:

```
logOdds = intercept + Σ(feature contributions)
probability = sigmoid(logOdds)
```

Because each input contributes an additive term in log-odds space, the per-feature attribution shown in the UI is **exact**. The genetic inputs (HLA category + non-HLA SNP dosages) together form a simple **genetic risk score (GRS)**.

Key safety property, enforced by unit tests: the model is **monotonic** — more risk alleles, higher-risk HLA, or stronger family history can never *lower* the predicted risk.

## Project structure

```
src/
├── model/
│   ├── weights.config.ts   # ← ALL coefficients live here (the swappable seam)
│   ├── predict.ts          # pure prediction engine + predict() contract
│   └── predict.test.ts     # monotonicity, calibration band, edge-case tests
├── types/                  # shared domain types (RiskInput, RiskResult, ...)
├── store/                  # Zustand store (persisted to localStorage)
├── lib/                    # interpretation text, formatting, tier colors
├── data/                   # example profiles + default input
├── components/
│   ├── DisclaimerBanner / ConsentGate
│   ├── RiskGauge / FeatureContributionChart
│   ├── ui/                 # small Tailwind primitives
│   └── wizard/             # multi-step input wizard
└── pages/                  # Landing · Predictor · Results · Methods
```

## Accessibility

Keyboard-navigable, ARIA-labelled controls, visible focus rings, a color-blind-safe (Okabe–Ito) palette for risk tiers, and an SVG gauge that exposes its value as an `aria-label`. Responsive, mobile-first layout.

## Replacing the illustrative weights with a real model

The prediction engine and UI are deliberately **decoupled** from the coefficients. The companion data-science pipeline (see the project brief) trains and calibrates a model and exports a `model_weights.json` with the same shape as [`src/model/weights.config.ts`](src/model/weights.config.ts).

To plug in a validated model:

1. Replace the numeric values in `src/model/weights.config.ts` with the trained, **calibrated** coefficients (intercept, HLA/SNP/family/autoantibody log-odds, phenotype scaling), **or** load the exported JSON and map it onto the `ModelConfig` shape.
2. Leave the `predict()` contract in `src/model/predict.ts` unchanged — it consumes any `ModelConfig`.
3. Keep the parity guarantee: the exported model and this engine should compute the same probability for the same input (the data-science pipeline ships a parity test for exactly this).

Nothing in the components or pages needs to change.

## Limitations

- Coefficients are illustrative (config version is shown on the Methods page), not cohort-derived.
- At T1D's low population base rate, even a well-discriminating model has limited positive predictive value — treat any single number with caution.
- The tool does not capture every relevant variant or environmental factor and is no substitute for clinical judgement or validated screening.

## License

Prototype / educational use. No warranty. Not for clinical or diagnostic use.
