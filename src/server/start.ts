import { delivery, resend } from "./delivery.ts";
import { reports } from "./reports.ts";
import { publicPage, card } from "./public.ts";
import { signup } from "./signup.ts";
import { createServer } from "node:http";
import { mkdirSync, readFileSync, readdirSync } from "node:fs";
import { intake, limiter } from "./intake.ts";
import { groq } from "./groq.ts";

const assets = new Map<string, Buffer>([
	["/", readFileSync("dist/index.html")],
]);
for (const file of readdirSync("dist/assets")) {
	if (/\.(js|css)$/.test(file))
		assets.set(`/assets/${file}`, readFileSync(`dist/assets/${file}`));
}
let interest: ReturnType<typeof signup> | undefined;
try {
	mkdirSync(".local", { recursive: true });
	interest = signup(".local/interests.sqlite");
} catch {
	console.error("Signup unavailable");
}
const port = Number(process.env.PORT ?? 3000);
// Keep share cards and emailed links on the frontend for this Render service.
const publicUrl =
	process.env.PUBLIC_URL ||
	(process.env.RENDER_EXTERNAL_HOSTNAME === "llm-cost-optimizer.onrender.com"
		? "https://tokenledger.netlify.app"
		: undefined);
const origin = new URL(publicUrl ?? `http://localhost:${port}`).origin;
if (!/^https?:\/\//.test(origin)) throw Error("Provide an HTTP(S) PUBLIC_URL");
let store: ReturnType<typeof reports> | undefined;
try {
	store = reports(".local/reports.sqlite");
} catch {
	console.error("Report storage unavailable");
}
let saveReport: ReturnType<typeof delivery> | undefined;
try {
	const { RESEND_API_KEY, MAIL_FROM } = process.env;
	const mail =
		RESEND_API_KEY && MAIL_FROM && publicUrl && origin.startsWith("https://")
			? resend(RESEND_API_KEY, MAIL_FROM)
			: undefined;
	saveReport = delivery(
		".local/leads.sqlite",
		origin,
		(id) => Boolean(store?.read(id)),
		mail,
	);
} catch {
	console.error("Lead storage unavailable");
}
const key = process.env.GROQ_API_KEY;
let handler = intake(undefined, () => false);
if (key) {
	try {
		mkdirSync(".local", { recursive: true });
		handler = intake(groq(key), limiter(".local/limits.sqlite"));
	} catch {
		console.error("Intake disabled because the budget store is unavailable.");
	}
}
createServer({ requestTimeout: 15000 }, (req, res) => {
	const path = req.url?.split("?")[0] ?? "";
	if (path === "/api/save") {
		if (saveReport) return void saveReport(req, res);
		res.writeHead(503);
		res.end();
		return;
	}
	if (path === "/api/reports") {
		if (store) return void store.publish(req, res);
		res.writeHead(503);
		res.end();
		return;
	}
	const match = /^\/r\/([a-f0-9-]{36})(\/card\.png)?$/.exec(path);
	if (match) {
		const data = store?.read(match[1]);
		if (!data) {
			res.writeHead(404);
			res.end();
			return;
		}
		res.setHeader("Cache-Control", "public, max-age=86400");
		if (match[2]) {
			void card(data)
				.then((png) => {
					res.writeHead(200, { "Content-Type": "image/png" });
					res.end(png);
				})
				.catch(() => {
					res.writeHead(500);
					res.end();
				});
		} else {
			res.writeHead(200, {
				"Content-Type": "text/html; charset=utf-8",
				"Content-Security-Policy":
					"default-src 'none'; style-src 'unsafe-inline'",
			});
			res.end(publicPage(data, `${origin}/r/${match[1]}`));
		}
		return;
	}
	if (path === "/api/interest") {
		if (interest) return void interest(req, res);
		res.writeHead(503);
		res.end();
		return;
	}
	if (path === "/api/intake") return void handler(req, res);
	const file = assets.get(path);
	if (!file) {
		res.writeHead(404);
		res.end();
		return;
	}
	res.setHeader(
		"Content-Type",
		path.endsWith(".js")
			? "text/javascript"
			: path.endsWith(".css")
				? "text/css"
				: "text/html; charset=utf-8",
	);
	res.end(file);
}).listen(Number(process.env.PORT ?? 3000), () =>
	console.log("TokenLedger listening"),
);
