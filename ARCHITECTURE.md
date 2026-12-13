# TokenLedger architecture

## Day 1

```mermaid
flowchart LR
  Form[Manual editor] <-->|Versioned draft strings| Storage[(Browser localStorage)]
  Form --> Guard[Workload validation]
  Guard --> Total[Monthly request total]
```

The editor in src/main.ts keeps incomplete fields as strings so a blank remains distinct from zero on reload. src/workload.ts owns the domain type, categories, limits and runtime guard. Only complete lines contribute to a displayed total, summed with BigInt. Storage failures leave editing available. The guard checks model text only until a verified catalog exists.

Vanilla TypeScript and Vite keep this form static and avoid a framework runtime. Node can run the domain tests directly. The cost is manual DOM coordination. Extract line rendering and storage adapters before adding the review screen.

## Planned report flow

```mermaid
flowchart TD
  Description --> API[Server intake]
  API --> Budget[(IP limits and daily reservations)]
  Budget --> LLM[Structured extraction]
  LLM --> Schema[Validate lines and inferred fields]
  Schema --> Review[Editable review]
  API -->|Failure or cap reached| Manual
  Manual --> Review
  Review --> Engine[Deterministic calculation]
  Catalog[Versioned prices and task tiers] --> Engine
  Engine --> Results
  Results -->|Explicit share| Publish[Server validates and recomputes]
  Publish --> Public[(Public report snapshot)]
  Public --> Preview[Report URL and dynamic social card]
  Results -->|Opt in| Leads[(Private leads)]
  Leads --> Mail[Email report link]
```

Require explicit review before pricing. Compare candidate routes against a single baseline. Price each route on its destination model and apply only compatible cache and batch rates. Record marginal deltas after each change. Show the assumed 20% commitment separately and reconcile all deltas against the final cost.

Keep secrets server-side. Limit intake to 2,000 characters, enforce a token bound on the full prompt and cap billed output. Before each call atomically reserve worst-case cost in integer microdollars against a shared $5 UTC daily ceiling. Reject missing rates or unavailable counters. Retain reservations on ambiguous failures, disable retries and fall back to manual entry after eight seconds. Apply per-IP throttles and body limits to both intake and leads.

Publish only allowlisted report data under random IDs. Exclude contact details and raw prompts from snapshots, metadata and logs. At 10,000 reports/day, cache immutable reports and cards at the CDN, pool database connections and queue idempotent email jobs. Keep the global budget strongly consistent even across replicas.

## Day 2 • Deterministic pricing

```mermaid
flowchart LR
  Draft --> Validation --> Catalog
  Catalog --> Baseline
  Catalog --> Tiers
  Tiers --> Switches
  Tiers --> Routes
  Baseline --> Pricing
  Switches --> Pricing
  Routes --> Pricing
  Pricing --> Ranking --> Report
```

The editor passes validated lines to report in src/engine.ts. The engine has no browser or network dependencies. src/catalog.ts holds the December 13 rate snapshot. src/tiers.ts defines eligibility. src/plans.ts builds mutually exclusive scenarios.

1. Baseline is uncached synchronous list spend. For each line, multiply monthly requests by the sum of input and output token charges, divided by one million.
2. Compare staying, changing all traffic, or sending 30% to a lower-tier model while retaining the original for the rest. This minority split is a sensitivity assumption for routine requests, pending labeled traffic. Round easy requests down. Do not deploy routing without evaluating the classifier. The existing setup remains a fallback even if the selected quality requirement is stricter than its tier.
3. Price each destination independently. Reuse assumes one common prefix, one cold request and warm subsequent hits within retention. Suppress negative cache savings and prefixes below the configured threshold. Real traffic spread over a month may have many more misses.
4. Compare cache-only against batching the eligible share and caching the remaining synchronous requests. Use the better outcome and assign only the incremental benefit to batch. This conservative policy forgoes stacking even where permitted. Round deferred counts down per leg. The same task mix is assumed across legs.
5. Choose the cheapest evaluated plan with list spend no higher than baseline. Attribute list savings to either switching or routing. Rank three eligible single-model options by effective cost separately. Apply the fictional 20% capacity discount only to the selected residual as an optional scenario. Annual savings assume 12 identical months. Arithmetic uses floating-point USD with rounding only for display.

### Manual reconciliation

1,000 Astra requests with 2,000 input and 500 output tokens cost $36. With a fully shared prefix and 50% deferred, the unchanged-model scenario costs $9 for batch, $0.04 for the first synchronous request and $10.3792 for 499 hits, totaling $19.4192. A separate 1,000-request DeepSeek Flash line with the same lengths at off-peak list rates adds $0.60. Combined baseline is $36.60.

