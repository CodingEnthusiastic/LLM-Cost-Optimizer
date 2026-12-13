import test from "node:test";
import assert from "node:assert/strict";
import { plans, listCost } from "./plans.ts";
import { eligible } from "./tiers.ts";
import type { Workload } from "./workload.ts";

const line: Workload = {
	provider: "OpenAI",
	model: "gpt-6.3-astra",
	period: "Peak",
	task: "Chat",
	quality: "Good enough is fine",
	requests: 1000,
	input: 2000,
	output: 500,
	prefix: 0,
	batch: 0,
};

test("prices input and output per million", () => {
	assert.equal(listCost(plans(line).baseline.legs[0], line), 36);
});
test("rejects mismatched providers", () => {
	assert.throws(() => plans({ ...line, provider: "Google" }), RangeError);
});
test("applies task-specific thresholds and protects frontier", () => {
	assert.ok(!eligible("gpt-6-luna", line));
	assert.ok(
		eligible("gpt-6-luna", { ...line, task: "Classification / extraction" }),
	);
	assert.equal(
		plans({ ...line, quality: "Must stay frontier" }).routes.length,
		0,
	);
});
test("routing conserves integer request volume", () => {
	const { routes } = plans({ ...line, requests: 101 });
	assert.ok(routes.length > 0);
	for (const route of routes)
		assert.deepEqual(
			route.legs.map((l) => l.requests),
			[71, 30],
		);
});
test("DeepSeek rates follow the selected traffic period", () => {
	const peak = {
		...line,
		provider: "DeepSeek",
		model: "deepseek-flash",
	} as const;
	const leg = plans(peak).baseline.legs[0];
	assert.equal(listCost(leg, peak), 1.2);
	assert.equal(listCost(leg, { ...peak, period: "Off-peak" }), 0.6);
});
import { estimate, priceLeg, report } from "./engine.ts";
import { catalog } from "./catalog.ts";

function close(actual: number, expected: number) {
	assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);
}

test("accounts for a cold write and rejects short or single-use prefixes", () => {
	const leg = plans(line).baseline.legs[0];
	close(
		priceLeg(leg, { ...line, prefix: 100 }).cache,
		((999 * 7.6 - 2) * 2000) / 1e6,
	);
	assert.equal(priceLeg(leg, { ...line, prefix: 50 }).cache, 0);
	assert.equal(
		priceLeg({ ...leg, requests: 1 }, { ...line, prefix: 100 }).cache,
		0,
	);
});

test("Groq batch and cache never claim the same tokens", () => {
	const groq = {
		...line,
		provider: "Groq",
		model: "openai/gpt-oss-120b",
		prefix: 100,
		batch: 100,
	} as const;
	const priced = priceLeg(plans(groq).baseline.legs[0], groq);
	close(priced.cost, priced.list / 2);
	close(priced.cache + priced.batch, priced.list / 2);
});

test("partial batch prices synchronous hits and deferred requests separately", () => {
	const leg = plans(line).baseline.legs[0];
	const priced = priceLeg(leg, { ...line, prefix: 100, batch: 50 });
	// 500 deferred at half of $36/1000, one cold and 499 warm.
	close(priced.cost, 9 + 0.04 + 499 * 0.0208);
});

test("levers reconcile on every model and commitment stays separate", () => {
	for (const model of catalog) {
		const r = estimate({
			...line,
			model: model.name,
			provider: model.provider,
			prefix: 100,
			batch: 40,
		});
		close(
			Object.values(r.savings).reduce((a, b) => a + b, 0),
			r.monthlySavings,
		);
		close(r.committedCost + r.commitmentSavings, r.best.cost);
		assert.ok(r.best.cost >= 0 && r.best.cost <= r.current);
		assert.ok(!r.savings.downgrade || !r.savings.routing);
		assert.equal(r.options.length, 3);
		assert.ok(r.options.every((o, i) => !i || o.cost >= r.options[i - 1].cost));
	}
});

test("efficient setups have zero organic savings", () => {
	const r = estimate({
		...line,
		provider: "Mistral",
		model: "ministral-3b-2512",
		quality: "Cheapest that works",
	});
	assert.equal(r.monthlySavings, 0);
});

test("multi-line totals annualize only the selected plans", () => {
	const r = report([
		line,
		{
			...line,
			provider: "DeepSeek",
			model: "deepseek-flash",
			period: "Off-peak",
		},
	]);
	close(r.current, 36.6);
	close(r.annualSavings, (36.6 - r.optimized) * 12);
	close(r.committedCost, r.optimized * 0.8);
});

test("switches price the destination prefix instead of the old model", () => {
	const r = estimate({ ...line, quality: "Cheapest that works", prefix: 100 });
	assert.equal(r.best.kind, "switch");
	assert.equal(r.best.legs[0].model.name, "ministral-3b-2512");
	close(r.best.cost, 0.25);
	assert.equal(r.savings.cache, 0);
});
