# TokenLedger

TokenLedger helps engineers and founders inventory monthly LLM traffic before comparing costs. The first milestone supports manual entry across six providers, multiple editable lines, a monthly request total and local draft recovery. Enter model IDs manually for now. No prices, savings or provider compatibility are implied.

## Quick start

Use Node.js 24 LTS and npm. Run `npm ci`, then `npm run dev` and open the printed URL. No environment variables are needed. Drafts stay in this browser on this origin, so avoid entering sensitive information on shared machines.

Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`. To deploy this static milestone, use the build command on a static host and publish only `dist/`.

## Decisions

- Separate workloads preserve differences between interactive and deferred requests.
- Manual entry works without credentials and remains the fallback for AI failures.
- Free-text model IDs allow early testing while the catalog is being researched.
- Local drafts avoid accounts but do not sync between devices.
- Whole percentages simplify data entry at the expense of sub-percent precision.

See [architecture](ARCHITECTURE.md), [tests](TESTS.md) and [delivery plan](PLAN.md).
