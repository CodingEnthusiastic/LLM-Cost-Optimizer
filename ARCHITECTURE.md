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
