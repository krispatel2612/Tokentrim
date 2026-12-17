"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MODELS } from "@/lib/pricing";
import { TASKS, QUALITIES, type IntakeLine } from "@/lib/schema";
import type { WorkloadLine } from "@/lib/types";

const KEY = "tokentrim:v1";
const newId = () => Math.random().toString(36).slice(2, 10);
const blank = (): WorkloadLine => ({
  id: newId(), label: "Support chat", modelId: "gpt-5", requestsPerMonth: 40000, inputTokens: 1500, outputTokens: 400,
  task: "chat", quality: "good_enough", cachedPrefixShare: 0.5, batchableShare: 0, inferred: [],
});
const providers = Array.from(new Set(MODELS.map((m) => m.provider)));

export default function Calculator() {
  const router = useRouter();
  const [lines, setLines] = useState<WorkloadLine[]>([blank()]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState<"" | "intake" | "report">("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) { const p = JSON.parse(saved) as { lines?: WorkloadLine[]; text?: string }; if (p.lines?.length) setLines(p.lines); if (p.text) setText(p.text); }
    } catch { /* storage unavailable: start fresh */ }
  }, []);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify({ lines, text })); } catch { /* ignore */ }
  }, [lines, text]);

  const update = (id: string, patch: Partial<WorkloadLine>) =>
    setLines((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch, inferred: (l.inferred ?? []).filter((f) => !(f in patch)) } : l)));

  async function runIntake() {
    setBusy("intake"); setNotice(""); setError("");
    try {
      const res = await fetch("/api/intake", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
      const data = (await res.json()) as { ok: boolean; message?: string; lines?: IntakeLine[] };
      if (data.ok && data.lines) {
        setLines(data.lines.map((l) => ({ ...l, id: newId() })));
        setNotice("Review the extracted values below. Fields marked “inferred” are the AI's guesses — edit anything that's off, then calculate.");
      } else setError(data.message ?? "AI intake failed. Please use the form below.");
    } catch { setError("AI intake failed. Please use the form below."); }
    setBusy("");
  }

  async function calculate() {
    setBusy("report"); setError("");
    try {
      const res = await fetch("/api/report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lines }) });
      const data = (await res.json()) as { id?: string; message?: string };
      if (res.ok && data.id) router.push(`/r/${data.id}`);
      else setError(data.message ?? "Something went wrong. Please check your numbers.");
    } catch { setError("Network error. Please try again."); }
    setBusy("");
  }

  const tag = (l: WorkloadLine, f: string) => (l.inferred?.includes(f) ? <span className="badge">inferred</span> : null);

  return (
    <>
      <section className="panel" aria-labelledby="intake-h">
        <h2 id="intake-h" style={{ marginTop: 0 }}>Describe your workload (optional)</h2>
        <label htmlFor="intake">In your own words — models, volumes, what each job does</label>
        <textarea id="intake" value={text} maxLength={1500} onChange={(e) => setText(e.target.value)}
          placeholder="We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets." />
        <div className="row" style={{ marginTop: 8 }}>
          <button className="secondary" onClick={runIntake} disabled={busy !== "" || text.trim().length < 10}>{busy === "intake" ? "Reading…" : "Fill the form for me"}</button>
          <span className="sub" style={{ margin: 0, fontSize: ".85rem" }}>Optional. The form below works without AI.</span>
        </div>
        <div aria-live="polite">
          {notice && <p className="notice">{notice}</p>}
          {error && <p className="notice" role="alert">{error}</p>}
        </div>
      </section>

      {lines.map((l, i) => (
        <fieldset key={l.id} className="panel" style={{ margin: "0 0 16px" }}>
          <legend style={{ fontWeight: 700 }}>Workload line {i + 1}</legend>
          <div className="grid">
            <div><label htmlFor={`${l.id}-label`}>Name{tag(l, "label")}</label><input id={`${l.id}-label`} value={l.label} maxLength={80} onChange={(e) => update(l.id, { label: e.target.value })} /></div>
            <div><label htmlFor={`${l.id}-model`}>Current model{tag(l, "modelId")}</label>
              <select id={`${l.id}-model`} value={l.modelId} onChange={(e) => update(l.id, { modelId: e.target.value })}>
                {providers.map((p) => <optgroup key={p} label={p}>{MODELS.filter((m) => m.provider === p).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</optgroup>)}
              </select></div>
            <div><label htmlFor={`${l.id}-req`}>Requests / month{tag(l, "requestsPerMonth")}</label><input id={`${l.id}-req`} type="number" min={1} value={l.requestsPerMonth} onChange={(e) => update(l.id, { requestsPerMonth: Math.max(1, Math.round(Number(e.target.value))) })} /></div>
            <div><label htmlFor={`${l.id}-in`}>Avg input tokens{tag(l, "inputTokens")}</label><input id={`${l.id}-in`} type="number" min={1} value={l.inputTokens} onChange={(e) => update(l.id, { inputTokens: Math.max(1, Math.round(Number(e.target.value))) })} /></div>
            <div><label htmlFor={`${l.id}-out`}>Avg output tokens{tag(l, "outputTokens")}</label><input id={`${l.id}-out`} type="number" min={0} value={l.outputTokens} onChange={(e) => update(l.id, { outputTokens: Math.max(0, Math.round(Number(e.target.value))) })} /></div>
            <div><label htmlFor={`${l.id}-task`}>Task{tag(l, "task")}</label>
              <select id={`${l.id}-task`} value={l.task} onChange={(e) => update(l.id, { task: e.target.value as WorkloadLine["task"] })}>{TASKS.map((t) => <option key={t} value={t}>{t}</option>)}</select></div>
            <div><label htmlFor={`${l.id}-q`}>Quality needed{tag(l, "quality")}</label>
              <select id={`${l.id}-q`} value={l.quality} onChange={(e) => update(l.id, { quality: e.target.value as WorkloadLine["quality"] })}>
                {QUALITIES.map((q) => <option key={q} value={q}>{{ frontier: "Must stay frontier", good_enough: "Good enough is fine", cheapest: "Cheapest that works" }[q]}</option>)}</select></div>
            <div><label htmlFor={`${l.id}-cache`}>Repeated prefix, % of input{tag(l, "cachedPrefixShare")}</label><input id={`${l.id}-cache`} type="number" min={0} max={100} value={Math.round(l.cachedPrefixShare * 100)} onChange={(e) => update(l.id, { cachedPrefixShare: Math.min(1, Math.max(0, Number(e.target.value) / 100)) })} /></div>
            <div><label htmlFor={`${l.id}-batch`}>Can wait 24h, % of requests{tag(l, "batchableShare")}</label><input id={`${l.id}-batch`} type="number" min={0} max={100} value={Math.round(l.batchableShare * 100)} onChange={(e) => update(l.id, { batchableShare: Math.min(1, Math.max(0, Number(e.target.value) / 100)) })} /></div>
          </div>
          {lines.length > 1 && <button className="secondary" style={{ marginTop: 12 }} onClick={() => setLines((ls) => ls.filter((x) => x.id !== l.id))}>Remove line</button>}
        </fieldset>
      ))}

      <div className="row">
        {lines.length < 8 && <button className="secondary" onClick={() => setLines((ls) => [...ls, blank()])}>Add another workload</button>}
        <button onClick={calculate} disabled={busy !== ""}>{busy === "report" ? "Calculating…" : "Calculate my savings"}</button>
      </div>
    </>
  );
}
