import { describe, expect, it } from "vitest";
import { analyze, analyzeLine, cachingSavingsPerRequest, perRequestCost, COMMITTED_DISCOUNT } from "../lib/engine";
import { getModel, MODELS } from "../lib/pricing";
import { effectiveTier } from "../lib/tiers";
import type { WorkloadLine } from "../lib/types";

const base: WorkloadLine = {
  id: "a", label: "t", modelId: "gpt-5", requestsPerMonth: 1000, inputTokens: 1000, outputTokens: 500,
  task: "chat", quality: "good_enough", cachedPrefixShare: 0, batchableShare: 0,
};

describe("cost engine", () => {
  it("computes current monthly cost from per-token prices", () => {
    // 1000 req * (1000*1.25 + 500*10) / 1e6 = 6.25
    expect(analyzeLine(base).currentCost).toBeCloseTo(6.25, 6);
    expect(perRequestCost(getModel("gpt-5"), 1000, 500)).toBeCloseTo(0.00625, 8);
  });

  it("downgrade picks the cheapest model that meets the quality bar and is never costlier", () => {
    const r = analyzeLine({ ...base, modelId: "claude-opus-4-5", quality: "good_enough" });
    const rec = getModel(r.recommendedModelId);
    expect(effectiveTier(rec, "chat")).toBeLessThanOrEqual(2);
    expect(r.levers.downgrade).toBeGreaterThan(0);
    expect(r.levers.downgrade).toBeLessThanOrEqual(r.currentCost);
  });

  it("'must stay frontier' only ever recommends a flagship (or keeps the model you already use)", () => {
    for (const m of MODELS) {
      const r = analyzeLine({ ...base, modelId: m.id, quality: "frontier" });
      const rec = getModel(r.recommendedModelId);
      expect(rec.size === "flagship" || rec.id === m.id).toBe(true);
    }
  });

  it("does not recommend small models for agentic work even on 'cheapest'", () => {
    const r = analyzeLine({ ...base, task: "agentic", quality: "cheapest", modelId: "claude-opus-4-5" });
    expect(getModel(r.recommendedModelId).size).not.toBe("small");
    expect(r.routing?.targetModelId ?? "").not.toMatch(/nano|lite|haiku|8b/);
  });

  it("caching savings use the provider's real cache pricing (and are zero without it)", () => {
    expect(cachingSavingsPerRequest(getModel("mistral-large"), 1000, 0.8)).toBe(0);
    expect(cachingSavingsPerRequest(getModel("claude-sonnet-4-5"), 1000, 0.8)).toBeGreaterThan(0);
    // Anthropic: 800 tokens, 90% hit saves 0.9*(3-0.3) per 1M, 10% miss pays (3.75-3) premium
    const expected = (800 * (0.9 * 2.7 - 0.1 * 0.75)) / 1e6;
    expect(cachingSavingsPerRequest(getModel("claude-sonnet-4-5"), 1000, 0.8)).toBeCloseTo(expected, 10);
  });

  it("does not double-count: lever savings sum exactly to current minus optimised", () => {
    const lines: WorkloadLine[] = MODELS.flatMap((m) =>
      (["chat", "classification", "rag", "agentic"] as const).map((task) => ({
        ...base, id: `${m.id}-${task}`, modelId: m.id, task, quality: "cheapest" as const, cachedPrefixShare: 0.7, batchableShare: 0.5,
      })),
    );
    for (const l of lines) {
      const r = analyzeLine(l);
      const sum = Object.values(r.levers).reduce((a, b) => a + b, 0);
      expect(sum).toBeCloseTo(r.currentCost - r.optimizedCost, 8);
      expect(r.optimizedCost).toBeGreaterThanOrEqual(0);
    }
  });

  it("prices caching on the recommended model, not the replaced one", () => {
    const l = { ...base, modelId: "claude-opus-4-5", quality: "cheapest" as const, cachedPrefixShare: 0.9 };
    const r = analyzeLine(l);
    const target = getModel(r.recommendedModelId);
    expect(target.id).not.toBe("claude-opus-4-5");
    const routed = r.routing ? l.requestsPerMonth * r.routing.share : 0;
    const expected = (l.requestsPerMonth - routed) * cachingSavingsPerRequest(target, l.inputTokens, l.cachedPrefixShare);
    expect(r.levers.caching).toBeCloseTo(expected, 8);
    const onOpus = l.requestsPerMonth * cachingSavingsPerRequest(getModel("claude-opus-4-5"), l.inputTokens, 0.9);
    expect(r.levers.caching).toBeLessThan(onOpus);
  });

  it("applies the flat committed discount last and routing is zero for classification", () => {
    const r = analyzeLine({ ...base, task: "classification", quality: "cheapest" });
    expect(r.routing).toBeNull();
    expect(r.levers.routing).toBe(0);
    const subtotal = r.optimizedCost / (1 - COMMITTED_DISCOUNT);
    expect(r.levers.committed).toBeCloseTo(subtotal * COMMITTED_DISCOUNT, 8);
  });

  it("is honest: tiny or already-cheapest workloads get the 'efficient' verdict, big ones 'meterline'", () => {
    const tiny = analyze([{ ...base, modelId: "llama-3.1-8b", requestsPerMonth: 500, quality: "cheapest" }]);
    expect(tiny.verdict).toBe("efficient");
    const huge = analyze([{ ...base, modelId: "claude-opus-4-5", requestsPerMonth: 5_000_000 }]);
    expect(huge.verdict).toBe("meterline");
    expect(huge.annualSavings).toBeCloseTo(huge.monthlySavings * 12, 6);
  });
});
