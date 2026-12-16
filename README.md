# TokenLedger

**Live app** · [https://tokenledger.netlify.app](https://tokenledger.netlify.app/)

TokenLedger helps engineers and founders inventory monthly LLM traffic before comparing costs. Compare monthly text inference costs across 18 models on six providers. Add a line per workload to see list spend and a deterministic estimate accounting for model selection, routing, prefix reuse and batch eligibility.

See [rates and limitations](PRICING_SOURCES.md) and [task suitability](MODEL_TIERS.md). Treat savings as scenarios to validate with production traces. Optionally describe a workload, review inferred values, then calculate. The report compares three candidates per line and shows organic savings separately from the commitment scenario.

## Walkthrough

[Watch the 26-second local demo (MP4)](docs/demo.mp4) · [Setup and submission checklist](SUBMISSION.md)

The walkthrough uses a synthetic workload and changes the deferred share to 25%.

![Sample workload editor](docs/workload.png)
![Monthly and annual estimates](docs/results.png)
![Savings breakdown and candidate models](docs/comparison.png)
![Anonymous snapshot](docs/public.png)

## Quick start

Use Node.js 24 LTS and npm. Run `npm ci`, then `npm run dev` and open http://localhost:3000. This builds once and serves both UI and API. Restart after edits. Manual entry works without a key. To enable AI, set GROQ_API_KEY in the server environment before starting. Never use a VITE_ prefix. PORT defaults to 3000.

Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`. Deploy with `npm ci && npm run build` and `npm start` on one Node host with TLS and a persistent writable .local directory. Never serve the project root. Keep a dedicated key for this deployment. See [budget constraints](ARCHITECTURE.md) and [prompt](PROMPTS.md).

Drafts stay in this browser. Submitting a description sends that text to Groq. Create a public link only when you want to share your models, volumes and savings. Anyone with that URL can view the snapshot. Email, optional company, role and spend band stay in separate private storage. Configure Resend and an HTTPS origin for transactional delivery. Call and alert requests record interest only.

See [deployment instructions](DEPLOYMENT.md) for Docker, persistent storage and email configuration.

## Decisions

- Separate workloads preserve differences between interactive and deferred requests.
- Manual entry works without credentials and remains the fallback for AI failures.
- Provider-specific selectors prevent accidental comparisons against unknown rates.
- Local drafts avoid accounts but do not sync between devices.
- Whole percentages simplify data entry at the expense of sub-percent precision.

See [architecture](ARCHITECTURE.md), [tests](TESTS.md) and [delivery plan](PLAN.md).
