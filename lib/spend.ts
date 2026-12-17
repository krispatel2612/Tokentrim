import { sb, supabaseConfigured } from "./supabase";

/** Worst-case cost we reserve per intake call (1k in + 800 out on a small model is ~0.5¢; we reserve 2¢). */
export const RESERVE_CENTS_PER_CALL = 2;
const mem = new Map<string, number>();

/**
 * Reserve budget BEFORE calling the LLM. Atomic in Postgres (increment_spend), so parallel
 * requests cannot overshoot. Returns false once the daily cap is reached -> caller shows the manual form.
 */
export async function reserveSpend(cents = RESERVE_CENTS_PER_CALL): Promise<boolean> {
  const cap = Number(process.env.DAILY_LLM_CAP_CENTS ?? 200);
  const day = new Date().toISOString().slice(0, 10);
  let total: number;
  if (supabaseConfigured()) {
    const res = await sb("rpc/increment_spend", { method: "POST", body: JSON.stringify({ p_day: day, p_cents: cents }) });
    if (!res.ok) return false; // fail closed: if we cannot count spend, we do not spend
    total = Number(await res.json());
  } else {
    total = (mem.get(day) ?? 0) + cents;
    mem.set(day, total);
  }
  return total <= cap;
}
