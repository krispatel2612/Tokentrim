import { MODELS, getModel } from "./pricing";
import { effectiveTier, meetsQuality } from "./tiers";
import type { Lever, LineResult, Model, ModelOption, Report, TaskType, Verdict, WorkloadLine } from "./types";

/** Flat discount Meterline's committed capacity adds on top of everything else. */
export const COMMITTED_DISCOUNT = 0.2;
/** Assumed share of cacheable tokens that actually hit the cache. */
export const CACHE_HIT_RATE = 0.9;
/** Assumed share of traffic that is "easy" enough to route to the cheapest small model. */
export const ROUTING_EASY_SHARE: Record<TaskType, number> = {
  chat: 0.4, classification: 0, summarisation: 0.3, code: 0.2, rag: 0.3, agentic: 0.1,
};

const LEVERS: Lever[] = ["downgrade", "routing", "caching", "batch", "committed"];
const zeroLevers = (): Record<Lever, number> => ({ downgrade: 0, routing: 0, caching: 0, batch: 0, committed: 0 });

export const perRequestCost = (m: Model, inTok: number, outTok: number): number =>
  (inTok * m.inPer1M + outTok * m.outPer1M) / 1e6;

/** Expected caching savings per request: hits are cheaper, misses may pay a write premium. */
export function cachingSavingsPerRequest(m: Model, inTok: number, prefixShare: number): number {
  if (m.cacheReadPer1M == null) return 0;
  const tokens = inTok * prefixShare;
  const writePrice = m.cacheWritePer1M ?? m.inPer1M;
  const perM = CACHE_HIT_RATE * (m.inPer1M - m.cacheReadPer1M) - (1 - CACHE_HIT_RATE) * (writePrice - m.inPer1M);
  return Math.max(0, (tokens * perM) / 1e6);
}

const cheapest = (ms: Model[], l: WorkloadLine): Model | undefined =>
  [...ms].sort((a, b) => perRequestCost(a, l.inputTokens, l.outputTokens) - perRequestCost(b, l.inputTokens, l.outputTokens))[0];

/**
 * Lever order (each lever works on what the previous one left):
 *  1. Downgrade — biggest, simplest change; decides which model everything else is priced on.
 *  2. Routing   — easy share goes to the cheapest small model; remainder stays on step-1 model.
 *  3. Caching   — priced with the *recommended* model's cache rates, on the non-routed traffic only.
 *  4. Batch     — discount applies to the cost left after caching (conservative: discounts multiply).
 *  5. Committed — flat 20% off whatever remains, including routed traffic.
 * Because each lever starts from the previous lever's output, savings always sum to current − optimised.
 */
export function analyzeLine(line: WorkloadLine): LineResult {
  const current = getModel(line.modelId);
  const reqs = line.requestsPerMonth;
  const unit = (m: Model) => perRequestCost(m, line.inputTokens, line.outputTokens);
  const currentCost = reqs * unit(current);

  // 1. downgrade
  const eligible = MODELS.filter((m) => meetsQuality(m, line.task, line.quality));
  const best = cheapest(eligible, line);
  const target = best && unit(best) < unit(current) ? best : current;
  const downgrade = reqs * (unit(current) - unit(target));

  // 2. routing
  const routerPool = MODELS.filter((m) => effectiveTier(m, line.task) <= 3);
  const router = cheapest(routerPool, line);
  let routedReqs = 0;
  let routing = 0;
  if (router && unit(router) < unit(target)) {
    routedReqs = reqs * ROUTING_EASY_SHARE[line.task];
    routing = routedReqs * (unit(target) - unit(router));
  }
  const primaryReqs = reqs - routedReqs;
  const primaryCost = primaryReqs * unit(target);

  // 3. caching
  const caching = primaryReqs * cachingSavingsPerRequest(target, line.inputTokens, line.cachedPrefixShare);
  const afterCache = primaryCost - caching;

  // 4. batch
  const batch = afterCache * line.batchableShare * target.batchDiscount;
  const afterBatch = afterCache - batch;

  // 5. committed
  const subtotal = afterBatch + routedReqs * (router ? unit(router) : 0);
  const committed = subtotal * COMMITTED_DISCOUNT;
  const optimizedCost = subtotal - committed;

  const levers = { downgrade, routing, caching, batch, committed };
  const savings = currentCost - optimizedCost;

  const options: ModelOption[] = [...eligible]
    .sort((a, b) => unit(a) - unit(b))
    .slice(0, 3)
    .map((m) => {
      const cost = reqs * unit(m);
      const diff = currentCost > 0 ? Math.round((1 - cost / currentCost) * 100) : 0;
      const t = effectiveTier(m, line.task);
      const cur = effectiveTier(current, line.task);
      const tradeoff =
        m.id === current.id ? "Your current model." :
        t > cur ? `${diff}% cheaper, but a lower quality tier for this task — test it on your own prompts first.` :
        `${diff}% cheaper at the same quality tier.`;
      return { modelId: m.id, name: m.name, provider: m.provider, monthlyCost: cost, tier: t, tradeoff };
    });

  const parts: string[] = [];
  if (target.id !== current.id) parts.push(`Move to ${target.name}: it meets your "${line.quality.replace("_", " ")}" bar for ${line.task}`);
  if (routedReqs > 0) parts.push(`route ~${Math.round(ROUTING_EASY_SHARE[line.task] * 100)}% of easy requests to ${router!.name}`);
  if (caching > 0) parts.push(`cache the repeated prefix on ${target.name}`);
  if (batch > 0) parts.push("send waiting traffic through the batch API");
  const reason = parts.length ? parts.join("; ") + "." : "This line is already priced efficiently; only committed capacity applies.";

  return {
    lineId: line.id, label: line.label, currentModelId: current.id, recommendedModelId: target.id,
    routing: routedReqs > 0 && router ? { targetModelId: router.id, share: ROUTING_EASY_SHARE[line.task] } : null,
    currentCost, optimizedCost, savings, levers, reason, options,
  };
}

export function verdictFor(monthlySavings: number, currentMonthly: number): Verdict {
  if (monthlySavings >= 1000) return "meterline";
  if (monthlySavings < 50 || (currentMonthly > 0 && monthlySavings / currentMonthly < 0.05)) return "efficient";
  return "standard";
}

export function analyze(lines: WorkloadLine[]): Report {
  const results = lines.map(analyzeLine);
  const levers = zeroLevers();
  let currentMonthly = 0;
  let optimizedMonthly = 0;
  for (const r of results) {
    currentMonthly += r.currentCost;
    optimizedMonthly += r.optimizedCost;
    for (const l of LEVERS) levers[l] += r.levers[l];
  }
  const monthlySavings = currentMonthly - optimizedMonthly;
  return {
    lines: results, currentMonthly, optimizedMonthly, monthlySavings,
    annualSavings: monthlySavings * 12, levers, verdict: verdictFor(monthlySavings, currentMonthly),
  };
}
