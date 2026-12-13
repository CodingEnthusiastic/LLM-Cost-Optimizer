import { catalog, lookup, type Model } from "./catalog.ts";
import { eligible, tier } from "./tiers.ts";
import { isWorkload, type Workload } from "./workload.ts";

export type Leg = { model: Model; requests: number };
export type Plan = { kind: "current" | "switch" | "route"; legs: Leg[] };

export function scale(model: Model, line: Workload) {
	return model.provider === "DeepSeek" && line.period === "Off-peak" ? 0.5 : 1;
}

export function listCost({ model, requests }: Leg, line: Workload) {
	return (
		(requests *
			(line.input * model.input + line.output * model.output) *
			scale(model, line)) /
		1e6
	);
}

export function plans(line: Workload) {
	if (!isWorkload(line)) throw new RangeError("Invalid workload");
	const current = lookup(line);
	if (!current) throw new RangeError("Unsupported provider and model");
	const baseline: Plan = {
		kind: "current",
		legs: [{ model: current, requests: line.requests }],
	};
	const switches: Plan[] = [];
	const routes: Plan[] = [];
	const easy = Math.floor(line.requests * 0.3);
	for (const model of catalog) {
		if (model === current) continue;
		if (eligible(model.name, line)) {
			switches.push({
				kind: "switch",
				legs: [{ model, requests: line.requests }],
			});
		}
		if (
			easy &&
			eligible(current.name, line) &&
			eligible(model.name, line, true) &&
			tier(model.name, line.task) < tier(current.name, line.task) &&
			listCost({ model, requests: easy }, line) <
				listCost({ model: current, requests: easy }, line)
		) {
			routes.push({
				kind: "route",
				legs: [
					{ model: current, requests: line.requests - easy },
					{ model, requests: easy },
				],
			});
		}
	}
	return { baseline, switches, routes };
}
