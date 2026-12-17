# GTM.md

## Exact target user
**Founding engineer or CTO at a seed-to-Series A startup (5–30 people) whose OpenAI or Anthropic bill has just crossed about $2,000 a month.** They picked one frontier model at launch, nobody owns the bill, and they have no ML-platform team. Secondary: the solo founder of a bootstrapped AI product watching margins.

## The moment they need this
A finance-minded cofounder or investor asks, "why did our API bill double?" Or a new customer with 10x the usage signs, and the engineer realises the unit economics break at that volume. They search for "reduce OpenAI API costs", "GPT-5 vs GPT-5 mini cost", "prompt caching savings" and "LLM cost calculator". Most results are pricing tables, which tell them prices but not what *they* would save.

## Where they spend time
- Hacker News (Show HN, and "Ask HN: how do you control LLM costs?" threads)
- r/OpenAI, r/ClaudeAI, r/LocalLLaMA, r/SaaS and r/startups
- Latent Space and MLOps Community Slack/Discord servers; Indie Hackers
- Newsletters: TLDR AI, Latent Space, Ben's Bites, The Pragmatic Engineer
- X: lists of AI engineers and indie builders who post their own API bills

## First 100 users in 30 days, no paid budget
1. **Week 1: seed with proof.** Run the tool on three public cases (e.g. a well-known open-source RAG app's published usage) and post the before/after as screenshots on X. Each report page already has an OG image, so every share is an ad.
2. **Week 1–2: reply, don't pitch.** Find 30 X/Reddit/HN threads where someone complains about their bill. Reply with a specific number from their own description, plus the report link. Aim for helpful answers, not links dropped cold.
3. **Week 2: Show HN** on a Tuesday–Thursday morning (US time) with the honest angle: "it tells you when you're already efficient." Honesty is the hook for a sceptical audience.
4. **Week 3: write one useful post**: "Where your LLM bill actually goes: caching, batch and routing, with real numbers." Cross-post to Indie Hackers and relevant Slack communities where self-promotion is allowed.
5. **Week 3–4: partner swaps.** Offer 5 AI newsletter writers a pre-filled report for their own stack in exchange for a mention.
6. **Throughout:** every conversation I have for customer discovery ends with "run it on your own workload and tell me what's wrong." The first 20 users come from those 10-minute calls.

## One channel only Meterline could use
**Gateway-embedded audits.** Meterline already routes traffic for customers, so it can show an existing gateway user a *prefilled* report built from their real token counts, with no form at all, and publish an anonymised quarterly "State of LLM spend" report from aggregate routing data. No outside team has that data.

## Week-1 numbers that look good
- 1,500 visits, 300 completed reports (20% visit→report)
- 60 emails captured (20% of reports)
- At least 25 reports shared or opened by someone other than the creator (the growth loop is working)
- 5+ reports above $1,000/month in savings, and 2 sales calls booked
- Qualitative: 10 replies or DMs saying "this was wrong because…". Those are worth more than the totals.
