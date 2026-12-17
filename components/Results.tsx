import { getModel } from "@/lib/pricing";
import { usd } from "@/lib/format";
import { COMMITTED_DISCOUNT } from "@/lib/engine";
import type { Lever, Report } from "@/lib/types";

const LEVER_LABEL: Record<Lever, string> = { downgrade: "Cheaper model", routing: "Routing", caching: "Prompt caching", batch: "Batch pricing", committed: "Committed capacity" };

export default function Results({ report }: { report: Report }) {
  const max = Math.max(1, ...Object.values(report.levers));
  return (
    <>
      <p className="sub" style={{ margin: 0 }}>Estimated savings per year</p>
      <p className="hero-num">{report.verdict === "efficient" ? usd(Math.max(0, report.annualSavings)) : usd(report.annualSavings)}</p>
      <div className="stats">
        <div className="stat"><span>Current monthly spend</span><b>{usd(report.currentMonthly)}</b></div>
        <div className="stat"><span>Optimised monthly spend</span><b>{usd(report.optimizedMonthly)}</b></div>
        <div className="stat"><span>Monthly savings</span><b>{usd(report.monthlySavings)}</b></div>
      </div>

      {report.verdict === "efficient" && (
        <p className="notice">Your setup is already efficient. We found about {usd(Math.max(0, report.monthlySavings))} a month, which isn&apos;t worth a migration on its own. We won&apos;t invent savings. Sign up below and we&apos;ll tell you when prices drop for your stack.</p>
      )}

      <h2>Where the savings come from</h2>
      <div role="list" aria-label="Savings by lever">
        {(Object.keys(LEVER_LABEL) as Lever[]).map((k) => (
          <div className="bar-row" role="listitem" key={k}>
            <span>{LEVER_LABEL[k]}</span>
            <span className="bar" aria-hidden="true"><span style={{ width: `${Math.max(0, (report.levers[k] / max) * 100)}%` }} /></span>
            <b>{usd(report.levers[k])}/mo</b>
          </div>
        ))}
      </div>
      <p className="sub" style={{ fontSize: ".85rem" }}>Levers are applied in order (model → routing → caching → batch → committed), each on what the last one left, so nothing is counted twice. Committed capacity assumes a flat {COMMITTED_DISCOUNT * 100}% off list price.</p>

      <h2>Line by line</h2>
      {report.lines.map((l) => (
        <section className="panel" key={l.lineId} aria-label={l.label}>
          <h3 style={{ margin: "0 0 4px" }}>{l.label}</h3>
          <p style={{ margin: "0 0 8px" }}>
            {getModel(l.currentModelId).name} <b>{usd(l.currentCost)}</b> → {getModel(l.recommendedModelId).name}{l.routing ? ` + ${getModel(l.routing.targetModelId).name} routing` : ""} <b>{usd(l.optimizedCost)}</b>
            {" "}— saves <b style={{ color: "var(--save)" }}>{usd(l.savings)}/mo</b>
          </p>
          <p style={{ margin: "0 0 12px", color: "var(--muted)" }}>{l.reason}</p>
          <div className="table-scroll">
            <table>
              <caption className="sr-only">Top three model options for {l.label}</caption>
              <thead><tr><th scope="col">Option</th><th scope="col">Monthly cost</th><th scope="col">Quality tier</th><th scope="col">Trade-off</th></tr></thead>
              <tbody>{l.options.map((o) => (<tr key={o.modelId}><th scope="row">{o.name} <span style={{ color: "var(--muted)", fontWeight: 400 }}>({o.provider})</span></th><td>{usd(o.monthlyCost)}</td><td>{o.tier}</td><td>{o.tradeoff}</td></tr>))}</tbody>
            </table>
          </div>
        </section>
      ))}
    </>
  );
}
