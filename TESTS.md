# TESTS.md

Run everything: `npm ci && npm test` (Vitest). CI runs lint, type-check and tests on every push to `main`.

## Cost engine — `tests/engine.test.ts` (9 tests)
1. **computes current monthly cost from per-token prices** — hand-calculated $6.25 for GPT-5.
2. **downgrade picks the cheapest model that meets the quality bar** and is never costlier.
3. **'must stay frontier' only recommends a flagship** (or keeps your current model).
4. **no small models for agentic work**, even on "cheapest that works".
5. **caching uses real cache pricing** — zero when a provider has none; matches a hand-computed Anthropic value including the write premium.
6. **no double-counting** — across every model × four task types, lever savings sum exactly to current − optimised.
7. **caching is priced on the recommended model**, not the one being replaced.
8. **committed discount is applied last**, and routing is zero for classification.
9. **honest verdicts** — tiny/already-cheap workloads return "efficient"; huge ones return "meterline".

## LLM output validation — `tests/schema.test.ts` (5 tests)
10. accepts valid JSON, including inside markdown fences.
11. rejects non-JSON output.
12. rejects model ids not in the price table.
13. rejects out-of-range values (negative tokens, share > 1, unknown task, fractional requests).
14. rejects empty and oversized `lines` arrays.