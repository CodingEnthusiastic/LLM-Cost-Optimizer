import test from "node:test";
import assert from "node:assert/strict";
import { createServer, type RequestListener } from "node:http";
import { once } from "node:events";
import { intake } from "./intake.ts";
import { signup } from "./signup.ts";
import { offer } from "../results.ts";

async function post(handler: RequestListener, data: unknown) {
	const server = createServer(handler).listen(0, "127.0.0.1");
	await once(server, "listening");
	try {
		const address = server.address();
		if (!address || typeof address === "string") throw Error();
		const response = await fetch(`http://127.0.0.1:${address.port}/`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(data),
		});
		await response.text();
		return response.status;
	} finally {
		server.close();
	}
}
test("disabled, malformed, capped and unavailable intake never call the provider", async () => {
	let calls = 0;
	const extract = async () => {
		calls++;
		return {};
	};
	const data = { description: "support bot" };
	assert.equal(
		await post(
			intake(undefined, () => true),
			data,
		),
		503,
	);
	assert.equal(
		await post(
			intake(extract, () => true),
			{ description: "x".repeat(2001) },
		),
		400,
	);
	assert.equal(
		await post(
			intake(extract, () => true),
			{ description: "x".repeat(15000) },
		),
		413,
	);
	assert.equal(
		await post(
			intake(extract, () => false),
			data,
		),
		429,
	);
	assert.equal(
		await post(
			intake(extract, () => {
				throw Error();
			}),
			data,
		),
		503,
	);
	assert.equal(calls, 0);
});
test("provider errors retain the reservation", async () => {
	let count = 0;
	const handler = intake(
		async () => {
			throw Error();
		},
		() => ++count === 1,
	);
	const data = { description: "support bot" };
	assert.equal(await post(handler, data), 502);
	assert.equal(await post(handler, data), 429);
});
test("offers respect strict savings boundaries", () => {
	assert.deepEqual([0, 49, 50, 1000, 1001].map(offer), [
		"alert",
		"alert",
		"standard",
		"standard",
		"call",
	]);
});
test("signup validates addresses and accepts idempotent requests", async () => {
	const handler = signup(":memory:");
	const data = { email: "sample@example.org", intent: "alert" };
	assert.equal(await post(handler, { ...data, email: "wrong" }), 400);
	assert.equal(await post(handler, data), 204);
	assert.equal(await post(handler, data), 204);
});
import { delivery } from "./delivery.ts";
test("report delivery requires a real report and separates disabled and accepted mail", async () => {
	const id = "11111111-2222-4333-8444-555555555555";
	const data = {
		email: "user@example.org",
		company: "Test Co",
		role: "Engineer",
		band: "Under $50",
		id,
	};
	const exists = (value: string) => value === id;
	const disabled = delivery(":memory:", "https://example.org", exists);
	assert.equal(await post(disabled, { ...data, id: "0".repeat(36) }), 400);
	assert.equal(await post(disabled, { ...data, role: "x".repeat(101) }), 400);
	assert.equal(await post(disabled, { ...data, band: "bad" }), 400);
	assert.equal(await post(disabled, data), 202);
	const accepted = delivery(
		":memory:",
		"https://example.org",
		exists,
		async (email, url) => {
			assert.equal(email, data.email);
			assert.equal(url, `https://example.org/r/${id}`);
		},
	);
	assert.equal(await post(accepted, data), 204);
	const failed = delivery(
		":memory:",
		"https://example.org",
		exists,
		async () => {
			throw Error();
		},
	);
	assert.equal(await post(failed, data), 502);
});
