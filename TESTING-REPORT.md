# Security regression results · 25 December 2026

See the [audit, release steps and reproduction commands](SECURITY-REVIEW.md). All checks below passed on the final local build. The historical results below refer to earlier versions.

| Check | Result |
|---|---|
| Build and static output | 9 public projects and 16 sitemap entries. Checked links, visibility, data exclusions, metadata and Vercel route compilation. |
| Request boundaries | Rejected unexpected methods, origin/host mismatches, missing request intent, cross-site metadata, unsupported content types, multipart uploads, duplicate or extra fields, honeypot entries and oversized declared, buffered and streamed requests. |
| Verification | Rejected missing settings, dummy secrets, early and stale tickets, invalid signatures, missing or oversized tokens, expiry, concurrent replay, wrong action, host or ticket, rejected tokens and simulated provider failures. Tested per-IP, per-address and repeated-content limits. |
| Validation and mail | Passed legitimate multilingual inquiries, IDN domains, international local parts, fixed-envelope checks and retry idempotency. Rejected invalid addresses, extra headers, injected line breaks, markup, repeated links, repeated words, machine-like fixture text and invalid lengths. One simulated inbox delivery per accepted inquiry. No automatic receipt. |
| Chrome 159 | All 17 page views at 20 widths from 320 through 3440 px. No reported layout or sampled axe violations. Passed keyboard form validation, failure recovery, retained drafts, duplicate click protection, status, JavaScript-disabled accessible alternative and existing site interactions. |
| Virtual screen reader | Guidepup announced field names, required and invalid states, errors, buttons and the status text. The honeypot was absent. The initial no-script notice was visible but missing from the form accessibility snapshot. The revised default fallback passed the browser accessibility-tree assertion. |
| Widget smoke test | Cloudflare's live public test widget completed at 320, 390 and 1440 px. No widget requests before opt-in, one token per intercepted submission and no page errors. |
| Package review | npm audit reported zero known advisories in the two isolated test installations for Playwright/axe and Guidepup/jsdom. No npm runtime or build dependencies were added. |

Limits include simulated Siteverify and Resend results, local Chrome viewport emulation, and a virtual screen reader. Production deployment, native assistive technology, real mobile devices, mail headers, inbox placement and cross-worker firewall enforcement remain unverified. These checks do not establish WCAG certification or immunity to spam.

# Earlier test report · 24 December 2026

## Reproduction

Run the build and local preview from [README](README.md). Run `node tests/check.cjs` for dependency-free checks. Browser tests require installed Chrome, Playwright Core and axe-core. In this session they were already available in /private/tmp/jh-portfolio-review/node_modules. If necessary set NODE_PATH to the local module directory and REPORT_DIR to a writable test folder outside the public build. Run `node tests/browser.cjs` and `node tests/performance.cjs`. No external project assets or dependency packages were fetched during this revision.

## Individual logo update

The current gallery has nine projects. Art Direction includes Devs, NYC Bike Riders, Dusk Til Dawn, Xplor, and Pet Pricing. A focused Chrome rerun covered Work at all 20 listed widths and all 17 page views at 320 and 1440 in both themes. No automated accessibility violations were detected in the sampled states. Verified four distinct links, headings, image enlargement, Dusk Til Dawn playback and stopping, return to the filtered gallery, no-script access, and the old collection redirect. Earlier counts and performance figures below describe the original review.

## Original review coverage

- Chrome 159.0.8154.113 on macOS, headless. Fourteen page views include the main routes, six projects, three policies and an unknown route. Both color modes at 320, 375, 390, 430, 767, 768, 769, 1023, 1024, 1025, 1279, 1280, 1281, 1440, 1512, 1919, 1920, 1921, 2560 and 3440 CSS pixels. The test checks horizontal overflow, header and control intersections, 4 to 3 thumbnails, mobile full-width cards and computed gallery column counts. A separate narrow check combines a 200% root font with increased tracking, spacing and line height. Inspected the enlarged menu and theme wrap visually.
- Expected and observed columns were 1 below 768, 2 through 1023, 3 through 1279, 4 through 1919, and 6 from 1920. Additional checks covered a landscape resize, forced-colors emulation and system dark preference. Reduced motion was requested during interactive tests.
- axe-core 4.14.1, A and AA tags through WCAG 2.2. Zero detected violations in 64 sampled states. Each page was checked at 320 and 1440 in both themes. Work also used 390, 768, 1024 and 1920 in both themes. This cannot establish conformance. See [criterion-level review](ACCESSIBILITY-AUDIT.md).
- Chrome keyboard checks covered skip navigation, Enter and Space filters, Escape from menus and dialogs, logo selection, animation controls, return focus, no reload, browser back and forward, category URLs, gallery return, images, form errors, retry and simulated acceptance. No-script checks covered navigation, all six projects and all four marks. Print emulation checked header removal and copyright retention on Sirius. Disabled resource test exercised the image fallback.
- macOS Safari was checked directly. Home showed the new introduction, portrait, and no Selected Work section. View Work opened the gallery. Art Direction showed two, Product Design four, and All six. Both theme settings worked. Safari’s accessibility tree included the six named links. Returned the visible preview to All in dark mode.
- Node checks covered page titles, descriptions, canonical versus JSON-LD URLs, internal destinations, public file exclusions, both-category membership, unlisted noindex behavior, optional résumé enabled and disabled, rejection of duplicate slugs, bad URLs, unconfirmed statistics, missing assets and missing alt text. Eleventy’s local adapter and the direct generator were exercised. The local server exercised the configured redirects, noindex preview boundary, 404, CSP and generic failures. All 108 public images were checked with ImageIO for GPS and EXIF dictionaries. None were reported.
- API checks used a stubbed network provider, simulated verification tokens, local fixture inputs and no outbound traffic. Cases included invalid methods, origins, fields, header characters, honeypot, oversize, media type, missing setup, duplicate payload, per-client throttling, missing and invalid verification, successful mock acceptance and provider failure. Browser tests exercised form fields and retained text on failure. No real inquiry was sent.

## Performance

One unthrottled localhost sample per page and width in a new Chrome context. The 390px setting used mobile emulation and a device scale factor of two. The 1440px setting used desktop emulation. Values are lab observations from the Performance Observer API. Requests used local delivery with gzip on text. Measured transfer includes resources requested through the sampled interactions. Event duration is the longest captured interaction in a short theme and filter exercise. It is insufficient to derive field INP.

| Width | Page | LCP ms | CLS | Event ms | Transfer KiB |
|---|---|---:|---:|---:|---:|
| 390 | Home | 52 | 0 | 48 | 75 |
| 390 | Work | 52 | 0 | 48 | 290 |
| 390 | Museum | 40 | 0 | 56 | 133 |
| 1440 | Home | 28 | 0 | 40 | 44 |
| 1440 | Work | 60 | 0 | 40 | 119 |
| 1440 | Museum | 36 | 0 | 56 | 214 |

An earlier desktop Work sample showed a 0.716 layout shift when the filter row appeared. Reserving space removed that initial shift in six repeated local observations, including delayed script loading. The gallery now keeps title links and image descriptions when artwork fails. A second resource error after replacing an image was guarded to prevent accessing an already removed picture.

## Unverified

No Lighthouse CLI was installed. No Lighthouse scores, real-user Core Web Vitals or field INP were obtained. Firefox and Edge were unavailable. Physical iOS Safari and Android Chrome, native 400% desktop zoom, VoiceOver, NVDA, TalkBack, physical high contrast, real printer output and third-party viewer accessibility remain unverified. The 320px reflow check approximates a 1280px viewport at 400% zoom. Only the available macOS Safari interactions were tested directly. External links were checked for configuration without requesting remote content. Live SMTP or email-provider delivery, real challenges, shared edge limits, external site behavior, public TLS, deployed header behavior, social platform previews and indexing remain untested.
