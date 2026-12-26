# Security review · 24 December 2026

This is a defensive review of the supplied source and local build. Production controls, DNS, TLS, provider accounts, and third-party services have not been audited. No certification is implied.

| Finding | Change | Remaining responsibility |
|---|---|---|
| Original wildcard copying published high-resolution assets | Fresh allowlisted output, selected derivative files only, no project records or raw study data | Publish only _site and the separate function. Protect source repository and old deployments. |
| Raw form data was interpolated into email HTML | Plain text delivery, length and control checks, fixed recipient, validated reply address, allowlisted fields | Set a verified sender and monitored recipient. Review spam and bounce behavior. |
| False completion and raw provider errors | Generic failure messages and success only with provider acceptance ID | Acceptance does not prove delivery. Monitor provider status without logging form text. |
| Missing body cap, throttling and origin checks | POST only, same-origin check, form URL encoding, 40,000 byte guard, field limits, honeypot, keyed deduplication, quotas and optional server challenge | Enforce the byte cap and distributed limits at the edge before function parsing. |
| Third-party fonts, inline logic, limited headers | Local font stacks and assets, external local scripts, escaped HTML, JSON-LD escaped for script context, restrictive policy | Inspect actual response headers, TLS and managed caches on every route and function. |

## Contact operations

The contact form accepts same-origin submissions from https://www.josephhuckabee.com and https://josephhuckabee.com. The public site redirects to the www host. There is no cookie session or credentialed cross-origin access. A non-browser client can supply an Origin header, so it is one layer only. The local preview always disables sending.

The inquiry recipient is fixed in `api/contact.js`. The old CONTACT_TO_EMAIL setting is ignored. Use separate, restricted deployment secrets. Enable delivery with CONTACT_ENABLED set to true only after configuring RESEND_API_KEY, CONTACT_FROM_EMAIL and a randomly generated CONTACT_HASH_KEY of at least 32 characters. Keep the key stable across workers. Use a verified sending domain, confirm the destination mailbox and permission to process inquiries, and test with authorized addresses. Never echo keys to HTML or logs. Rotate after exposure.

After Resend accepts an inquiry, the function sends a separate plain-text confirmation to the submitted address. The visitor may not own that address, so the confirmation includes no submitted content. Replies go to the portfolio inbox. Each send has a distinct idempotency key. A confirmation failure logs a generic warning and preserves success for the inquiry. Monitor sending limits and complaints because each accepted submission can generate two emails.

Each worker uses keyed IP and email counters, a ten-minute window, at most 5,000 entries per map and ten IP attempts per window. Without Turnstile, requests after the third attempt are throttled. When enabled, every send requires verification, including the first attempt. Six attempts per email are allowed. A keyed digest suppresses repeated pending or accepted payloads. A stable [Resend idempotency key](https://www.resend.com/blog/engineering-idempotency-keys) also covers retries of equivalent messages. Shared networks can trigger limits. Worker restarts and horizontal scaling limit local counters. Configure managed, shared firewall quotas on POST /api/contact and validate [trusted address headers](https://vercel.com/docs/headers/request-headers) before relying on per-IP limits. Rate-limit abusive asset requests separately. Do not challenge public search crawlers. No scraping defense is absolute.

## Optional verification

1. Configure a Managed Turnstile widget for `www.josephhuckabee.com`, the host serving the contact page. Leave pre-clearance off. This integration needs no DNS or nameserver changes.
2. Set `TURNSTILE_SITE_KEY` (public) and `TURNSTILE_SECRET` (server only) in the Vercel project, then set `TURNSTILE_ENABLED=true` and redeploy. The build embeds the public site key. Never use Cloudflare test keys in production. A missing or false flag leaves only the default throttling in place.
3. Confirm the deployed CSP allows https://challenges.cloudflare.com for scripts and frames only on `/contact.html`. Check that Cloudflare loads only on request. With verification enabled, the server checks every token, hostname and `contact` action via [Siteverify](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/) before either email. Verification failures block delivery. Test keyboard access, retries and the LinkedIn alternative.
4. To suspend delivery, set `CONTACT_ENABLED=false` and redeploy. To disable just verification, set `TURNSTILE_ENABLED=false` and redeploy. Remove the contact CSP exception if retiring Turnstile.

## Deployment boundaries

The [header configuration](vercel.json) restricts executable resources, framing, form targets, device permissions, MIME sniffing and referrers. Follow [OWASP header guidance](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html) and [input validation guidance](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html). Require HTTPS at the host. Verify certificates and redirect behavior before adding or extending HSTS. Start with a short max-age and expand only after checking every affected domain. Avoid automatic subdomain inclusion or preloading.

All dynamic template strings are escaped or drawn from controlled project keys. Public data remains static. No authenticated area exists. Exclude restricted projects at build time and secure the source separately. Restrict deployment privileges, use MFA, and protect previews. The build and API use Node built-ins. No new runtime packages, lockfile or public source maps were introduced. Existing Eleventy and local QA tools were exercised without a package install. Their exact supply chain and vulnerabilities were not externally scanned.
