import { createHash } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import { DatabaseSync } from "node:sqlite";
import { limiter } from "./intake.ts";

type Mailer = (email: string, url: string) => Promise<void>;
export function resend(key: string, from: string, send = fetch): Mailer {
	return async (email, url) => {
		const id = createHash("sha256")
			.update(JSON.stringify([email, url]))
			.digest("hex");
		const response = await send("https://api.resend.com/emails", {
			method: "POST",
			redirect: "error",
			signal: AbortSignal.timeout(8000),
			headers: {
				Authorization: `Bearer ${key}`,
				"Content-Type": "application/json",
				"Idempotency-Key": id,
			},
			body: JSON.stringify({
				from,
				to: [email],
				subject: "Your TokenLedger cost report",
				text: `View your saved estimate: ${url}\n\nAnyone with the link can see your models, usage and savings. Your contact details are private.`,
			}),
		});
		if (!response.ok) throw Error("Delivery refused");
	};
}

import { bands } from "../bands.ts";
function clean(value: unknown) {
	if (value === undefined) return "";
	if (typeof value !== "string" || value.length > 100 || /[\r\n]/.test(value))
		throw Error();
	return value.trim();
}
export function delivery(
	path: string,
	origin: string,
	exists: (id: string) => boolean,
	mail?: Mailer,
) {
	const allow = limiter(path);
	const db = new DatabaseSync(path);
	db.exec(
		"CREATE TABLE IF NOT EXISTS leads (email TEXT, report TEXT, company TEXT, role TEXT, band TEXT, created INTEGER, accepted INTEGER DEFAULT 0, PRIMARY KEY(email,report))",
	);
	const insert = db.prepare(
		"INSERT OR IGNORE INTO leads(email,report,company,role,band,created) VALUES (?,?,?,?,?,?)",
	);
	const accepted = db.prepare(
		"UPDATE leads SET accepted=1 WHERE email=? AND report=?",
	);
	return async (req: IncomingMessage, res: ServerResponse) => {
		const end = (status: number) => {
			res.writeHead(status, { "Cache-Control": "no-store" });
			res.end();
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
				if (bytes > 2048) return end(413);
				chunks.push(part);
			}
			const body = JSON.parse(Buffer.concat(chunks).toString());
			const { id, email } = body;
			const band = clean(body.band);
			if (
				typeof email !== "string" ||
				email.length > 254 ||
				!/^[^@\s,<>]+@[^@\s,<>]+\.[^@\s,<>]+$/.test(email) ||
				typeof id !== "string" ||
				!/^[-a-f0-9]{36}$/.test(id) ||
				!exists(id) ||
				(band && !bands.includes(band))
			)
				return end(400);
			if (!req.socket.remoteAddress || !allow(req.socket.remoteAddress))
				return end(429);
			const address = email.toLowerCase();
			insert.run(
				address,
				id,
				clean(body.company),
				clean(body.role),
				band,
				Date.now(),
			);
			if (!mail) return end(202);
			try {
				await mail(address, `${origin}/r/${id}`);
				accepted.run(address, id);
				end(204);
			} catch {
				end(502);
			}
		} catch {
			end(400);
		}
	};
}
