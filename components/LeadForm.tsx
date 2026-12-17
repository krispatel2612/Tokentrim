"use client";
import { useState } from "react";
import type { Verdict } from "@/lib/types";

export default function LeadForm({ reportId, verdict }: { reportId: string; verdict: Verdict }) {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const high = verdict === "meterline";

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("sending"); setError("");
    const res = await fetch("/api/lead", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: f.get("email"), company: f.get("company") || undefined, role: f.get("role") || undefined,
        spendBand: f.get("spendBand") || undefined, reportId, wantsCall: f.get("wantsCall") === "on",
        priceAlerts: verdict === "efficient", website: f.get("website") || undefined,
      }),
    }).catch(() => null);
    if (res?.ok) setState("done");
    else { setState("idle"); setError(((await res?.json().catch(() => null)) as { message?: string } | null)?.message ?? "Could not save. Try again."); }
  }

  if (state === "done") return <p className="cta" role="status">Saved. Check your inbox for the report link.</p>;
  return (
    <form onSubmit={submit} className={high ? "cta" : "panel"} id="lead">
      <h2 style={{ marginTop: 0 }}>{high ? "Capture more of this with Meterline" : verdict === "efficient" ? "Tell me when prices drop for my stack" : "Save this report"}</h2>
      {high && <p>Teams at this volume usually save more with committed capacity and routing on top. Tick the box below and we&apos;ll book a call.</p>}
      <div className="grid">
        <div><label htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" /></div>
        <div><label htmlFor="company">Company (optional)</label><input id="company" name="company" autoComplete="organization" /></div>
        <div><label htmlFor="role">Role (optional)</label><input id="role" name="role" /></div>
        <div><label htmlFor="spendBand">Monthly LLM spend (optional)</label>
          <select id="spendBand" name="spendBand" defaultValue=""><option value="">Prefer not to say</option><option>&lt;1k</option><option>1k-10k</option><option>10k-50k</option><option>50k+</option></select></div>
      </div>
      <div className="hp" aria-hidden="true"><label htmlFor="website">Website</label><input id="website" name="website" tabIndex={-1} autoComplete="off" /></div>
      {high && <p><label style={{ display: "flex", gap: 8, alignItems: "center", color: "var(--ink)" }}><input type="checkbox" name="wantsCall" style={{ width: 20, minHeight: 20 }} /> Yes, I&apos;d like a call with Meterline</label></p>}
      {error && <p className="err" role="alert">{error}</p>}
      <button type="submit" disabled={state === "sending"} style={{ marginTop: 12 }}>{state === "sending" ? "Saving…" : high ? "Email me the report" : "Save report"}</button>
    </form>
  );
}
