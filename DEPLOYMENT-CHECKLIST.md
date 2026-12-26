# Open release decisions · 26 December 2026

- [ ] Resolve public source access and rights to tracked originals and authoring material. Review historical copies separately. Correct the Pet Places board using an approved source.
- [ ] Complete physical device and native assistive technology checks. Confirm provider retention and applicable legal requirements.
- [ ] Confirm distributed enforcement and complete an authorized live Turnstile and delivery test with received mail headers. The empty verification start succeeded. The local preview cannot deliver.
- [ ] Obtain release approval. Recheck the revised pages, redirects, headers, indexing directives and sharing previews on the approved host. See [current evidence](TESTING-REPORT.md). The prior checklist follows for reference.

# Release checklist

**Current state — local review only. No public deployment has been authorized.**

## Content and permissions

- [ ] Review the gallery, source credits, study narratives, image descriptions and publication rights. Correct the supplied Pet Places board before replacing its display exports. Add dates only when confirmed.
- [ ] Confirm educational and editorial credits and permitted use of names, images, logos and work made for others. Confirm public business contact, privacy notices, retention intervals, applicable accessibility duties, and copyright terms with appropriate advisers.
- [ ] Keep SHOW_RESUME off unless the short HTML résumé in _includes/resume.html is approved. The optional page is viewable by URL, excluded from the sitemap, and not access-controlled.
- [ ] Keep protected and confidential work outside source control. Review public repository history and earlier deployments separately. An output allowlist cannot hide already published files.

## Build and hosting

- [ ] Before switching josephhuckabee.com to the design portfolio, confirm the Hair Color Portfolio remains available at https://josephhuckabee.github.io/josephhuckabeehair/ and preserve existing email DNS records.
- [ ] The Hair Color Portfolio “View Live Site” link opens GitHub Pages. Verify josephhairportfolio.com serves the correct site over HTTPS before using it as the destination in projects.js.

- [ ] Use a private source repository and restricted preview access. Inspect the [Vercel configuration](https://vercel.com/docs/project-configuration/vercel-json) against the project settings. Use Node 22 or later, build command `node scripts/build-case-studies.js`, output `_site` and a separate Node function at /api/contact. Do not enable platform clean URL rewriting that conflicts with explicit .html destinations.
- [ ] Run the static, API and browser checks in [Testing](TESTING-REPORT.md). Verify only approved derivatives and pages are present. Test that paths to templates, original images, dotfiles, JSON, directory listings and private content fail. Confirm the branded page has HTTP 404 on unknown addresses and permanent redirects preserve filters.
- [ ] Validate the josephhuckabee.com certificates and canonical host redirect. Require HTTPS and verify HSTS policy at the edge after successful HTTPS verification. Confirm 404, asset cache headers, compression, CSP and other headers on public and function routes. Set noindex on preview environments, including hosting aliases. Remove preview-only blocking only for the approved production domain.
- [ ] Configure managed, cross-worker request limits for POST /api/contact, including size caps and throttling. Consider image bandwidth limits for abusive traffic. If using hotlink rules, allow appropriate search, social, blank-referrer and assistive clients. No blanket referrer blocking is active.
- [ ] Follow [contact configuration](SECURITY-REVIEW.md). Verify the fixed inbox, sending domain and DNS. Review vendor terms and keys, authorize delivery, then test success, failure, duplicate and delayed responses. Confirm domain-specific Origin and hostname checks. Review accessibility, hostname and CSP. Require Turnstile for every send. Leave delivery off until the widget and keys are configured. Check that only the portfolio inbox receives mail.
- [ ] Verify native device and assistive technology behavior, live canonical URLs, external viewing permissions, structured data, real social previews and performance. Confirm sitemap and crawler choices. Monitor errors and delivery using minimal logs.
- [ ] Obtain explicit release approval. Retain a reviewed known-good build for rollback. After any withdrawal, purge caches, check previous previews, retest blocked assets and verify private source access.
