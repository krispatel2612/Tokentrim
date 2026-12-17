import { randomBytes } from "crypto";
import { sb, supabaseConfigured } from "./supabase";
import type { Report, WorkloadLine } from "./types";

export interface StoredReport { id: string; lines: WorkloadLine[]; result: Report }
export interface Lead {
  email: string; company?: string; role?: string; spendBand?: string;
  reportId?: string; wantsCall: boolean; priceAlerts: boolean;
}

const g = globalThis as unknown as { __reports?: Map<string, StoredReport> };
const memReports = (g.__reports ??= new Map());

export async function saveReport(lines: WorkloadLine[], result: Report): Promise<string> {
  const id = randomBytes(6).toString("base64url");
  // No email or company is ever stored on a report row, so the public page is safe to share.
  if (!supabaseConfigured()) { memReports.set(id, { id, lines, result }); return id; }
  const res = await sb("reports", { method: "POST", body: JSON.stringify({ id, lines, result }) });
  if (!res.ok) {
    console.error("Supabase saveReport error:", res.status, await res.text());
    throw new Error("Could not save report");
  }
  return id;
}

export async function getReport(id: string): Promise<StoredReport | null> {
  if (!/^[A-Za-z0-9_-]{6,16}$/.test(id)) return null;
  if (!supabaseConfigured()) return memReports.get(id) ?? null;
  const res = await sb(`reports?id=eq.${encodeURIComponent(id)}&select=id,lines,result`);
  if (!res.ok) {
    console.error("Supabase getReport error:", res.status, await res.text());
    return null;
  }
  const rows = (await res.json()) as StoredReport[];
  return rows[0] ?? null;
}

export async function saveLead(lead: Lead): Promise<void> {
  if (!supabaseConfigured()) { console.log("lead (memory mode):", lead.email); return; }
  const res = await sb("leads", {
    method: "POST",
    body: JSON.stringify({
      email: lead.email,
      company: lead.company ?? null,
      role: lead.role ?? null,
      spend_band: lead.spendBand ?? null,
      report_id: lead.reportId ?? null,
      wants_call: lead.wantsCall,
      price_alerts: lead.priceAlerts,
    }),
  });
  if (!res.ok) {
    console.error("Supabase saveLead error:", res.status, await res.text());
    throw new Error("Could not save lead");
  }
}