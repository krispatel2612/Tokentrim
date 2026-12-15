# BUILD_LOG.md

> Write each entry on the day it happens, in your own words, and make sure it matches your git history. Honest entries score higher than padded ones. If you took a day off, write the entry anyway with `Hours worked: 0` and a one-line reason. Record every assumption you made here (the brief says no questions during the week).

## Day 1 — 2026-12-15
**Hours worked:** 4        
**Shipped today:** Set up the Next.js + TypeScript project with ESLint, Vitest and a GitHub Actions CI workflow. Defined the typed domain model (workload lines, models, levers, reports). Built the model price table for six providers (OpenAI, Anthropic, Google, Mistral, DeepSeek, Llama on Groq) with a source link per model, and wrote the tier method in MODEL_TIERS.md. Checked prices against the official pages and recorded the dates in PRICING_SOURCES.md.           
**Learned:** how prompt caching is priced differently by provider: Anthropic has a cache-write fee, OpenAI and Google only a discounted read price     
**Stuck on:** a pricing page that didn't list cache prices clearly                  
**Tomorrow:** Build the deterministic cost engine (downgrade, routing, caching, batch, committed) and write the tests, including one proving levers aren't double-counted. Message people for the customer conversations.       

## Day 2 — 2026-12-16
**Hours worked:** TODO
**Shipped today:** TODO
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO

## Day 3 — 2026-12-17
**Hours worked:** TODO
**Shipped today:** TODO
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO

## Day 4 — 2026-12-18
**Hours worked:** TODO
**Shipped today:** TODO
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO

## Day 5 — 2026-12-19
**Hours worked:** TODO
**Shipped today:** TODO
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO

## Day 6 — 2026-12-20
**Hours worked:** TODO
**Shipped today:** TODO
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO

## Assumptions (add as you go)
- TODO e.g. "Assumed 90% cache hit rate; assumed Meterline's 20% discount applies to all providers."
