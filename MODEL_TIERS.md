# MODEL_TIERS.md

## Method
Each model gets a **base tier from its size class** within its provider (flagship = 1, mid = 2, small = 3), then a **task adjustment** (`lib/tiers.ts`). A quality requirement sets the worst tier allowed:

| Requirement | Allowed tiers |
|---|---|
| Must stay frontier | 1 |
| Good enough is fine | 1–2 |
| Cheapest that works | 1–3 |

## Tier by task type
| Task | Flagship | Mid | Small | Placement basis |
|---|---|---|---|---|
| chat | 1 | 2 | 3 | Size-class default; general chat preference rankings [LMArena](https://lmarena.ai/leaderboard) |
| classification / extraction | 1 | **1** | **2** | Narrow tasks where mid/small models approach flagship accuracy; see per-task scores on [Artificial Analysis](https://artificialanalysis.ai/leaderboards/models) |
| summarisation | 1 | 2 | 3 | Size-class default; [Artificial Analysis](https://artificialanalysis.ai/leaderboards/models) quality index |
| code generation | 1 | 2 | 3 | Coding benchmarks: [SWE-bench](https://www.swebench.com/), [LMArena WebDev](https://lmarena.ai/leaderboard) |
| RAG / Q&A | 1 | 2 | 3 | Long-context and instruction-following scores on [Artificial Analysis](https://artificialanalysis.ai/leaderboards/models) |
| agentic / multi-step | 1 | 2 | **4 (excluded)** | Tool-use benchmarks e.g. [τ-bench](https://github.com/sierra-research/tau-bench), [Berkeley Function Calling](https://gorilla.cs.berkeley.edu/leaderboard.html) |

## Where I used judgment (be upfront about this)
- Tiers follow provider size class, not a per-model benchmark rank. This is deliberate for MVP (benchmarks shift weekly), but a reviewer should know it is a simplification.
- The classification bump (+1 tier for mid/small) is a judgment call based on how narrow those tasks are; it is the main driver of "route tagging to a small model" advice.
- Agentic exclusion of small models is judgment based on published tool-use results; mid models still qualify for "good enough".
- Open-weight and DeepSeek models are placed by size class too; DeepSeek has no small model, so it only appears in tiers 1–2.
- **To do before submitting:** open each linked leaderboard, confirm every placement is still defensible, and add the specific model-level evidence (a URL or screenshot note) next to any placement you can back with a number.
