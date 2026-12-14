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
