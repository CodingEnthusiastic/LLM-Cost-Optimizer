import { sharePanel } from "./share.ts";
import { report } from "./engine.ts";
import type { Workload } from "./workload.ts";
import { eligible } from "./tiers.ts";

const usd = new Intl.NumberFormat("en-US", {
	style: "currency",
	currency: "USD",
	maximumFractionDigits: 4,
});
function money(n: number) {
	return n > 0 && n < 0.0001 ? "<$0.0001" : usd.format(n);
}
function element<K extends keyof HTMLElementTagNameMap>(
	name: K,
	text = "",
	className = "",
) {
	const node = document.createElement(name);
	node.textContent = text;
	node.className = className;
	return node;
}
export function offer(savings: number) {
	if (savings > 1000) return "call";
	if (savings < 50) return "alert";
	return "standard";
}

export function renderResults(root: HTMLElement, lines: Workload[]) {
	const data = report(lines);
	root.className = "report";
	root.replaceChildren();
	const banner = element("div", "", "banner");
	banner.append(element("h2", "Your savings estimate"));
	const metrics = element("div", "", "metrics");
	for (const [title, amount] of [
		["Current / month", data.current],
		["Optimized / month", data.optimized],
		["Annual savings", data.annualSavings],
	] as const) {
		const cell = element("div", title);
		cell.append(element("b", money(amount)));
		metrics.append(cell);
	}
	banner.append(
		metrics,
		element(
			"div",
			`${money(data.monthlySavings)} saved per month before commitment`,
		),
	);
	root.append(banner, sharePanel(lines));

	const insight = element("aside");
	const scenario = offer(data.monthlySavings);
	const commitment = `At an assumed 20% off optimized spend, Meterline would cost ${money(data.committedCost)}/month. This extra discount is excluded above.`;
	if (scenario === "call") {
		insight.append(
			element("h3", "Book a call with Meterline"),
			element(
				"p",
				"Review high-volume traffic and confirm quality on real examples before committing capacity.",
			),
		);
	} else if (scenario === "alert") {
		insight.append(
			element(
				"h3",
				data.monthlySavings === 0
					? "Already efficient at these rates"
					: "Less than $50 per month in potential savings",
			),
			element(
				"p",
				"Migration effort could outweigh the benefit. Keep your stack and watch for price drops.",
			),
		);
	}
	insight.append(element("p", commitment));
	if (scenario !== "standard") {
		const button = element(
			"button",
			scenario === "call" ? "Request a call" : "Tell me when prices drop",
		);
		const feedback = element("output");
		const form = element("form", "", "signup");
		const label = element("label", "Email for this request");
		const email = element("input");
		email.type = "email";
		email.required = true;
		email.maxLength = 254;
		email.autocomplete = "email";
		label.append(email);
		form.append(label, button, feedback);
		form.onsubmit = async (event) => {
			event.preventDefault();
			button.disabled = true;
			try {
				const response = await fetch("/api/interest", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ email: email.value.trim(), intent: scenario }),
					signal: AbortSignal.timeout(8000),
				});
				if (response.status !== 204) throw Error();
				form.replaceChildren(feedback);
				feedback.textContent = "Request saved. No email has been sent yet.";
			} catch {
				feedback.textContent = "Couldn’t save your request. Try again later.";
				button.disabled = false;
			}
		};
		insight.append(form);
	}
	root.append(insight);
	const chart = element("article");
	chart.append(element("h3", "Where monthly savings come from"));
	for (const [key, label] of [
		["downgrade", "Model switch"],
		["routing", "Routing"],
		["cache", "Caching"],
		["batch", "Batch"],
	] as const) {
		const amount = data.results.reduce((sum, r) => sum + r.savings[key], 0);
		const row = element("div", "", "bar");
		const bar = element("progress");
		bar.max = data.monthlySavings || 1;
		bar.value = amount;
		bar.setAttribute("aria-label", label);
		row.append(element("span", label), bar, element("b", money(amount)));
		chart.append(row);
	}
	chart.append(
		element(
			"p",
			"Compare switching with a 30% easy-request route first. Apply caching on the chosen models, then count only additional batch savings.",
		),
	);
	root.append(chart);
	data.results.forEach((r, i) => {
		const line = lines[i];
		const card = element("article");
		const destination = r.best.legs
			.map(
				(l) =>
					`${l.model.name} · ${l.requests.toLocaleString("en-US")} requests`,
			)
			.join(" + ");
		card.append(
			element(
				"h3",
				`${i + 1}. ${line.task} · Save ${money(r.monthlySavings)}/mo`,
			),
			element(
				"p",
				`${line.model} (${money(r.current)}) → ${destination} (${money(r.best.cost)})`,
			),
		);
		const reason =
			r.best.kind === "switch"
				? "This model meets the selected task tier at a lower estimated cost."
				: r.best.kind === "route"
					? "Test routine traffic on a smaller model while the original handles the harder requests."
					: !eligible(r.best.legs[0].model.name, line)
						? "No cheaper qualifying plan was found. Check the current model against your quality target."
						: r.monthlySavings > 0
							? "Keep the model and adjust the billing strategy."
							: "No cheaper qualifying plan was found.";
		card.append(element("p", reason));
		const table = element("table");
		table.append(element("caption", "Top eligible single-model options"));
		const header = table.createTHead().insertRow();
		for (const title of ["Model", "Monthly", "Task tier and trade-off"])
			header.append(element("th", title));
		const body = table.createTBody();
		for (const option of r.options) {
			const row = body.insertRow();
			const trade =
				option.tier === 3
					? "Frontier · check latency"
					: option.tier === 2
						? "General · test complex cases"
						: "Basic · review difficult inputs";
			for (const value of [option.model, money(option.cost), trade])
				row.insertCell().textContent = value;
		}
		card.append(table);
		root.append(card);
	});
	root.focus({ preventScroll: true });
	root.scrollIntoView({ block: "start" });
}
