export const choices = {
	provider: ["OpenAI", "Anthropic", "Google", "Mistral", "DeepSeek", "Groq"],
	task: [
		"Chat",
		"Classification / extraction",
		"Summarisation",
		"Code generation",
		"RAG / Q&A",
		"Agentic / multi-step",
	],
	quality: ["Must stay frontier", "Good enough is fine", "Cheapest that works"],
} as const;

export const ranges = {
	requests: [1, Number.MAX_SAFE_INTEGER],
	input: [1, Number.MAX_SAFE_INTEGER],
	output: [0, Number.MAX_SAFE_INTEGER],
	prefix: [0, 100],
	batch: [0, 100],
} as const;

export type Workload = {
	[K in keyof typeof choices]: (typeof choices)[K][number];
} & Record<keyof typeof ranges, number> & { model: string };

export function isWorkload(value: unknown): value is Workload {
	if (!value || typeof value !== "object" || Array.isArray(value)) return false;
	const row = value as Record<string, unknown>;
	return (
		typeof row.model === "string" &&
		row.model.trim().length > 0 &&
		row.model.length <= 100 &&
		Object.entries(choices).every(([key, items]) =>
			items.some((item) => item === row[key]),
		) &&
		Object.entries(ranges).every(([key, [min, max]]) => {
			const n = row[key];
			return (
				typeof n === "number" && Number.isSafeInteger(n) && n >= min && n <= max
			);
		})
	);
}
