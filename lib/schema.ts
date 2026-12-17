import { z } from "zod";
import { MODEL_IDS } from "./pricing";

export const TASKS = ["chat", "classification", "summarisation", "code", "rag", "agentic"] as const;
export const QUALITIES = ["frontier", "good_enough", "cheapest"] as const;

export const lineSchema = z.object({
  label: z.string().min(1).max(80),
  modelId: z.string().refine((id) => MODEL_IDS.includes(id), "unknown model id"),
  requestsPerMonth: z.number().int().min(1).max(10_000_000_000),
  inputTokens: z.number().int().min(1).max(2_000_000),
  outputTokens: z.number().int().min(0).max(200_000),
  task: z.enum(TASKS),
  quality: z.enum(QUALITIES),
  cachedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
  inferred: z.array(z.string().max(40)).max(12).default([]),
});

export const intakeSchema = z.object({ lines: z.array(lineSchema).min(1).max(8) });
export type IntakeLine = z.infer<typeof lineSchema>;

export type ParseResult = { ok: true; lines: IntakeLine[] } | { ok: false; error: string };

/** Parse and validate raw LLM text. Never trusts the model: anything off-schema is rejected. */
export function parseIntake(raw: string): ParseResult {
  const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "").trim();
  let json: unknown;
  try {
    json = JSON.parse(cleaned);
  } catch {
    return { ok: false, error: "Response was not valid JSON" };
  }
  const parsed = intakeSchema.safeParse(json);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Schema mismatch" };
  return { ok: true, lines: parsed.data.lines };
}

/** What the report endpoint accepts from the browser. */
export const reportRequestSchema = z.object({ lines: z.array(lineSchema.extend({ id: z.string().max(40) })).min(1).max(8) });
