export type Size = "flagship" | "mid" | "small";
export type TaskType = "chat" | "classification" | "summarisation" | "code" | "rag" | "agentic";
export type Quality = "frontier" | "good_enough" | "cheapest";
export type Lever = "downgrade" | "routing" | "caching" | "batch" | "committed";

export interface Model {
  id: string;
  provider: string;
  name: string;
  size: Size;
  inPer1M: number;
  outPer1M: number;
  /** Price per 1M cached-read input tokens; null = provider has no prompt caching for this model. */
  cacheReadPer1M: number | null;
  /** Price per 1M cache-write tokens; null = no separate write fee. */
  cacheWritePer1M: number | null;
  /** Fraction discount for batch/async API (0 = none). */
  batchDiscount: number;
  priceUrl: string;
}

export interface WorkloadLine {
  id: string;
  label: string;
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  task: TaskType;
  quality: Quality;
  /** 0..1 share of input tokens that is a repeated prefix. */
  cachedPrefixShare: number;
  /** 0..1 share of requests that can wait up to 24h. */
  batchableShare: number;
  /** Field names the LLM inferred rather than the user stating. */
  inferred?: string[];
}

export interface ModelOption {
  modelId: string;
  name: string;
  provider: string;
  monthlyCost: number;
  tier: number;
  tradeoff: string;
}

export interface LineResult {
  lineId: string;
  label: string;
  currentModelId: string;
  recommendedModelId: string;
  routing: { targetModelId: string; share: number } | null;
  currentCost: number;
  optimizedCost: number;
  savings: number;
  levers: Record<Lever, number>;
  reason: string;
  options: ModelOption[];
}

export type Verdict = "meterline" | "standard" | "efficient";

export interface Report {
  lines: LineResult[];
  currentMonthly: number;
  optimizedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  levers: Record<Lever, number>;
  verdict: Verdict;
}
