import assert from "node:assert/strict";
import test from "node:test";
import { limiter } from "./intake.ts";

test("five requests per address per fixed minute", () => {
	const allow = limiter(":memory:");
	for (let i = 0; i < 5; i++) assert.ok(allow("a", 0));
	assert.ok(!allow("a", 100));
	assert.ok(allow("b", 100));
	assert.ok(allow("a", 60000));
});

test("one hundred reservations across addresses exhaust a UTC day", () => {
	const allow = limiter(":memory:");
	for (let i = 0; i < 100; i++) assert.ok(allow(String(i), 0));
	assert.ok(!allow("extra", 86399999));
	assert.ok(allow("extra", 86400000));
});
