import { intakePanel } from "./intake.ts";
import { renderResults } from "./results.ts";
import "./results.css";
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
rows.className = "workloads";
const status = document.createElement("output");
const summary = document.createElement("strong");
const add = document.createElement("button");
add.textContent = "+ Add workload";
const note = document.createElement("p");
note.textContent =
	"Estimates use up to 100,000 input and 8,192 output tokens per request. DeepSeek rates apply to comparisons too. Peak hours are 01–04 and 06–10 UTC on weekdays outside Chinese holidays. Savings assume warm cache hits and may route 30% of requests as easy. Validate quality before switching. Commitment excluded.";
const calculate = document.createElement("button");
calculate.textContent = "Calculate savings";
const results = document.createElement("section");
results.tabIndex = -1;
results.setAttribute("aria-label", "Cost comparison");
function addDrafts(lines: Record<string, unknown>[]) {
	const first = rows.querySelector("form");
	if (
		first &&
		rows.childElementCount === 1 &&
		!first.querySelector("[data-inferred]") &&
		Array.from(
			first.querySelectorAll<HTMLInputElement | HTMLSelectElement>(
				"input,select",
			),
		).every((field) =>
			field instanceof HTMLSelectElement
				? field.selectedIndex === 0
				: field.value === "" || field.value === "0",
		) &&
		!first.querySelector("input[name=requests]")?.matches(":valid")
	)
		rows.replaceChildren();
	const forms = lines.map((line) => appendLine({ ...line }));
	renumber();
	update();
	forms[0].querySelector("select")?.focus({ preventScroll: true });
	forms[0].scrollIntoView({ block: "start" });
}
const intake = intakePanel((lines) =>
	addDrafts(lines.map((line) => ({ ...line }))),
);
const example = document.querySelector<HTMLButtonElement>("#example");
if (example)
	example.onclick = () =>
		addDrafts([
			{
				provider: "OpenAI",
				model: "gpt-6.3-astra",
				period: "Peak",
				task: "Chat",
				quality: "Good enough is fine",
				requests: 40000,
				input: 3000,
				output: 350,
				prefix: 60,
				batch: 10,
			},
		]);
editor.append(intake, rows, add, status, summary, calculate, results, note);
calculate.onclick = () => {
	for (const form of rows.querySelectorAll("form"))
		if (!form.reportValidity()) return;
	const lines = update(false);
	if (lines.length !== rows.childElementCount) return;
	renderResults(results, lines);
};

function update(save = true) {
	const drafts = Array.from(
		rows.querySelectorAll("form"),
		(form) =>
			({
				...(Object.fromEntries(new FormData(form)) as Record<string, unknown>),
				inferred: Array.from(form.querySelectorAll("[data-inferred]"), (el) =>
					el.getAttribute("data-inferred"),
				),
			}) as Record<string, unknown>,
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
	results.replaceChildren();
	summary.textContent =
		ready === drafts.length
			? `${requests.toLocaleString("en-US")} requests per month`
			: `${ready} of ${drafts.length} workloads complete`;
	if (!save) return complete;
	try {
		localStorage.setItem(key, JSON.stringify(drafts));
		status.textContent = "Saved on this device";
	} catch {
		status.textContent = "Storage unavailable. Changes may be lost on reload.";
	}
	return complete;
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
		if (typeof value === "string" || typeof value === "number")
			field.value = String(value);
		if (Array.isArray(draft.inferred) && draft.inferred.includes(name)) {
			const tag = document.createElement("span");
			tag.textContent = "Inferred";
			tag.dataset.inferred = name;
			label.append(tag);
			field.addEventListener("input", () => tag.remove(), { once: true });
		}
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
		if (button) {
			button.disabled = rows.childElementCount === 1;
			button.setAttribute("aria-label", `Remove workload ${i + 1}`);
		}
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
