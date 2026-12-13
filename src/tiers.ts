import type { ModelName } from "./catalog.ts";
import { choices, type Workload } from "./workload.ts";

// Tuple order follows choices.task. Zero excludes a task entirely.
type Tier = 0 | 1 | 2 | 3;
const tiers: Record<ModelName, readonly [Tier, Tier, Tier, Tier, Tier, Tier]> =
	{
		"gpt-6.3-astra": [3, 3, 3, 3, 3, 3],
		"gpt-6.2-sol": [2, 3, 2, 3, 2, 2],
		"gpt-6-luna": [1, 2, 1, 1, 1, 1],
		"Claude Fable 5.2": [3, 3, 3, 3, 3, 3],
		"Claude Opus 5.5": [3, 3, 3, 3, 3, 3],
		"Claude Sonnet 5.5": [2, 3, 2, 2, 2, 2],
		"Claude Haiku 5.5": [1, 2, 1, 1, 0, 1],
		"gemini-4-carbon": [3, 3, 3, 3, 3, 3],
		"gemini-4-neon": [3, 3, 3, 3, 3, 2],
		"gemini-4-hydrogen": [2, 2, 2, 2, 2, 2],
		"mistral-large-4-0": [2, 3, 2, 3, 2, 3],
		"mistral-small-2603": [2, 2, 2, 2, 1, 2],
		"ministral-3b-2512": [1, 2, 1, 0, 0, 0],
		"deepseek-v4-pro": [2, 3, 2, 3, 2, 2],
		"deepseek-flash": [2, 2, 2, 1, 1, 2],
		"openai/gpt-oss-120b": [2, 3, 2, 3, 2, 2],
		"qwen/qwen3.8-27b": [2, 2, 2, 2, 2, 2],
		"openai/gpt-oss-20b": [1, 2, 1, 1, 1, 1],
	};
export function tier(name: ModelName, task: Workload["task"]) {
	return tiers[name][choices.task.indexOf(task)];
}
export function eligible(name: ModelName, line: Workload, easy = false) {
	const minimum = 3 - choices.quality.indexOf(line.quality);
	const required = easy && minimum === 2 ? 1 : minimum;
	return !name.startsWith("qwen") && tier(name, line.task) >= required;
}
