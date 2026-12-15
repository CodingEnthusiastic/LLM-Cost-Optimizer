import sharp from "sharp";
import type { Snapshot } from "./reports.ts";

function savings(data: Snapshot) {
	return data.estimate.annualSavings.toLocaleString("en-US", {
		style: "currency",
		currency: "USD",
		maximumFractionDigits: 2,
	});
}

export function publicPage(data: Snapshot, url: string) {
	const title = `${savings(data)} potential annual savings · TokenLedger`;
	const description = `Monthly LLM spend across ${data.lines.length} workloads, before and after optimization.`;
	const rows = data.lines
		.map((line, i) => {
			const result = data.estimate.results[i];
			return `<article><h2>${i + 1}. ${line.task}</h2>
 <p>${line.provider} · ${line.model} · ${line.requests.toLocaleString("en-US")} requests/month</p>
 <p>${line.input} input and ${line.output} output tokens/request</p>
 <b>${usd(result.current)} → ${usd(result.best.cost)} per month</b>
 <p>Recommended plan · ${result.best.legs.map((leg) => leg.model.name + " × " + leg.requests.toLocaleString("en-US")).join(" + ")}</p>
 <p>Monthly savings · ${usd(result.monthlySavings)}</p></article>`;
		})
		.join("");
	return `<!doctype html><html lang="en"><head><meta charset="utf-8">
 <meta name="viewport" content="width=device-width,initial-scale=1">
 <meta name="robots" content="noindex">
 <title>${title}</title>
 <meta property="og:title" content="${title}">
 <meta property="og:description" content="${description}">
 <meta property="og:type" content="website">
 <meta property="og:url" content="${url}">
 <meta property="og:image" content="${url}/card.png">
 <meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
 <meta name="twitter:card" content="summary_large_image">
 <meta name="twitter:title" content="${title}">
 <meta name="twitter:description" content="${description}">
 <meta name="twitter:image" content="${url}/card.png">
 <style>body{font:17px/1.55 system-ui;color:#143f37;background:#f5f6f2;margin:0 auto;max-width:820px;padding:5vw;overflow-wrap:anywhere}a{color:#145748;font-weight:700}header,article{background:white;border:1px solid #cadad1;border-radius:20px;padding:clamp(16px,4vw,32px);margin:20px 0}header{background:#143f37;color:white}h1{font-size:clamp(26px,5vw,46px);line-height:1.15;color:#c7f9a0}h2{font-size:21px;margin:0}</style>
 </head><body><main><a href="/">TokenLedger · Create your own report</a>
 <header>Shared estimate · ${data.created.slice(0, 10)} UTC<h1>${savings(data)} potential annual savings</h1>
 ${usd(data.estimate.current)} → ${usd(data.estimate.optimized)} per month</header>
 ${rows}<p>Annual savings assume twelve identical months. Estimates exclude committed capacity and assume eligible prefix reuse. Validate quality before switching models.</p></main></body></html>`;
}

function usd(n: number) {
	return n.toLocaleString("en-US", {
		style: "currency",
		currency: "USD",
		maximumFractionDigits: 4,
	});
}

export function card(data: Snapshot) {
	const amount = savings(data);
	const size = Math.min(112, Math.floor(1490 / amount.length));
	return sharp(
		Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
 <rect width="1200" height="630" fill="#143f37"/>
 <g font-family="DejaVu Sans, Arial, sans-serif" fill="white">
 <text x="74" y="105" font-size="42" font-weight="bold">TokenLedger</text>
 <text x="74" y="245" font-size="38">Potential annual savings</text>
 <text x="68" y="389" font-size="${size}" font-weight="bold" fill="#c7f9a0">${amount}</text>
 <path d="M74 470H1126" stroke="#698f82"/>
 <text x="74" y="552" font-size="30">LLM workload report · ${data.created.slice(0, 10)}</text></g></svg>`),
	)
		.png()
		.toBuffer();
}
