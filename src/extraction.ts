import { catalog, lookup } from "./catalog.ts";
import { choices, ranges, isWorkload, type Workload } from "./workload.ts";

export const fields = [
	...Object.keys(choices),
	...Object.keys(ranges),
	"model",
];
export type Draft = Workload & { inferred: string[] };
export function parseDrafts(value: unknown): Draft[] {
	if (
		!value ||
		typeof value !== "object" ||
		!("lines" in value) ||
		Object.keys(value).length !== 1
	)
		throw Error("Expected lines");
	const rows = value.lines;
	if (!Array.isArray(rows) || rows.length < 1 || rows.length > 5)
		throw Error("Expected one to five lines");
	for (const row of rows) {
		if (
			!isWorkload(row) ||
			!lookup(row) ||
			!("inferred" in row) ||
			!Array.isArray(row.inferred) ||
			Object.keys(row).length !== fields.length + 1 ||
			!row.inferred.every(
				(name: unknown) => typeof name === "string" && fields.includes(name),
			) ||
			new Set(row.inferred).size !== row.inferred.length
		)
			throw Error("Invalid workload");
	}
	return rows;
}

export const schema = {
	type: "object",
	additionalProperties: false,
	required: ["lines"],
	properties: {
		lines: {
			type: "array",
			items: {
				type: "object",
				additionalProperties: false,
				required: [...fields, "inferred"],
				properties: {
					...Object.fromEntries(
						Object.entries(choices).map(([key, values]) => [
							key,
							{ type: "string", enum: values },
						]),
					),
					...Object.fromEntries(
						Object.keys(ranges).map((key) => [key, { type: "integer" }]),
					),
					model: { type: "string", enum: catalog.map((m) => m.name) },
					inferred: { type: "array", items: { type: "string", enum: fields } },
				},
			},
		},
	},
};
