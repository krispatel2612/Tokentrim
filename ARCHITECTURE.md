# ARCHITECTURE.md

## System diagram
```mermaid
flowchart LR
  U[Visitor browser] -->|plain English| I[/POST /api/intake/]
  I --> RL1[Rate limit + 1,500 char cap]
  RL1 --> SC[Reserve spend - atomic Postgres]
  SC -->|under cap| L[LLM - JSON output]
  SC -->|cap hit| FB[Manual form fallback]
  L --> V[Zod schema validation]
  V -->|valid| R1[Editable lines, inferred fields marked]
  V -->|invalid / timeout| FB
  R1 --> U
  U -->|reviewed lines| RP[/POST /api/report/]
  RP --> E[Deterministic cost engine]
  E --> DB[(Supabase: reports)]
  DB --> PAGE[/r/id public page + OG image/]
  PAGE -->|email| LD[/POST /api/lead/]
  LD --> DB2[(Supabase: leads)]
  LD --> EM[Resend email with link]
```

## Data flow: plain-English input to final report
1. The visitor types a description. The server checks the IP rate limit and length, then **reserves budget**, then calls the LLM (Groq, GPT OSS 20B) with a prompt that includes the allowed model ids.
2. The raw text is parsed and validated with Zod. Anything invalid becomes a polite fallback to the manual form.
3. The browser shows the extracted lines; guessed fields carry an "inferred" badge. Nothing is calculated until the user reviews and presses Calculate.
4. `/api/report` re-validates input server-side (never trusting the client) and runs `analyze()`: downgrade → routing → caching → batch → committed. Each lever works on what the previous left, so savings add up exactly.
5. The report and its lines are stored under a random id. `/r/[id]` renders from the stored result, and `opengraph-image` draws the savings figure for link previews. No email or company is ever stored on a report row.
6. Optionally the visitor saves the report with an email. The lead goes to a separate table and Resend sends the link.

## Why this stack
- **Next.js + TypeScript on Vercel:** one repo gives server-side API routes (keys never reach the client), server-rendered report pages for fast loads and share previews, and built-in dynamic OG images. TypeScript types the workload and report so the engine and UI can't drift apart.
- **Supabase (Postgres):** a real relational store, plus an atomic SQL function for the spend counter, which in-memory counters can't provide on serverless.
- **Zod:** one schema validates both LLM output and browser input.
- **Plain CSS:** no dependency, tiny bundle, easy dark mode and focus styles.

## How LLM cost and latency stay bounded
- AI is used in exactly one endpoint; the calculator and report pipeline make no LLM calls.
- Provider: Groq's free tier running `openai/gpt-oss-20b` through its OpenAI-compatible API. I chose it because it needs no paid credit, supports JSON output and is fast; the call is isolated in one function (`callIntakeLLM`), so the provider can be swapped without touching validation or the engine.
- Small model, `temperature: 0`, JSON response format, 12-second timeout, 1,500-character input.
- Per-IP rate limit (5 per 10 minutes) and a **global daily cap** (default $2) reserved atomically before each call; if the counter can't be read, we fail closed.
- Worst case: ≈ 100 calls/day at a 2¢ reservation (≈ $2) regardless of how many visitors arrive. On the free tier the real cost is $0, and the cap still bounds usage if the provider is ever switched to a paid plan.

## What I'd change for 10,000 reports a day
- Replace in-memory rate limiting with Redis (Upstash) so limits hold across instances.
- Move email sending and any price-change recalculation to a queue (e.g. Inngest or a Supabase queue) with retries, so the request path stays fast.
- Cache static assets and report pages at the edge; reports are immutable, so they can be cached indefinitely.
- Pre-render OG images at report creation and store them, instead of rendering on every crawler hit.
- Add observability (error tracking, intake success rate, p95 latency) and an `analytics_events` table.
- Version the price table in the database with effective dates, so old reports keep the prices they were calculated with.
- Keep the spend counter, but split it into per-feature budgets, and add bot protection (Turnstile) on the lead form.