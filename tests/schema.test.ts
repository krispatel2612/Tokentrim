import { describe, expect, it } from "vitest";
import { parseIntake } from "../lib/schema";

const good = {
  lines: [{ label: "Support bot", modelId: "gpt-5", requestsPerMonth: 40000, inputTokens: 2000, outputTokens: 300, task: "chat", quality: "good_enough", cachedPrefixShare: 0.7, batchableShare: 0, inferred: ["inputTokens"] }],
};

describe("LLM intake validation", () => {
  it("accepts valid JSON, including when wrapped in markdown fences", () => {
    const r = parseIntake("```json\n" + JSON.stringify(good) + "\n```");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.lines[0].inferred).toEqual(["inputTokens"]);
  });

  it("rejects non-JSON output", () => {
    expect(parseIntake("Sure! Here is your workload: ...").ok).toBe(false);
  });

  it("rejects model ids that are not in the price table", () => {
    const bad = structuredClone(good);
    bad.lines[0].modelId = "gpt-4-turbo-imaginary";
    expect(parseIntake(JSON.stringify(bad)).ok).toBe(false);
  });

  it("rejects out-of-range values (negative tokens, share above 1, unknown task)", () => {
    for (const patch of [{ inputTokens: -5 }, { cachedPrefixShare: 1.5 }, { task: "poetry" }, { requestsPerMonth: 1.5 }]) {
      expect(parseIntake(JSON.stringify({ lines: [{ ...good.lines[0], ...patch }] })).ok).toBe(false);
    }
  });

  it("rejects an empty lines array and more than 8 lines", () => {
    expect(parseIntake(JSON.stringify({ lines: [] })).ok).toBe(false);
    expect(parseIntake(JSON.stringify({ lines: Array(9).fill(good.lines[0]) })).ok).toBe(false);
  });
});
