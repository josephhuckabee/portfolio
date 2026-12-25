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

All requests use a fixed destination. The contact form accepts same-origin submissions from https://www.josephhuckabee.com and https://josephhuckabee.com. The public site redirects to the www host. There is no cookie session or credentialed cross-origin access. A non-browser client can supply an Origin header, so it is one layer only. The local preview always disables sending.

The recipient is fixed in `api/contact.js`. The old CONTACT_TO_EMAIL setting is ignored. Use separate, restricted deployment secrets. Enable delivery with CONTACT_ENABLED set to true only after configuring RESEND_API_KEY, CONTACT_FROM_EMAIL and a randomly generated CONTACT_HASH_KEY of at least 32 characters. Keep the key stable across workers. Use a verified sending domain, confirm the destination mailbox and permission to process inquiries, and test with authorized addresses. Never echo keys to HTML or logs. Rotate after exposure.

Each worker uses keyed IP and email counters, a ten-minute window, at most 5,000 entries per map and ten IP attempts per window. After three attempts the default response is throttling. With a challenge configured, further attempts require verification. Six attempts per email are allowed. A keyed digest suppresses repeated pending or accepted payloads. A stable [Resend idempotency key](https://www.resend.com/blog/engineering-idempotency-keys) also covers retries of equivalent messages. Shared networks can trigger limits. Worker restarts and horizontal scaling limit local counters. Configure managed, shared firewall quotas on POST /api/contact and validate [trusted address headers](https://vercel.com/docs/headers/request-headers) before relying on per-IP limits. Rate-limit abusive asset requests separately. Do not challenge public search crawlers. No scraping defense is absolute.

## Optional verification

Turnstile is disabled. Before activation obtain approval, review provider privacy and accessibility, register only the canonical hostname, set TURNSTILE_SITE_KEY and TURNSTILE_SECRET, and add https://challenges.cloudflare.com specifically to script-src and frame-src in vercel.json, replacing frame-src 'none'. Verify required CSP permissions in staging. Set TURNSTILE_ENABLED to true last. No script is loaded until a visitor facing the extra check selects it. The function validates the token, hostname and action using [Cloudflare Siteverify](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/). Test expired and repeated tokens, offline use, assistive input, and the alternative LinkedIn path. Use the same process to disable the service and restore the strict policy. No live service was enabled.

## Deployment boundaries

The [header configuration](vercel.json) restricts executable resources, framing, form targets, device permissions, MIME sniffing and referrers. Follow [OWASP header guidance](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html) and [input validation guidance](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html). Require HTTPS at the host. Verify certificates and redirect behavior before adding or extending HSTS. Start with a short max-age and expand only after checking every affected domain. Avoid automatic subdomain inclusion or preloading.

All dynamic template strings are escaped or drawn from controlled project keys. Public data remains static. No authenticated area exists. Exclude restricted projects at build time and secure the source separately. Restrict deployment privileges, use MFA, and protect previews. The build and API use Node built-ins. No new runtime packages, lockfile or public source maps were introduced. Existing Eleventy and local QA tools were exercised without a package install. Their exact supply chain and vulnerabilities were not externally scanned.
