# BUILD_LOG.md

> Write each entry on the day it happens, in your own words, and make sure it matches your git history. Honest entries score higher than padded ones. If you took a day off, write the entry anyway with `Hours worked: 0` and a one-line reason. Record every assumption you made here (the brief says no questions during the week).

## Day 1 — 2026-12-15
**Hours worked:** 4        
**Shipped today:** Set up the Next.js + TypeScript project with ESLint, Vitest and a GitHub Actions CI workflow. Defined the typed domain model (workload lines, models, levers, reports). Built the model price table for six providers (OpenAI, Anthropic, Google, Mistral, DeepSeek, Llama on Groq) with a source link per model, and wrote the tier method in MODEL_TIERS.md. Checked prices against the official pages and recorded the dates in PRICING_SOURCES.md.           
**Learned:** how prompt caching is priced differently by provider: Anthropic has a cache-write fee, OpenAI and Google only a discounted read price     
**Stuck on:** a pricing page that didn't list cache prices clearly                  
**Tomorrow:** Build the deterministic cost engine (downgrade, routing, caching, batch, committed) and write the tests, including one proving levers aren't double-counted. Message people for the customer conversations.       

## Day 2 — 2026-12-16

**Hours worked:** 5

**Shipped today:** Built the deterministic cost engine in lib/engine.ts. It applies five levers in a fixed order (cheaper model, routing, prompt caching, batch pricing, committed capacity), each working on the cost the previous lever left, so savings are never double-counted. Added 9 engine tests in tests/engine.test.ts, including one proving the lever savings sum exactly to current minus optimised cost, and one checking caching is priced on the recommended model rather than the replaced one.   

**Learned:** Discounts interact. If I recommend replacing a model, the caching saving has to use the new model's cache price.    

**Stuck on:** Deciding how to handle a user already on the cheapest model.    

**Tomorrow:** Build the workload form with saved state, the results page with the lever chart, and report storage. Hold or schedule my first customer conversation.

## Day 3 — 2026-12-17

**Hours worked:** 7

**Shipped today:** Ran the workload form and results page locally and committed the report flow (server-side validation, report storage behind a random id, lever chart, top-3 options). Switched the plain-English intake to Groq's free tier (GPT OSS 20B) and tested it on the example workload; the extracted values appeared with "inferred" badges for review. Created a Supabase project, ran the schema, and connected report storage. Deployed the app to Vercel with environment variables and set NEXT_PUBLIC_SITE_URL so share links and the preview image use the live address. [Add: updated Groq models in the price table / lead form tested / anything else you finished.]     

**Learned:** Supabase's new sb_secret_ keys are not JWTs, so they must be sent only in the apikey header, not as a Bearer token. The REST path is added by the code, so putting /rest/v1 in the project URL doubles the path and returns PGRST125 "Invalid path". Logging the response body of a failed request made both problems obvious. Environment variables are not shared between local and Vercel and need a redeploy after changes.     

**Stuck on:** Saving reports to Supabase failed with a 500, then a 404 (PGRST125). Cause: the SUPABASE_URL in .env.local ended with /rest/v1/. Fixed by using the bare project URL and making the client strip a trailing slash or /rest/v1. Also briefly thought the share image was broken; I was requesting a placeholder URL (/r/<id>/opengraph-image) instead of a real report id.   

**Tomorrow:** Test the lead form and email end to end, run Lighthouse on the live site and fix anything under the targets, and hold my first customer conversation. Record what breaks in the other intake test inputs for PROMPTS.md.    

## Day 4 — 2026-12-18
**Hours worked:** TODO
**Shipped today:** TODO
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO


