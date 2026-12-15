import type { Model } from "./types";

/**
 * SEED PRICES — must be re-verified against each priceUrl in submission week and
 * mirrored in PRICING_SOURCES.md (with the date checked).
 * Prices are USD per 1M tokens, standard (non-priority) tier, short-context.
 */
const U = {
  openai: "https://openai.com/api/pricing/",
  anthropic: "https://docs.claude.com/en/docs/about-claude/pricing",
  google: "https://ai.google.dev/gemini-api/docs/pricing",
  mistral: "https://mistral.ai/pricing#api-pricing",
  deepseek: "https://api-docs.deepseek.com/quick_start/pricing",
  groq: "https://groq.com/pricing",
};

export const MODELS: Model[] = [
  { id: "gpt-5", provider: "OpenAI", name: "GPT-5", size: "flagship", inPer1M: 1.25, outPer1M: 10, cacheReadPer1M: 0.125, cacheWritePer1M: null, batchDiscount: 0.5, priceUrl: U.openai },
  { id: "gpt-5-mini", provider: "OpenAI", name: "GPT-5 mini", size: "mid", inPer1M: 0.25, outPer1M: 2, cacheReadPer1M: 0.025, cacheWritePer1M: null, batchDiscount: 0.5, priceUrl: U.openai },
  { id: "gpt-5-nano", provider: "OpenAI", name: "GPT-5 nano", size: "small", inPer1M: 0.05, outPer1M: 0.4, cacheReadPer1M: 0.005, cacheWritePer1M: null, batchDiscount: 0.5, priceUrl: U.openai },
  { id: "claude-opus-4-5", provider: "Anthropic", name: "Claude Opus 4.5", size: "flagship", inPer1M: 5, outPer1M: 25, cacheReadPer1M: 0.5, cacheWritePer1M: 6.25, batchDiscount: 0.5, priceUrl: U.anthropic },
  { id: "claude-sonnet-4-5", provider: "Anthropic", name: "Claude Sonnet 4.5", size: "mid", inPer1M: 3, outPer1M: 15, cacheReadPer1M: 0.3, cacheWritePer1M: 3.75, batchDiscount: 0.5, priceUrl: U.anthropic },
  { id: "claude-haiku-4-5", provider: "Anthropic", name: "Claude Haiku 4.5", size: "small", inPer1M: 1, outPer1M: 5, cacheReadPer1M: 0.1, cacheWritePer1M: 1.25, batchDiscount: 0.5, priceUrl: U.anthropic },
  { id: "gemini-2.5-pro", provider: "Google", name: "Gemini 2.5 Pro", size: "flagship", inPer1M: 1.25, outPer1M: 10, cacheReadPer1M: 0.125, cacheWritePer1M: null, batchDiscount: 0.5, priceUrl: U.google },
  { id: "gemini-2.5-flash", provider: "Google", name: "Gemini 2.5 Flash", size: "mid", inPer1M: 0.3, outPer1M: 2.5, cacheReadPer1M: 0.03, cacheWritePer1M: null, batchDiscount: 0.5, priceUrl: U.google },
  { id: "gemini-2.5-flash-lite", provider: "Google", name: "Gemini 2.5 Flash-Lite", size: "small", inPer1M: 0.1, outPer1M: 0.4, cacheReadPer1M: 0.01, cacheWritePer1M: null, batchDiscount: 0.5, priceUrl: U.google },
  { id: "mistral-large", provider: "Mistral", name: "Mistral Large", size: "flagship", inPer1M: 0.5, outPer1M: 1.5, cacheReadPer1M: null, cacheWritePer1M: null, batchDiscount: 0.5, priceUrl: U.mistral },
  { id: "mistral-medium", provider: "Mistral", name: "Mistral Medium", size: "mid", inPer1M: 0.4, outPer1M: 2, cacheReadPer1M: null, cacheWritePer1M: null, batchDiscount: 0.5, priceUrl: U.mistral },
  { id: "mistral-small", provider: "Mistral", name: "Mistral Small", size: "small", inPer1M: 0.1, outPer1M: 0.3, cacheReadPer1M: null, cacheWritePer1M: null, batchDiscount: 0.5, priceUrl: U.mistral },
  // DeepSeek publishes only two API models, so it has no separate "smallest" entry.
  { id: "deepseek-reasoner", provider: "DeepSeek", name: "DeepSeek Reasoner", size: "flagship", inPer1M: 0.28, outPer1M: 0.42, cacheReadPer1M: 0.028, cacheWritePer1M: null, batchDiscount: 0, priceUrl: U.deepseek },
  { id: "deepseek-chat", provider: "DeepSeek", name: "DeepSeek Chat", size: "mid", inPer1M: 0.28, outPer1M: 0.42, cacheReadPer1M: 0.028, cacheWritePer1M: null, batchDiscount: 0, priceUrl: U.deepseek },
  { id: "llama-3.3-70b", provider: "Llama (Groq)", name: "Llama 3.3 70B", size: "flagship", inPer1M: 0.59, outPer1M: 0.79, cacheReadPer1M: null, cacheWritePer1M: null, batchDiscount: 0.5, priceUrl: U.groq },
  { id: "llama-4-scout", provider: "Llama (Groq)", name: "Llama 4 Scout", size: "mid", inPer1M: 0.11, outPer1M: 0.34, cacheReadPer1M: null, cacheWritePer1M: null, batchDiscount: 0.5, priceUrl: U.groq },
  { id: "llama-3.1-8b", provider: "Llama (Groq)", name: "Llama 3.1 8B", size: "small", inPer1M: 0.05, outPer1M: 0.08, cacheReadPer1M: null, cacheWritePer1M: null, batchDiscount: 0.5, priceUrl: U.groq },
];

export const MODEL_IDS = MODELS.map((m) => m.id);

export function getModel(id: string): Model {
  const m = MODELS.find((x) => x.id === id);
  if (!m) throw new Error(`Unknown model: ${id}`);
  return m;
}
