import { parseDrafts, type Draft } from "./extraction.ts";

export function intakePanel(apply: (lines: Draft[]) => void) {
	const panel = document.createElement("section");
	panel.className = "intake";
	const label = document.createElement("label");
	label.textContent = "Describe your workload";
	const input = document.createElement("textarea");
	input.maxLength = 2000;
	input.rows = 3;
	input.placeholder =
		"We run 40k support chats per month with a long shared prompt and classify 200k tickets overnight…";
	label.append(input);
	const info = document.createElement("p");
	info.textContent =
		"Optional · Up to five workloads. Only this description goes to Groq. Leave out secrets and personal data.";
	const button = document.createElement("button");
	button.textContent = "Draft with AI";
	const status = document.createElement("output");
	panel.append(label, info, button, status);
	button.onclick = async () => {
		const description = input.value.trim();
		if (!description) {
			status.textContent = "Add a description first.";
			input.focus();
			return;
		}
		button.disabled = true;
		status.textContent = "Extracting workloads…";
		const signal = AbortSignal.timeout(10000);
		try {
			const response = await fetch("/api/intake", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ description }),
				signal,
			});
			if (!response.ok) {
				status.textContent = `${response.status === 429 ? "Request limit reached." : response.status === 504 ? "AI timed out." : "AI intake unavailable."} Use the manual form below.`;
				return;
			}
			const drafts = parseDrafts(await response.json());
			apply(drafts);
			input.value = "";
			status.textContent =
				"Review all fields, especially inferred values, before calculating.";
		} catch {
			status.textContent = signal.aborted
				? "AI timed out. Enter workloads manually below."
				: "Couldn’t read a valid workload. Use the manual form below.";
		} finally {
			button.disabled = false;
		}
	};
	return panel;
}
