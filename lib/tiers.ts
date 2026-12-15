import type { Model, Quality, TaskType } from "./types";

/**
 * Effective quality tier (1 = best). Base tier comes from the model's size class,
 * then a documented, task-specific adjustment is applied (see MODEL_TIERS.md):
 *  - classification/extraction: mid and small models are one tier better (narrow task, benchmarks saturate).
 *  - agentic: small models drop out (tier 4) because multi-step tool use degrades sharply.
 */
export function effectiveTier(m: Model, task: TaskType): number {
  const base = m.size === "flagship" ? 1 : m.size === "mid" ? 2 : 3;
  if (task === "classification" && base > 1) return base - 1;
  if (task === "agentic" && base === 3) return 4;
  return base;
}

export const MAX_TIER: Record<Quality, number> = { frontier: 1, good_enough: 2, cheapest: 3 };

export function meetsQuality(m: Model, task: TaskType, q: Quality): boolean {
  return effectiveTier(m, task) <= MAX_TIER[q];
}
