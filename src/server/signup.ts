import type { IncomingMessage, ServerResponse } from "node:http";
import { DatabaseSync } from "node:sqlite";
import { limiter } from "./intake.ts";

export function signup(path: string) {
	const reserve = limiter(path);
	const db = new DatabaseSync(path);
	db.exec(
		"CREATE TABLE IF NOT EXISTS interests (email TEXT, intent TEXT, created INTEGER, PRIMARY KEY(email,intent))",
	);
	const insert = db.prepare("INSERT OR IGNORE INTO interests VALUES (?,?,?)");
	return async (req: IncomingMessage, res: ServerResponse) => {
		const finish = (status: number) => {
			res.writeHead(status, { "Cache-Control": "no-store" });
			res.end();
		};
		if (
			req.method !== "POST" ||
			req.headers["content-type"] !== "application/json"
		)
			return finish(400);
		try {
			const chunks: Buffer[] = [];
			let bytes = 0;
			for await (const part of req) {
				bytes += part.length;
				if (bytes > 1024) return finish(413);
				chunks.push(part);
			}
			const { email, intent } = JSON.parse(Buffer.concat(chunks).toString());
			if (
				typeof email !== "string" ||
				email.length > 254 ||
				!/^\S+@[^@\s]+\.[^@\s]+$/.test(email) ||
				!["alert", "call"].includes(intent)
			)
				return finish(400);
			if (!req.socket.remoteAddress || !reserve(req.socket.remoteAddress))
				return finish(429);
			insert.run(email.toLowerCase(), intent, Date.now());
			finish(204);
		} catch {
			finish(400);
		}
	};
}
