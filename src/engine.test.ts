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
