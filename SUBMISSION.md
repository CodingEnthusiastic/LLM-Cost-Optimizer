# Submission checklist

## Local rehearsal on Windows

Use Node 24 LTS. From the project folder in PowerShell run

```powershell
npm.cmd ci
npm.cmd run dev
```

Open http://localhost:3000 and select **Try a sample workload**, then **Calculate savings**. Create a link and open it in a private window. Repeat with a second workload. Stop the server with Ctrl+C. Run npm.cmd run lint, npm.cmd run typecheck, npm.cmd test and npm.cmd run build.

## Configure external services

1. Create a dedicated [Groq API key](https://console.groq.com/keys). For local use copy .env.example to .env once and set GROQ_API_KEY there. Restart after editing. Test a real description and verify all inferred numbers before calculating. Do not paste keys into chat, Git, the README or a browser bundle.
2. Add a sending domain you own in [Resend Domains](https://resend.com/domains). Publish the DNS records shown and wait for verification. Create a sending-only [API key](https://resend.com/api-keys). Set RESEND_API_KEY and MAIL_FROM, using an address on that domain.
3. For a concrete deployment path, connect GitHub to [Render](https://dashboard.render.com/), choose New → Web Service, select this repository and main, and choose Docker with the root Dockerfile. Attach a persistent disk at /app/.local and keep one instance. Render requires paid compute for persistent disks. Review charges before provisioning. See [disk requirements](https://render.com/docs/disks).
4. Set the keys above in the host environment. Set PUBLIC_URL to the issued HTTPS origin, such as https://your-service.onrender.com, with no path. Redeploy. Email is disabled without an HTTPS origin and both mail variables. Ensure /app/.local is writable by uid 1000. The Node process honors the injected PORT.
5. Verify the URL in an anonymous browser, run AI extraction, publish a report, restart the host and check the same link. Save with your email and verify actual inbox delivery. Test another browser without signing in. Run mobile Lighthouse on the public URL. Require performance ≥85, accessibility ≥90 and best practices ≥90. Save the results.

## Before the Google Form

- Check repository visibility while signed out. Review files for sensitive information before changing visibility in GitHub Settings → General → Danger Zone.
- Complete three real interviews and replace CUSTOMER_CONVERSATIONS.md with notes in the required format. Check all personal claims in RETRO.md, especially the prompt example and self-assessment. Test the prompt against a real difficult input and document the result in PROMPTS.md.
- Add the live link to README.md. Check the screenshots and demo link from a signed-out browser. Upload the MP4 to a public viewer if the form requires a streaming link.
- Check BUILD_LOG.md against actual time spent. Add Day 6 on the actual day using the same five fields, including a reason for zero hours if applicable.
- Push the final evidence to main and verify the latest GitHub Actions run is green. In PowerShell use `git log --format=%ad --date=short | Sort-Object -Unique` to confirm five distinct dates within the window.
- Use the original invitation’s Google Form. Provide the public repository and live app URLs and any requested supporting links. Submit once and retain the confirmation. Deadline is release date plus six days at 11:59 PM IST. Confirm the actual release date from the invitation.
