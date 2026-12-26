# Editorial redesign review · 26 December 2026

The current local build contains ten projects, 17 sitemap URLs and a 404 page. Earlier measurements below apply to previous versions.

- The build, markup validation, JavaScript syntax checks, internal links, metadata, visibility, contact API simulations and firewall contract passed.
- Chrome tested all 18 routes at 20 widths from 320 to 3440px in both themes. The suite reported no layout issues or axe violations in the sampled states. It covered keyboard focus, the homepage links, visible certifications, both discipline filters, history, project links, dialog dismissal, motion controls, no-script alternatives, image failure, forced colors, print and enlarged text with extra spacing. Visual review caught wrapping in the enlarged header and three blank AVIF renders that image decoding alone missed. All three now use WebP with JPEG fallback.
- WebKit checked all 18 routes at 320, 375, 390, 768, 1024, 1440 and 1920px. A filtered project, artwork viewer and return navigation also passed. Firefox was unable to start a local test profile.
- Guidepup simulated the form announcements. Contact blocking and recovery passed in Chrome, WebKit and Android and iPhone emulation. The public Turnstile test widget completed at 320, 390 and 1440px with the API intercepted. No mail was sent.
- All five supplied live destinations responded. The museum returned HTTP 406 to curl but opened from the Work link in Chrome.
- A local unthrottled Chrome run measured Work at 348 KiB transferred on the 390px profile and 333 KiB at 1440px, including a theme change and filter selection. Cumulative layout shift was below 0.001 in both samples. These are local measurements. Field Core Web Vitals, real delivery, native screen readers, physical devices and production behavior still require verification.

---

# Portfolio regression review · 26 December 2026

Based on `ce2ca6a` and the local revision. The uncommitted museum draft was saved before regenerating the editor copies. Only `projects.js` supplies the published narrative. The new gallery test restores six columns at 1920px and checks that the project pager respects the active filter. The older four-column maximum conflicted with the design brief.

## Form-only contact revision

The follow-up removes public email and profile links from the local build, including error responses, policies and the optional résumé. Static checks reject direct contact links and the portfolio email domain in public text. Browser tests check the script-loading notice, retained drafts, recovery and required fields. Earlier public observations and Lighthouse measurements below predate this change.

## Results

- The generator built nine public projects and 16 sitemap entries. HTML validation, internal links, canonical and sharing metadata, structured data, filtered project order, publication boundaries, API regression tests and the firewall policy contract passed. The 108 published derivatives had no EXIF, GPS, IPTC or XMP fields reported by ExifTool. Original files and reports are outside the static output. Git access is a separate issue.
- Chrome 159 tested all 16 pages and a missing route at 20 widths from 320 to 3440px in both themes. No layout failures or axe violations in 76 sampled states. Tests covered reflow, 200% root text with custom spacing, menus, keyboard focus, history, filters, dialog dismissal, motion controls, image decoding and failures, no-script alternatives, validation, rate-limit feedback, retained drafts and simulated acceptance. Chrome, Firefox 162 and WebKit 27.2 also checked 17 routes at 390, 768, 1440 and 1920px in both themes and followed a filtered project link. No console errors or HTTP failures in that sweep.
- Pa11y reported zero issues across 17 pages. A separate 768px keyboard and accessibility tree review recorded 99 local responses with no failures or console issues. Guidepup with jsdom announced validation states and skipped the honeypot. The native macOS Safari walkthrough covered Home, Work, About, Contact and all nine projects, both filters, both theme settings, pager navigation, dialog focus return, animation controls and empty-form errors. Native screen reader and physical device evaluation remains open.
- Contact blocking and recovery passed in Chrome, Firefox strict mode, WebKit, and Android and iPhone emulation. Firefox initially failed before startup. An isolated temporary home with the macOS Firefox application support and cache directories resolved it. The Cloudflare **test** widget completed at 320, 390 and 1440px. Both form requests were intercepted in that test. Siteverify and mail responses in the API suite were simulated.
- The production check sent one empty initialization request. The response indicated readiness and provided a site key and ticket. No inquiry or email was sent. See [security review](SECURITY-REVIEW.md) for outstanding verification.

## Lighthouse mobile lab results

One successful run per route after retrying a failed trace. The preview deliberately returns `X-Robots-Tag: noindex`. Leave this protection in place. The public samples measure the version already deployed, including the earlier museum narrative.

| Version | Page | Performance | Accessibility | Best practices | SEO | LCP | CLS |
|---|---|---:|---:|---:|---:|---:|---:|
| Local | Home | 100 | 100 | 100 | 69 | 1.3 s | 0 |
| Local | Work | 99 | 100 | 100 | 69 | 2.0 s | 0 |
| Local | About | 100 | 100 | 100 | 69 | 1.3 s | 0 |
| Local | Contact | 100 | 100 | 100 | 66 | 0.8 s | 0 |
| Local | Museum | 100 | 100 | 100 | 69 | 1.4 s | 0 |
| Public | Home | 100 | 100 | 100 | 100 | 1.2 s | 0 |
| Public | Work | 100 | 100 | 100 | 100 | 1.2 s | 0 |
| Public | Contact | 100 | 100 | 100 | 100 | 0.9 s | 0 |
| Public | Museum | 100 | 100 | 100 | 100 | 1.2 s | 0 |

Unthrottled `tests/performance.cjs` samples on Home, Work and Museum at 390 and 1440px recorded 36–56 ms LCP, zero CLS and 45–260 KiB transferred. These are different conditions from Lighthouse. Neither test establishes real-user Core Web Vitals, INP, search inclusion or accessibility conformance. Retest the revised pages on the public host after an approved release.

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
