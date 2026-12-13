import test from "node:test";
import assert from "node:assert/strict";
import { isWorkload, type Workload } from "./workload.ts";

const line: Workload = {
	provider: "Groq",
	period: "Peak",
	model: "example",
	task: "Chat",
	quality: "Good enough is fine",
	requests: 10,
	input: 200,
	output: 0,
	prefix: 100,
	batch: 0,
};

test("accepts inclusive percentage bounds and zero output", () => {
	assert.ok(isWorkload(line));
});
test("rejects missing or malformed lines", () => {
	for (const value of [null, [], {}, { ...line, model: " " }])
		assert.ok(!isWorkload(value));
});
test("rejects unknown categories", () => {
	for (const key of ["task", "quality", "provider"])
		assert.ok(!isWorkload({ ...line, [key]: "?" }));
});
test("rejects impossible volumes and unsafe numbers", () => {
	for (const requests of [0, -1, 0.2, "10", NaN, Infinity, 2 ** 53]) {
		assert.ok(!isWorkload({ ...line, requests }));
	}
});
test("checks each percentage independently", () => {
	assert.ok(!isWorkload({ ...line, prefix: -1 }));
	assert.ok(!isWorkload({ ...line, batch: 101 }));
	assert.ok(isWorkload({ ...line, batch: 100 }));
});
