import test from "node:test";
import assert from "node:assert/strict";
import { reports, snapshot } from "./reports.ts";

const line = {
	provider: "OpenAI",
	model: "gpt-6.3-astra",
	task: "Chat",
	quality: "Must stay frontier",
	period: "Peak",
	requests: 1000,
	input: 2000,
	output: 500,
	prefix: 0,
	batch: 0,
};
test("reports retain distinct IDs and recomputed public data only", () => {
	const store = reports(":memory:");
	const id = store.save([
		{
			...line,
			email: "PRIVATE",
			company: "PRIVATE",
			prompt: "PRIVATE",
			inferred: ["PRIVATE"],
			current: 0,
		},
	]);
	assert.notEqual(id, store.save([line]));
	const data = store.read(id);
	assert.equal(data?.estimate.current, 36);
	assert.deepEqual(data?.lines, [line]);
	assert.ok(!JSON.stringify(data).includes("PRIVATE"));
	assert.equal(store.read("missing"), undefined);
});
test("rejects invalid snapshots", () => {
	for (const value of [
		null,
		[],
		Array(21).fill(line),
		[{ ...line, model: "unknown" }],
		[{ ...line, input: -1 }],
	]) {
		assert.throws(() => snapshot(value));
	}
});
