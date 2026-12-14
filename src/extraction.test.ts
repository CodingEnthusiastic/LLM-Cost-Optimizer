import test from "node:test";
import assert from "node:assert/strict";
import { parseDrafts } from "./extraction.ts";
const line = {
	provider: "OpenAI",
	model: "gpt-6-luna",
	quality: "Must stay frontier",
	task: "Chat",
	requests: 10,
	input: 50,
	output: 40,
	prefix: 0,
	batch: 0,
	period: "Peak",
	inferred: ["period"],
};
test("accepts structured drafts and preserves inferred fields", () =>
	assert.deepEqual(parseDrafts({ lines: [line] }), [line]));
test("rejects fabricated models, mismatched providers and unsafe numbers", () => {
	for (const bad of [
		{ model: "made up" },
		{ provider: "Google" },
		{ batch: 101 },
		{ requests: "10" },
		{ output: -1 },
	]) {
		assert.throws(() => parseDrafts({ lines: [{ ...line, ...bad }] }));
	}
});
test("rejects extra fields, unknown inference flags and invalid line counts", () => {
	for (const bad of [
		null,
		[],
		Array(6).fill(line),
		[{ ...line, inferred: ["price"] }],
		[{ ...line, price: 2 }],
		[{ ...line, inferred: null }],
	]) {
		assert.throws(() => parseDrafts({ lines: bad }));
	}
});
