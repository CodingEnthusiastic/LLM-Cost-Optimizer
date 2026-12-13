# TokenLedger

TokenLedger helps engineers and founders inventory monthly LLM traffic before comparing costs. Compare monthly text inference costs across 18 models on six providers. Add a line per workload to see list spend and a deterministic estimate accounting for model selection, routing, prefix reuse and batch eligibility.

See [rates and limitations](PRICING_SOURCES.md) and [task suitability](MODEL_TIERS.md). Treat savings as scenarios to validate with production traces. The interface currently shows monthly totals. Detailed results and AI intake are planned for Day 3.

## Quick start

Use Node.js 24 LTS and npm. Run `npm ci`, then `npm run dev` and open the printed URL. No environment variables are needed. Drafts stay in this browser on this origin, so avoid entering sensitive information on shared machines.

Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`. To deploy this static milestone, use the build command on a static host and publish only `dist/`.

## Decisions

- Separate workloads preserve differences between interactive and deferred requests.
- Manual entry works without credentials and remains the fallback for AI failures.
- Provider-specific selectors prevent accidental comparisons against unknown rates.
- Local drafts avoid accounts but do not sync between devices.
- Whole percentages simplify data entry at the expense of sub-percent precision.

See [architecture](ARCHITECTURE.md), [tests](TESTS.md) and [delivery plan](PLAN.md).
