import { NextResponse } from "next/server";
import { z } from "zod";
import { callIntakeLLM, MAX_INPUT_CHARS } from "@/lib/llm";
import { parseIntake } from "@/lib/schema";
import { clientIp, rateLimit } from "@/lib/ratelimit";
import { reserveSpend } from "@/lib/spend";

const body = z.object({ text: z.string().min(10).max(MAX_INPUT_CHARS) });
const fallback = (message: string, status = 200) => NextResponse.json({ ok: false, message }, { status });

export async function POST(req: Request) {
  const rl = rateLimit(`intake:${clientIp(req)}`, 5, 10 * 60_000);
  if (!rl.ok) return fallback(`Too many requests. Try again in ${rl.retryAfterSec}s, or fill in the form manually.`, 429);

  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fallback(`Describe your workload in 10–${MAX_INPUT_CHARS} characters, or use the form below.`, 400);

  if (!(await reserveSpend())) return fallback("Our free AI intake has hit today's limit. Please fill in the form manually — the calculator works the same.");

  try {
    const raw = await callIntakeLLM(parsed.data.text);
    const result = parseIntake(raw);
    if (!result.ok) return fallback("The AI couldn't read that reliably. Please fill in the form manually.");
    return NextResponse.json({ ok: true, lines: result.lines });
  } catch {
    return fallback("AI intake is unavailable right now. Please fill in the form manually.");
  }
}
