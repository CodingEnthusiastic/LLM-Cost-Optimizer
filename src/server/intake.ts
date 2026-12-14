import { createHash } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import { DatabaseSync } from "node:sqlite";

export function limiter(path: string) {
	const db = new DatabaseSync(path);
	db.exec(
		"PRAGMA busy_timeout=2000; CREATE TABLE IF NOT EXISTS counters (key TEXT PRIMARY KEY, used INTEGER NOT NULL, expires INTEGER NOT NULL)",
	);
	const increment = db.prepare(
		"INSERT INTO counters VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET used=used+1 WHERE used < ? RETURNING used",
	);
	const prune = db.prepare("DELETE FROM counters WHERE expires <= ?");
	return (ip: string, now = Date.now()) => {
		const minute = Math.floor(now / 60000);
		const day = Math.floor(now / 86400000);
		const hash = createHash("sha256").update(ip).digest("hex");
		db.exec("BEGIN IMMEDIATE");
		try {
			prune.run(now);
			const allowed =
				!!increment.get(`ip:${minute}:${hash}`, (minute + 1) * 60000, 5) &&
				!!increment.get(`day:${day}`, (day + 1) * 86400000, 100);
			db.exec("COMMIT");
			return allowed;
		} catch (error) {
			db.exec("ROLLBACK");
			throw error;
		}
	};
}

export type Extractor = (
	description: string,
	signal: AbortSignal,
) => Promise<unknown>;

export function intake(
	extract: Extractor | undefined,
	reserve: (ip: string) => boolean,
) {
	return async (req: IncomingMessage, res: ServerResponse) => {
		const send = (status: number, data: unknown) => {
			res.writeHead(status, {
				"Content-Type": "application/json",
				"Cache-Control": "no-store",
			});
			res.end(JSON.stringify(data));
		};
		if (req.method !== "POST") return send(405, { error: "Use POST." });
		if (req.headers["content-type"]?.split(";")[0] !== "application/json")
			return send(415, { error: "Expected JSON." });
		if (!extract) return send(503, { error: "AI intake is disabled." });
		const invalid = { error: "Enter a description of 1–2,000 characters." };
		let description: string;
		try {
			const chunks: Buffer[] = [];
			let size = 0;
			for await (const part of req) {
				size += part.length;
				if (size > 12288) return send(413, invalid);
				chunks.push(part);
			}
			const body = JSON.parse(Buffer.concat(chunks).toString());
			description = body.description.trim();
			if (!description || description.length > 2000) return send(400, invalid);
		} catch {
			return send(400, invalid);
		}
		try {
			const ip = req.socket.remoteAddress;
			if (!ip || !reserve(ip))
				return send(429, {
					error: "AI request limit reached. Try again later.",
				});
		} catch {
			return send(503, { error: "AI budget check unavailable." });
		}
		const signal = AbortSignal.timeout(8000);
		try {
			const result = await extract(description, signal);
			send(200, result);
		} catch {
			send(signal.aborted ? 504 : 502, {
				error: signal.aborted
					? "AI intake timed out."
					: "AI could not produce a valid workload.",
			});
		}
	};
}
