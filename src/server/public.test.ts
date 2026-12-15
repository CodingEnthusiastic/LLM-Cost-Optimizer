import test from "node:test";
import assert from "node:assert/strict";
import { snapshot } from "./reports.ts";
import { card, publicPage } from "./public.ts";
const data = snapshot([
	{
		provider: "OpenAI",
		model: "gpt-6.3-astra",
		task: "Chat",
		quality: "Good enough is fine",
		period: "Peak",
		requests: 1000,
		input: 2000,
		output: 500,
		prefix: 0,
		batch: 0,
		email: "secret@example.org",
	},
]);
test("public pages expose workload metrics and absolute social cards only", () => {
	const html = publicPage(data, "https://example.org/r/id");
	for (const term of [
		"gpt-6.3-astra",
		"1,000",
		"og:image",
		"summary_large_image",
		"https://example.org/r/id/card.png",
	])
		assert.ok(html.includes(term));
	assert.ok(!html.includes("secret"));
});
test("card is a 1200 by 630 PNG with dynamic content", async () => {
	const png = await card(data);
	assert.equal(png.toString("ascii", 1, 4), "PNG");
	assert.equal(png.readUInt32BE(16), 1200);
	assert.equal(png.readUInt32BE(20), 630);
	assert.ok(
		!png.equals(
			await card({
				...data,
				estimate: { ...data.estimate, annualSavings: 9999 },
			}),
		),
	);
});
