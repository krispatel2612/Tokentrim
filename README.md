# Tokentrim — LLM cost optimizer

Tokentrim is a free web app where engineers and founders describe their LLM workload (in plain English or a form) and get a sourced, line-by-line estimate of what they could save from cheaper models, prompt caching, batch pricing, routing and Meterline's committed capacity. It is built for the person who picked one frontier model at launch and has never revisited the bill, and every report gets a shareable link with a social preview image.

**Live app:** https://tokentrim-omega.vercel.app/ 

## Quick start
```bash
npm ci
cp .env.example .env.local   # fill in what you have; every key is optional locally
npm run dev                  # http://localhost:3000
npm run lint && npm run typecheck && npm test
```
Without any keys the app works end to end: AI intake falls back to the manual form, and reports/leads are held in memory.

**Deploy (Vercel):** import the repo, set the environment variables below, run `supabase/schema.sql` in your Supabase SQL editor, deploy.

| Variable | Purpose |
|---|---|
| `ANTHROPIC_API_KEY` | Plain-English intake (server only) |
| `INTAKE_MODEL` | Model used for intake (default `claude-haiku-5-5`) |
| `DAILY_LLM_CAP_CENTS` | Hard daily LLM spend cap in cents (default 200 = $2) |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Reports, leads and spend counter (server only) |
| `RESEND_API_KEY`, `EMAIL_FROM` | Report email |
| `NEXT_PUBLIC_SITE_URL` | Absolute URL for share/OG tags |
| `NEXT_PUBLIC_BOOKING_URL` | Optional Meterline booking link |

## Abuse protection
- **Rate limits per IP:** intake 5 per 10 min, report 20 per hour, lead form 5 per hour (HTTP 429 with a clear message).
- **Input cap:** intake text max 1,500 characters; schema limits on every field.
- **Spend cap:** budget (2¢) is reserved *before* each LLM call via an atomic Postgres function; default cap $2/day, well under the $5/day limit. When the cap is hit or the counter can't be read, the app **fails closed**: the user sees "today's AI limit reached" and the manual form, which still works.
- Honeypot field on the lead form.

## Decisions
1. **Deterministic engine, AI only for intake.** Numbers must be reproducible and testable; an LLM can't be unit-tested for arithmetic. Trade-off: recommendations can't react to nuance in a user's description beyond the structured fields.
2. **Tiers by size class plus task adjustments, not per-model benchmark ranks.** Benchmarks shift weekly; size classes are stable and easy to defend. Trade-off: coarser than a real eval. Judgment calls are listed in MODEL_TIERS.md.
3. **Conservative lever stacking.** Levers run in a fixed order and discounts multiply, so savings are never double-counted. Trade-off: may understate savings for providers where caching and batch stack more favourably.
4. **In-memory rate limiting.** Zero infrastructure for the MVP; per-instance only. Trade-off: weaker under serverless scale-out, so the spend cap (which *is* shared in Postgres) is the real safety net. See ARCHITECTURE.md for the 10k/day change.
5. **Supabase over REST, no SDK, plain CSS, no chart library.** Fewer dependencies and a smaller client bundle (Lighthouse), and bars are accessible HTML. Trade-off: more hand-written glue code.

See ARCHITECTURE.md, TESTS.md, PRICING_SOURCES.md, MODEL_TIERS.md, PROMPTS.md and the business files (GTM, UNIT_ECONOMICS, METRICS, LANDING_COPY, CUSTOMER_CONVERSATIONS).
