import { plans, listCost, scale, type Leg, type Plan } from "./plans.ts";
import { eligible, tier } from "./tiers.ts";
import type { Workload } from "./workload.ts";

const minPrefix = {
	OpenAI: 1024,
	Anthropic: 512,
	Google: 4096,
	Mistral: 1024,
	Groq: 1024,
	DeepSeek: 1024,
};

function cacheSavings({ model, requests }: Leg, line: Workload) {
	const prefix = Math.floor((line.input * line.prefix) / 100);
	if (model.read === null || requests < 2 || prefix < minPrefix[model.provider])
		return 0;
	const net =
		(requests - 1) * (model.input - model.read) - (model.write - model.input);
	return (Math.max(0, net) * prefix * scale(model, line)) / 1e6;
}

// Compare cache-only with disjoint synchronous and deferred pools.
// Attribute only incremental gains to batching.
export function priceLeg(leg: Leg, line: Workload) {
	const list = listCost(leg, line);
	const cache = cacheSavings(leg, line);
	const deferred = leg.model.batch
		? Math.floor((leg.requests * line.batch) / 100)
		: 0;
	const remaining = cacheSavings(
		{ ...leg, requests: leg.requests - deferred },
		line,
	);
	const batch = Math.max(
		0,
		remaining + listCost({ ...leg, requests: deferred }, line) * 0.5 - cache,
	);
	return { list, cache, batch, cost: list - cache - batch };
}

function pricePlan(plan: Plan, line: Workload) {
	const parts = plan.legs.map((leg) => priceLeg(leg, line));
	const sum = (key: keyof (typeof parts)[number]) =>
		parts.reduce((total, p) => total + p[key], 0);
	return {
		...plan,
		list: sum("list"),
		cache: sum("cache"),
		batch: sum("batch"),
		cost: sum("cost"),
	};
}

export function estimate(line: Workload) {
	const { baseline, switches, routes } = plans(line);
	const current = pricePlan(baseline, line);
	const alternatives = switches.map((p) => pricePlan(p, line));
	const routed = routes.map((p) => pricePlan(p, line));
	const byCost = (a: typeof current, b: typeof current) => a.cost - b.cost;
	const best = [current, ...alternatives, ...routed]
		.filter((p) => p.list <= current.list)
		.sort(byCost)[0];
	const change = current.list - best.list;
	const savings = {
		downgrade: best.kind === "switch" ? change : 0,
		routing: best.kind === "route" ? change : 0,
		cache: best.cache,
		batch: best.batch,
	};
	const options = [current, ...alternatives]
		.filter((p) => eligible(p.legs[0].model.name, line))
		.sort(byCost)
		.slice(0, 3)
		.map((p) => ({
			model: p.legs[0].model.name,
			cost: p.cost,
			tier: tier(p.legs[0].model.name, line.task),
		}));
	return {
		current: current.list,
		best,
		savings,
		options,
		routingScenario: routed.sort(byCost)[0] ?? null,
		monthlySavings: current.list - best.cost,
		annualSavings: (current.list - best.cost) * 12,
		commitmentSavings: best.cost * 0.2,
		committedCost: best.cost * 0.8,
	};
}

export function report(lines: Workload[]) {
	const results = lines.map(estimate);
	const current = results.reduce((n, r) => n + r.current, 0);
	const optimized = results.reduce((n, r) => n + r.best.cost, 0);
	return {
		results,
		current,
		optimized,
		monthlySavings: current - optimized,
		annualSavings: 12 * (current - optimized),
		committedCost: optimized * 0.8,
	};
}
