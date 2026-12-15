import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import type { IncomingMessage, ServerResponse } from "node:http";
import { lookup } from "../catalog.ts";
import { report } from "../engine.ts";
import { isWorkload, type Workload } from "../workload.ts";
import { limiter } from "./intake.ts";

function publicLine(value: unknown): Workload {
	if (!isWorkload(value) || !lookup(value)) throw Error("Invalid workload");
	const {
		provider,
		model,
		task,
		period,
		quality,
		requests,
		input,
		output,
		prefix,
		batch,
	} = value;
	return {
		provider,
		model,
		task,
		period,
		quality,
		requests,
		input,
		output,
		prefix,
		batch,
	};
}
export function snapshot(value: unknown) {
	if (!Array.isArray(value) || !value.length || value.length > 20)
		throw Error("Expected 1–20 workloads");
	const lines = value.map(publicLine);
	return { created: new Date().toISOString(), lines, estimate: report(lines) };
}
export type Snapshot = ReturnType<typeof snapshot>;
export function reports(path: string) {
	const db = new DatabaseSync(path);
	db.exec(
		"CREATE TABLE IF NOT EXISTS reports(id TEXT PRIMARY KEY, payload TEXT NOT NULL)",
	);
	const insert = db.prepare("INSERT INTO reports VALUES (?,?)");
	const find = db.prepare("SELECT payload FROM reports WHERE id=?");
	const allow = limiter(path);
	function read(id: string): Snapshot | undefined {
		const row = find.get(id);
		return row ? JSON.parse(String(row.payload)) : undefined;
	}
	function save(lines: unknown) {
		const data = snapshot(lines);
		const id = randomUUID();
		insert.run(id, JSON.stringify(data));
		return id;
	}
	async function publish(req: IncomingMessage, res: ServerResponse) {
		const end = (status: number, body: object = {}) => {
			res.writeHead(status, {
				"Content-Type": "application/json",
				"Cache-Control": "no-store",
			});
			res.end(JSON.stringify(body));
		};
		if (
			req.method !== "POST" ||
			req.headers["content-type"] !== "application/json"
		)
			return end(400);
		try {
			const chunks: Buffer[] = [];
			let bytes = 0;
			for await (const part of req) {
				bytes += part.length;
				if (bytes > 32768) return end(413);
				chunks.push(part);
			}
			const body = JSON.parse(Buffer.concat(chunks).toString());
			if (!req.socket.remoteAddress || !allow(req.socket.remoteAddress))
				return end(429);
			end(201, { id: save(body.lines) });
		} catch {
			end(400);
		}
	}
	return { read, save, publish };
}
