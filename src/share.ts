import type { Workload } from "./workload.ts";
import { bands } from "./bands.ts";

export function sharePanel(lines: Workload[]) {
	const panel = document.createElement("article");
	panel.className = "sharing";
	panel.innerHTML = `<h3>Save or share this estimate</h3>
 <p>Anyone with the link can see your models, workload volumes and savings. Contact details and your original description stay off the public page.</p>
 <button type="button">Create public link</button>
 <output aria-live="polite"></output>
 <div hidden><a target="_blank" rel="noopener noreferrer"></a>
 <button type="button">Copy link</button>
 <details><summary>Save with email</summary>
 <form><label>Email<input name="email" type="email" maxlength="254" autocomplete="email" required></label>
 <label>Company (optional)<input name="company" maxlength="100" autocomplete="organization"></label>
 <label>Role (optional)<input name="role" maxlength="100" autocomplete="organization-title"></label>
 <label>Monthly LLM spend (optional)<select name="band"><option value="">Prefer not to say</option></select></label>
 <p>We’ll store your details privately with this report and email you the link when delivery is configured.</p>
 <button>Save report</button><output aria-live="polite"></output></form></details></div>`;
	const [create, copy, submit] = panel.querySelectorAll("button");
	const [status, feedback] = panel.querySelectorAll("output");
	const form = panel.querySelector("form");
	const link = panel.querySelector("a");
	const controls = panel.querySelector("div");
	if (!form || !link || !controls) throw Error("Missing report controls");
	for (const band of bands)
		form.querySelector("select")?.add(new Option(band, band));
	let id = "";
	create.onclick = async () => {
		create.disabled = true;
		status.textContent = "Creating link…";
		try {
			const response = await post("/api/reports", { lines });
			if (response.status !== 201) throw Error();
			id = (await response.json()).id;
			if (!/^[-a-f0-9]{36}$/.test(id)) throw Error();
			link.href = `/r/${id}`;
			link.textContent = link.href;
			controls.hidden = false;
			create.hidden = true;
			status.textContent = "Public link ready";
			link.focus();
		} catch {
			create.disabled = false;
			status.textContent =
				lines.length > 20
					? "Share up to 20 workloads per report."
					: "Couldn’t create a link. Try again later.";
		}
	};
	copy.onclick = async () => {
		try {
			await navigator.clipboard.writeText(link.href);
			status.textContent = "Link copied.";
		} catch {
			status.textContent = "Select the link and copy it manually.";
		}
	};
	form.onsubmit = async (event) => {
		event.preventDefault();
		submit.disabled = true;
		feedback.textContent = "Saving…";
		try {
			const response = await post("/api/save", {
				id,
				...Object.fromEntries(new FormData(form)),
			});
			if (response.status === 204)
				feedback.textContent = "Report saved. Email accepted for delivery.";
			else if (response.status === 202)
				feedback.textContent =
					"Report saved. Email is disabled here. Copy your link above.";
			else if (response.status === 502)
				feedback.textContent =
					"Report saved, but delivery could not be confirmed. Copy the link above.";
			else throw Error();
			form.replaceChildren(feedback);
		} catch {
			feedback.textContent =
				"Couldn’t save your details. Check your entries or try again later.";
			submit.disabled = false;
		}
	};
	return panel;
}

function post(url: string, body: unknown) {
	return fetch(url, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(body),
		signal: AbortSignal.timeout(12000),
	});
}
