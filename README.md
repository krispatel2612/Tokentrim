# Tokentrim: LLM cost optimizer

Tokentrim is a free web app that helps engineers and founders find out how much of their LLM API bill is avoidable. You describe your workload (models, request volume, token counts, task type) and get a sourced, line-by-line estimate of savings from cheaper models, prompt caching, batch pricing and routing. It is built for teams that picked one frontier model at launch and never revisited it.

> **Status: Day 1 of 6 (Dec 15, 2026).** Work in progress for the Meterline / Credex Round 1 assignment. This README grows each day and is replaced by the full version on Day 6.

## What exists so far
- **Project scaffold:** Next.js + TypeScript, ESLint, Vitest, and a GitHub Actions workflow (`.github/workflows/ci.yml`) that runs lint, type-check and tests.
- **Typed domain model** (`lib/types.ts`): workload lines, models, levers and reports.
- **Model price table** (`lib/pricing.ts`): flagship, mid and small models from OpenAI, Anthropic, Google, Mistral, DeepSeek and Llama on Groq, each linked to its official pricing page.
- **Quality tiers** (`lib/tiers.ts`): how each model is ranked per task type, explained in `MODEL_TIERS.md`.
- **Sources:** every price and its date checked is listed in `PRICING_SOURCES.md`.
- **Build log:** `BUILD_LOG.md` with one entry per day.

## Quick start
```bash
npm ci
npm run typecheck
```
The app UI, cost engine and tests are added on the following days.

## Plan
| Day | Goal |
|---|---|
| 1 | Foundation: scaffold, typed model, verified prices, tier method |
| 2 | Deterministic cost engine (downgrade, routing, caching, batch, committed) and tests |
| 3 | Workload form, results page and report storage |
| 4 | Plain-English AI intake with schema validation, fallback and spend cap |
| 5 | Lead capture, email, shareable URL with social image, deployment |
| 6 | Documentation, go-to-market and unit economics, final checks |

## Key decisions so far
1. **AI only for intake.** Cost calculation and recommendations will be deterministic code so numbers are reproducible and testable.
2. **Tiers by size class plus task adjustments**, not per-model benchmark ranks, because benchmarks shift weekly. Judgment calls are listed in `MODEL_TIERS.md`.
3. **Every price needs a source URL and a date checked** (`PRICING_SOURCES.md`), so any number can be audited.

## Links
- Live app: _coming Day 5_
- Demo video: _coming Day 6_
