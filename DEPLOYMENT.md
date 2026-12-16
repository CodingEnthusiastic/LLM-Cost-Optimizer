# Single-host deployment

TokenLedger needs a Node server with durable storage. Do not deploy only dist. Public hosting and sender verification remain pending.

## Run locally

With Node 24 LTS use `npm ci`, `npm run build`, then `npm start`. Open http://localhost:3000. Manual calculations, anonymous links and email record storage work without any API keys. Links on localhost are reachable only from the same computer.

## Container deployment

1. On a Linux host with Docker Compose, copy .env.example to .env. Set PUBLIC_URL to the externally reachable HTTPS origin without a path. Set GROQ_API_KEY only for a dedicated project key.
2. Configure RESEND_API_KEY and MAIL_FROM with a verified sending identity. Without both and an HTTPS origin the app stores requests locally and tells users that mail is disabled. Never put secrets in the web bundle or Git.
3. Run `docker compose up --build -d`. Place a TLS reverse proxy in front of 127.0.0.1:3000. Keep one replica, one named volume and one database writer. On managed Docker hosting mount writable persistent storage at /app/.local owned by uid 1000. Install DejaVu Sans if running outside the image.
4. Back up the SQLite files using SQLite-aware backups. Restrict operator access because the volume includes private addresses. Do not delete the volume on redeploy. IP limits use socket addresses, so visitors behind one proxy share a quota.
5. Verify a report from a second browser, its absolute social image URL and the no-key intake fallback. Check a test recipient and provider logs before advertising email delivery. An accepted API request does not prove inbox placement.

## Production checks still required

Confirm HTTPS access from outside the host, survival across deployment, production mobile Lighthouse scores and one real email delivery. The compose health check verifies HTTP availability only.

## Netlify and Render

The [frontend](https://tokenledger.netlify.app/) publishes dist from main. netlify.toml proxies /api/* and /r/* to https://llm-cost-optimizer.onrender.com, including nested PNG requests. Keep the browser calls relative. Set PUBLIC_URL=https://tokenledger.netlify.app on Render. This is also the default for that Render hostname when PUBLIC_URL is unset. Store credentials only on Render. Mount persistent storage at /app/.local for SQLite. Check a published link and its card after both services redeploy.
