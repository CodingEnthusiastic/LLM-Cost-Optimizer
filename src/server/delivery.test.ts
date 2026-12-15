import test from "node:test";
import assert from "node:assert/strict";
import { resend } from "./delivery.ts";
test("Resend receives only a public link and stable idempotency key", async () => {
	const keys: string[] = [];
	const mail = resend("dummy", "sender@example.org", async (url, options) => {
		assert.equal(url, "https://api.resend.com/emails");
		const body = JSON.parse(String(options?.body));
		assert.deepEqual(body.to, ["test@example.org"]);
		assert.ok(body.text.includes("https://example.org/r/id"));
		keys.push(new Headers(options?.headers).get("Idempotency-Key") ?? "");
		return new Response("{}");
	});
	for (let i = 0; i < 2; i++)
		await mail("test@example.org", "https://example.org/r/id");
	assert.equal(keys[0].length, 64);
	assert.equal(keys[0], keys[1]);
});
test("provider failures never count as delivery", async () => {
	const mail = resend(
		"dummy",
		"sender@example.org",
		async () => new Response("", { status: 403 }),
	);
	await assert.rejects(mail("test@example.org", "https://example.org/r/id"));
});
