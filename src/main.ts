import { report } from "./engine.ts";
import type { Workload } from "./workload.ts";
import { catalog, lookup } from "./catalog.ts";
import "./style.css";
import { choices, ranges, isWorkload } from "./workload.ts";

const labels = {
	provider: "Provider",
	model: "Model",
	period: "DeepSeek pricing window",
	task: "Task",
	quality: "Quality requirement",
	requests: "Requests / month",
	input: "Input tokens / request",
	output: "Output tokens / request",
	prefix: "Repeated input (%)",
	batch: "Can wait 24 hours (%)",
};
const editor = document.querySelector<HTMLElement>("#editor");
if (!editor) throw new Error("Missing editor");
const key = "tokenledger.draft.v1";
const rows = document.createElement("div");
const status = document.createElement("output");
const summary = document.createElement("strong");
const add = document.createElement("button");
add.textContent = "+ Add workload";
const note = document.createElement("p");
note.textContent =
	"Estimates use up to 100,000 input and 8,192 output tokens per request. DeepSeek rates apply to comparisons too. Peak hours are 01–04 and 06–10 UTC on weekdays outside Chinese holidays. Savings assume warm cache hits and may route 30% of requests as easy. Validate quality before switching. Commitment excluded.";
editor.append(rows, add, status, summary, note);

function update(save = true) {
	const drafts = Array.from(rows.querySelectorAll("form"), (form) =>
		Object.fromEntries(new FormData(form)),
	);
	let requests = 0n;
	const complete: Workload[] = [];
	for (const draft of drafts) {
		const line: Record<string, unknown> = { ...draft };
		for (const name of Object.keys(ranges)) {
			if (draft[name] !== "") line[name] = Number(draft[name]);
		}
		if (isWorkload(line) && lookup(line)) {
			complete.push(line);
			requests += BigInt(line.requests);
		}
	}
	const ready = complete.length;
	const usd = new Intl.NumberFormat("en-US", {
		style: "currency",
		currency: "USD",
		maximumFractionDigits: 4,
	});
	const result = report(complete);
	summary.textContent =
		ready === drafts.length
			? `${requests.toLocaleString("en-US")} requests per month · ${usd.format(result.current)} list → ${usd.format(result.optimized)} estimated / month`
			: `${ready} of ${drafts.length} workloads complete`;
	if (!save) return;
	try {
		localStorage.setItem(key, JSON.stringify(drafts));
		status.textContent = "Saved on this device";
	} catch {
		status.textContent = "Storage unavailable. Changes may be lost on reload.";
	}
}

function appendLine(draft: Record<string, unknown> = {}) {
	const form = document.createElement("form");
	form.addEventListener("submit", (event) => event.preventDefault());
	const heading = document.createElement("h2");
	const remove = document.createElement("button");
	remove.type = "button";
	remove.textContent = "Remove";
	remove.onclick = () => {
		form.remove();
		renumber();
		add.focus();
		update();
	};
	form.append(heading, remove);
	for (const name of Object.keys(labels) as (keyof typeof labels)[]) {
		const label = document.createElement("label");
		label.textContent = labels[name];
		let field: HTMLInputElement | HTMLSelectElement;
		if (name === "model") {
			const models = document.createElement("select");
			field = models;
			const provider = form.querySelector("select");
			if (!provider) throw new Error("Provider field missing");
			const refresh = () => {
				models.replaceChildren(new Option("Choose a model", ""));
				for (const item of catalog.filter(
					(m) => m.provider === provider.value,
				)) {
					models.add(
						new Option(
							item.name.startsWith("qwen")
								? `${item.name} (preview)`
								: item.name,
							item.name,
						),
					);
				}
			};
			refresh();
			provider.oninput = refresh;
			if (
				typeof draft.model === "string" &&
				draft.model &&
				!Array.from(models.options).some((o) => o.value === draft.model)
			) {
				models.add(new Option(`Unsupported: ${draft.model}`, draft.model));
				models.setCustomValidity("Select a catalog model");
			}
			models.oninput = () => models.setCustomValidity("");
			provider.onchange = () => models.setCustomValidity("");
		} else if (name in choices) {
			field = document.createElement("select");
			for (const item of choices[name as keyof typeof choices])
				field.add(new Option(item, item));
		} else {
			field = document.createElement("input");
			const [min, max] = ranges[name as keyof typeof ranges];
			field.type = "number";
			field.min = String(min);
			field.max = String(max);
			if (max === 100) field.value = "0";
		}
		field.required = true;
		field.name = name;
		const value = draft[name];
		if (typeof value === "string") field.value = value;
		label.append(field);
		form.append(label);
	}
	form.oninput = () => update();
	rows.append(form);
	return form;
}

function renumber() {
	rows.querySelectorAll("form").forEach((form, i) => {
		const title = `Workload ${i + 1}`;
		form.setAttribute("aria-label", title);
		const heading = form.querySelector("h2");
		if (heading) heading.textContent = title;
		const button = form.querySelector("button");
		if (button) button.disabled = rows.childElementCount === 1;
	});
}
add.onclick = () => {
	appendLine().querySelector("select")?.focus();
	renumber();
	update();
};
try {
	const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
	if (
		!Array.isArray(saved) ||
		!saved.every(
			(item) => item && typeof item === "object" && !Array.isArray(item),
		)
	) {
		throw new Error("Invalid draft");
	}
	for (const draft of saved) appendLine(draft);
	if (saved.length) status.textContent = "Restored from this device";
} catch {
	status.textContent =
		"Couldn’t restore the local draft. Enter your workload below.";
}
if (!rows.childElementCount) appendLine();
renumber();
update(false);
