# METRICS.md

## North Star
**Qualified leads per month: reports with at least $1,000/month in estimated savings where the visitor left an email or asked for a call.**
Why: this is a lead-generation tool used a few times a year, so visits and daily actives measure the wrong thing. A qualified lead is the event Meterline can turn into revenue, and it can only happen if the report was accurate, trusted and shared.

## Three input metrics
1. **Visit → completed report rate.** If people start and abandon, intake is too hard. Target 20–30%.
2. **Report → email capture rate, split by savings band.** Shows whether the "save this report" ask lands, and whether high-savings users convert better, as the page is designed to make them.
3. **Share-driven visits per report.** Visits to `/r/[id]` from anyone other than the creator, divided by reports created. Above 0.5 means the growth loop works.

## What I'd instrument first
- A single events table: `visit`, `intake_started`, `intake_succeeded`, `intake_fallback`, `report_created`, `lead_saved`, `call_requested`, `shared_report_viewed`.
- Intake outcome per attempt: succeeded, failed validation, timed out, or hit the spend cap. This tells me whether AI intake helps or hurts.
- Whether a report was edited after intake (how often the AI's guess was wrong).
- Savings band and verdict on every report, so I can see how many users are "already efficient."

## What would make me change direction
- **If under 3% of reports reach $1,000/month in savings** after 1,000 reports, the audience is the wrong size of company. I would move upstream: target teams with large workloads directly, or make gateway-embedded audits the main product.
- **If sales calls from reports close below 5%**, I'd suspect the estimates are not trusted, and shift effort from traffic to accuracy: real usage import and live spot-check.
- **If share-driven visits stay near zero**, the page isn't screenshot-worthy, and the OG image and headline get redesigned before I spend any more on acquisition.
