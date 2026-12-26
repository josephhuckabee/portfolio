# Follow-up · 26 December 2026

The December 25 report below records an earlier build. The current public form initializes verification on Send. Its HTML does not need to contain a widget key. One empty `start` request returned a site key and a ticket. No fields or verification response were submitted and no mail was sent. The subsequent local revision routes all inquiries through the verified form. The deployed site and public Git history can still expose earlier contact details until addressed separately.

- Public checks verified the www certificate with TLS 1.3, HTTP and apex redirects to HTTPS www, HSTS, CSP, frame denial, nosniff, referrer and permissions policies. Contact permits Cloudflare scripts and frames. A HEAD request to the API returned 405, POST only, no-store, noindex and the www origin. A missing page returned 404. The public sitemap and crawler rules were available. Check again after any release.
- Mail DNS still showed the Zoho MX and SPF records, the sending subdomain, both DKIM selectors and monitoring-only DMARC. Inspect authentication results on an authorized test message. Confirm one inbox delivery, the intended Reply-To, no automatic response, the production Turnstile challenge and Siteverify result, and the deployed cross-worker rate limit. The local policy contract only checks `ops/contact-firewall.json`.
- The source repository was public at review. Git already tracks original art, images and authoring files. Build exclusions and ignore rules do not restrict Git access or retract prior copies. Resolve repository visibility, sharing rights, historical copies and any hosting integration consequences with the owner before release. Keep raw evidence and unpublished material out of Git. No remote settings, credentials, deployment or repository history changed.

# Portfolio security audit · 25 December 2026

**Status — local changes only.** The active site can still receive spam. No deployment, DNS edits, credential changes, external messages, provider settings or purchases were made. The fastest containment option during active abuse is to set `CONTACT_ENABLED=false` in Vercel Production and redeploy. This interrupts all portfolio inquiries. Configure the protected release below before reopening.

## Scope and evidence

Reviewed the portfolio at commit `666a245`, its static generator and published file list, browser scripts, Vercel routes and headers, the only server function (`/api/contact`), mail flow, public HTTPS page, mail DNS, and locally available Git history. The apex redirects to the www host. The live contact page returned HTTP 200 and allowed Turnstile in its security policy, but its public widget key was empty. That build could not initialize verification on page load. Production flags, actual spam source, provider logs, firewall rules, account controls, and delivery were not independently verified. No live form submissions or load tests were performed.

| Priority | Finding at review | Local change and residual risk |
|---|---|---|
| High | An absent or false Turnstile flag allowed unverified delivery. In-memory limits alone could reset across instances. | Delivery now requires configured keys, both enable flags, a signed ticket and a matching Siteverify success for every submission. Missing settings or failed checks block mail. Shared limits still need Vercel configuration. |
| High | The auto-reply sent a fixed message to any visitor-supplied mailbox. Even without forwarded content this could generate unwanted mail and exhaust quota. | Removed auto-replies. Only the fixed portfolio inbox receives plain text. The visitor sees an on-page confirmation only after Resend returns an acceptance ID. Acceptance does not prove inbox delivery. |
| Medium | Free-form subjects reached mail headers. Address validation and repetitive-content detection were limited. | Fixed sender domain, recipient and subject. Only a validated single mailbox may populate Reply-To. It does not prove ownership. Treat links, identities, and requests in every inquiry as untrusted. |
| Medium | Origin checks alone cannot identify a human. Direct submissions could skip browser timing and validation. | Exact www host and HTTPS Origin, same-origin Fetch Metadata when present, a required custom header and signed server time, plus token and field checks. No cookie-based session or credentialed CORS. A client capable of obtaining a valid challenge can still submit spam. |
| Medium | DMARC is monitoring only. | No DNS changes. Verify alignment for all legitimate senders before considering stricter policy. |
| Operational | JavaScript or verification failure can strand a visitor. | The form offers keyboard-reachable retry, inline errors, status announcements and draft preservation. Sending requires scripts and verification. |

## How requests are handled

1. The four fields render in static HTML, including when scripts are blocked. Only sending requires JavaScript. Send requests a verification ticket without sending any field values. Only then does Cloudflare load, with a visible challenge only if interaction is needed. A failed attempt keeps the draft available for retry. The same POST endpoint handles `start` and `send` through `X-Contact-Intent`. The local preview cannot deliver.
2. Only URL-encoded POSTs from `https://www.josephhuckabee.com` are allowed. Other methods, foreign origins, mismatched hosts, unexpected fields, repeated parameters, file uploads and bodies over 40,000 bytes are rejected. The server checks declared size and the raw stream or parsed body. Vercel may parse or buffer requests first. The API returns generic errors, no stack traces, no-store, and a fixed allowed origin. No credentialed cross-origin access is needed. [OWASP CSRF guidance](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
3. A random, HMAC-authenticated ticket must be at least two seconds old and under ten minutes old. The browser waits out any remainder. This measures time since verification started, not typing speed. Turnstile receives the ticket as [custom data](https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/widget-configurations/). The server checks success, hostname, action `contact` and matching ticket using [Siteverify](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/). Cloudflare tokens are single use and valid for five minutes. Local keyed token reservations also stop concurrent retries. No mail is sent until all checks pass.
4. Server rules allow a 1–100 character name with a letter, a 2–150 character subject and 8–3,000 characters of message text. The hidden field must be blank. Checks reject markup, unsafe control characters, excessive links, repeated text and combinations of machine-like fields. These heuristics can miss random text or flag legitimate messages. Unicode names and multilingual text are supported. Domains use IDNA. Email is limited to 254 bytes after conversion and 64 bytes for the local part. Quoted or unusual mailbox forms may be rejected. Unicode local parts stay in the message body, with Reply-To omitted to avoid relying on SMTPUTF8. No database, SQL, HTML mail or rendering of submitted input in responses is used. [OWASP input validation](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html)
5. Each worker permits 15 starts and 10 send attempts per IP per ten minutes, then at most five verified delivery attempts per IP, three per address and three per repeated message across addresses. Equivalent messages from one address are suppressed for ten minutes even if the subject changes. A stable keyed digest also provides [Resend idempotency](https://resend.com/docs/dashboard/emails/idempotency-keys) for identical retries across instances for 24 hours. A changed payload can generate a new key. Provider failures allow fresh verification and a safe retry.
6. The server retains only keyed digests, counts and expiry times in a bounded 5,000-entry worker map. Entries expire after ten minutes while running. Frozen or restarted workers may delay cleanup or lose counters. Shared networks may hit limits. No raw request logs, analytics, new tracking identifiers or contact database were added. Verify provider log retention, inbox retention and permissions independently.

## Hosting, dependencies and credentials

- Vercel serves only the allowlisted `_site` and the contact function. The static page returned HSTS with a 63,072,000-second maximum age, DENY framing, nosniff, strict-origin-when-cross-origin and restrictions on camera, microphone, location, payments and USB. CSP restricts resources to self, permits Cloudflare scripts and frames only on the contact page, and denies embedding, plug-ins and base changes. The public static response had wildcard CORS. It contains no private data. The API is independently restricted. Confirm deployed API headers and [Vercel IP handling](https://vercel.com/docs/headers/request-headers) if adding proxies.
- Runtime and build use Node built-ins without a project package manifest or production npm dependencies. Use a supported patched [Vercel Node runtime](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions), preferably 24.x. Local tests ran on Node 26.4.0. npm audit found zero known advisories for the isolated Playwright Core 1.66.1 and axe-core 4.14.1 installation. Test tools and optional editor tooling are outside the deployment. No production runtime patch level or third-party hosted code was certified.
- A pattern scan across 3,452 text blobs from 121 locally reachable commits and public output found no matching provider secrets, private key headers or long credential assignments. This cannot rule out arbitrary formats, binary files, forks, inaccessible history or provider logs. Ignore rules now cover Vercel state, local development variables and private key files. Restrict repository and provider access, use MFA and review secret scanning alerts. Do not paste secrets into chat, source, logs, or public build variables.

## Mail DNS snapshot

| Public record | Observation | Follow-up |
|---|---|---|
| Root MX and SPF | Zoho MX hosts and one SPF record including zohomail.com with soft fail | Preserve inbound routing. Validate Zoho mail with a received header. |
| send subdomain | CNAME to send.forge.rmta.net with a feedback MX and SPF including _spf.forge.rmta.net | Match the values shown in the Resend domain dashboard. Do not add a second root SPF record. |
| DKIM | TXT public keys found at resend._domainkey and zmail._domainkey | DNS publication does not prove actual signing. Check selector, signing domain and pass result in a delivered message. |
| DMARC | p=none and sp=none, relaxed SPF and DKIM alignment, aggregate and failure reporting requested | Monitoring only. Review report mailbox access and privacy. Confirm legitimate senders and alignment before separately approving a staged move to quarantine or reject. |

DMARC addresses domain impersonation. It cannot determine whether contact form content or a visitor's Reply-To address is trustworthy. See [Resend domain verification](https://resend.com/docs/dashboard/domains/introduction) and [DMARC guidance](https://resend.com/docs/dashboard/domains/dmarc).

## Activation and rollback

1. In Cloudflare Turnstile use one [Free plan](https://developers.cloudflare.com/turnstile/plans/) Managed widget for `www.josephhuckabee.com` only. Leave pre-clearance off. No nameserver, registrar, DNS or proxy change is required. Keep test keys out of production.
2. In Resend confirm a verified sending domain and a restricted sending-only API key. Confirm access to the Zoho inbox. Use a fixed sending address on josephhuckabee.com or a verified subdomain. The site never reads a visitor-selected recipient. Disable any separate mailbox automation that would blindly respond to unverified addresses.
3. Set Vercel Production environment variables below. Keep previews isolated. No variables are needed for local tests. Missing configuration disables mail. The widget key is returned by the start request at runtime.

| Variable | Required production value |
|---|---|
| CONTACT_ENABLED | true only when ready to receive mail |
| TURNSTILE_ENABLED | true, required for delivery |
| TURNSTILE_SITE_KEY | Public key from the Managed widget |
| TURNSTILE_SECRET | Server-only secret for that same widget |
| CONTACT_FROM_EMAIL | Fixed verified sender, bare address or simple display name and angle-bracket address |
| RESEND_API_KEY | Server-only restricted sending key |
| CONTACT_HASH_KEY | Stable, secret, randomly generated value of at least 32 characters across instances. Use 32 random bytes or more. |

4. Add a [Vercel WAF rate limit](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting) matching POST on `/api/contact`. Start with 20 requests per IP per ten-minute fixed window, returning 429. Both phases count. Check capacity and existing rules first. Hobby includes one rate-limit rule. Review real false positives, shared networks and usage before tuning. No paid services were activated. Incremental cost is $0 within current allowances. Each successful inquiry uses one [Resend email](https://resend.com/pricing), normally two Vercel function requests and a Turnstile check. Provider quotas and any existing subscription charges remain.
5. Run the local checks below. After release approval, deploy the reviewed source, function and Vercel configuration together with build command `node scripts/build-case-studies.js` and output `_site`. Preserve the apex-to-www redirect. Never serve the repository root. A preview URL cannot submit under the production host restriction.
6. On www verify HTTPS, CSP and the notice shown when scripts are blocked. Verify no Cloudflare request before consent. Use a controlled address and a non-sensitive test inquiry. Confirm only the owner inbox receives one message, the browser confirms acceptance, and no auto-reply is sent. Inspect received Authentication-Results for SPF, DKIM and DMARC pass with alignment, and check Reply-To. Verify throttling via firewall metrics and check logs for redaction. Check VoiceOver and NVDA on physical devices. Do not send bulk test traffic to production.
7. If verification or delivery fails, keep the retry notice visible. Set CONTACT_ENABLED to false and redeploy to stop delivery. Avoid reverting to an older unprotected form with delivery enabled. Diagnose widget hostname, matching key pair, domain verification, sender and limits before resuming.

## Local verification

Run the build and API checks, then the loopback preview. Run browser checks in a second terminal with the QA packages available through NODE_PATH and a writable REPORT_DIR. Keep test dependencies outside production.

```sh
node scripts/build-case-studies.js --refresh
node tests/check.cjs
node scripts/preview.js
```

```sh
node tests/browser.cjs
node tests/screen-reader.cjs
node tests/turnstile.cjs
```

The browser checks use Chrome, Playwright Core and axe-core. The virtual reader uses Guidepup virtual-screen-reader 0.33.0 and jsdom 31.3.0. The optional `node tests/contact-browsers.cjs` checks blocking and retry behavior in Chromium, WebKit and Firefox with Playwright browser binaries installed. Only the final smoke test contacts [Cloudflare's official dummy widget](https://developers.cloudflare.com/turnstile/troubleshooting/testing/). Both contact API phases are intercepted in that test. Siteverify and Resend responses are simulated in server tests. No production mail was sent.

See [test results and verification limits](TESTING-REPORT.md) for the detailed outcomes.

## Files changed in this audit

| Area | Files |
|---|---|
| Server and hosting | `api/contact.js`, `scripts/contact-validation.js` (new), `vercel.json`, `.gitignore`, `.vercelignore` |
| Form and public pages | `_includes/contact.html`, `contact.js`, `scripts/render.js`, `scripts/pages.js`, generated `contact.html` and `privacy.html` |
| Checks | `tests/check.cjs`, `tests/browser.cjs`, new `tests/contact.cjs`, `tests/screen-reader.cjs`, `tests/turnstile.cjs` |
| Documentation | `README.md`, `SECURITY-REVIEW.md`, `TESTING-REPORT.md`, `DEPLOYMENT-CHECKLIST.md`, `PRIVACY.md`, `PRIVACY-REVIEW.md` |
