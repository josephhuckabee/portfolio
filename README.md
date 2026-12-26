# Joseph Huckabee · Product Design & Art Direction

The site uses HTML, CSS, vanilla JavaScript, and a dependency-free Node generator with an Eleventy adapter. Use Node 22 or later. The preview serves only approved files. Never serve the repository root or point a static hosting provider at it.

## Run locally

```sh
node scripts/build-case-studies.js --refresh
node tests/check.cjs
node tests/firewall.cjs
node scripts/preview.js
```

Open [Home](http://localhost:3000/) or [Work](http://localhost:3000/work.html). If the preview is already running, rebuild and refresh the browser. The preview disables delivery and returns a real 404 for unknown routes. Local verification returns an unavailable message. The live form requires the [Turnstile and mail configuration](SECURITY-REVIEW.md) even on the first inquiry. Automated tests simulate the other responses.

## Sources

- Edit the short introduction, biography, credits, form and résumé in `_includes/`. The shared shell is `project-page.html`. Page descriptions and policy text are in `scripts/pages.js`. Update the date on policy revisions in `scripts/render.js`.
- [Project guide](PROJECT-GUIDE.md) covers `projects.js`, publication states, captions, evidence and image exports. [Case study guide](CASE-STUDY-GUIDE.md) covers the authoring templates and the detailed external study workflow.
- [Design system](DESIGN-SYSTEM.md) covers shared tokens. [Accessibility audit](ACCESSIBILITY-AUDIT.md), [security review](SECURITY-REVIEW.md), [privacy review](PRIVACY-REVIEW.md), [search checklist](SEO-CHECKLIST.md), and [test results](TESTING-REPORT.md) describe evidence and gaps.
- Only `_site/` is public static output. `api/contact.js` is a separate server function. The optional `--refresh` writes convenience copies of current public HTML at their original paths for editor review. These copies may persist after removal and are never used as build input.
- Source files tracked in Git are visible wherever the repository is readable, even when excluded from the site. Keep unpublished work and audit evidence outside Git.
- Detailed original study JSON remains under `case-studies/content/`. Previous templates and rendered project pages are preserved in `internal/previous/`. Build snapshots remain local in `.private/builds/` for rollback. Review retention and remove unneeded snapshots securely. Never upload notes, originals, test fixtures, or an entire development directory.

Use the [deployment checklist](DEPLOYMENT-CHECKLIST.md) before any release. No deployment command runs during generation or tests.
