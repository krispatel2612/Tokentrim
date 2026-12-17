import { NextResponse } from "next/server";
import { analyze } from "@/lib/engine";
import { reportRequestSchema } from "@/lib/schema";
import { clientIp, rateLimit } from "@/lib/ratelimit";
import { saveReport } from "@/lib/store";
import type { WorkloadLine } from "@/lib/types";

export async function POST(req: Request) {
  const rl = rateLimit(`report:${clientIp(req)}`, 20, 60 * 60_000);
  if (!rl.ok) return NextResponse.json({ message: "Too many reports. Try again later." }, { status: 429 });
  const parsed = reportRequestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Please check the highlighted fields." }, { status: 400 });
  const lines = parsed.data.lines as WorkloadLine[];
  const id = await saveReport(lines, analyze(lines)); // deterministic engine; no LLM involved
  return NextResponse.json({ id });
}
