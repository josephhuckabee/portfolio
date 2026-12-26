# Publish and maintain work

1. Copy [Product Design](templates/product-design.json) or [Art Direction](templates/art-direction.json) into a private working file. Add one approved object to the array in `projects.js`. Never put confidential information or credentials into the repository, even in a draft.
2. Give the project unique lowercase hyphenated `id` and `slug` values. Keep the slug stable. Select `study` for a concise product overview, `editorial` for an image sequence, or `gallery` for a mark selector. The primary category matches the layout. Add both `product-design` and `art-direction` to the same categories array for a crossover. Both filters use the same entry.
3. Choose `tier` for the Work layout. Use `flagship` for a dedicated row, `selected` for paired projects (the default) or `archive` for the compact list at the end. Use `discipline` for a specific caption and `categories` for the broader filters. Set `featured` to true to prioritize a non-archive project. Within each group, lower `order` appears first. Home links to Work without listing individual projects. Use a numeric year or a verified date range. Omit unknown dates. Only record real publication and modification dates as YYYY-MM-DD in `published` and `updated`.
4. Add the title, role, tags, and concise description. Product pages use `problem`, `approach`, and `solution` as the visible 75–150 word narrative. Keep the description consistent. Art pages use the description and `concept`. Optional facts include industry, `projectType`, `designStrategy`, `deliverable`, tools, team, timeline, collaborators, credits, responsibilities and `projectStatus`. Use the latter only for confirmed milestones or work in progress. The publication field `status` controls visibility independently. The gallery order also determines Previous and Next within each category. The unfiltered links work without scripts. Update image rights and credits before release.
5. Supply approved display images. Optional `seoTitle`, `metaDescription`, `social`, and `socialAlt` override defaults. Use only confirmed HTTPS viewing URLs in `live`, `study`, `prototype`, or `publication`. Test signed out for actual view-only access and no direct downloads. Avoid editor links and source archives.
6. Change status to `published` and visibility to `public` only after approval. Run `node scripts/build-case-studies.js --refresh` then `node tests/check.cjs`. Review desktop, mobile, keyboard, dark mode, and sharing output. The browser test derives counts from the public catalog.

## Optional study sections

The study renderer accepts plain text in `vision`, `objectives`, `findings`, `competition`, `needs`, `painPoints`, `flows`, `journey`, `architecture`, `wireframes`, `exploration`, `system`, `prototyping`, `testing`, `accessibility`, `iterations`, `outcomes`, `limitations` and `reflection`. Omit unsupported fields. Use the approved gallery for related figures and captions. Keep research source documents and participant information private.

## Standalone logos

Each logo has its own editorial record and Art Direction page. Use the Devs record as a starting point. For a moving mark, add the optional motion filename at the top level as in Dusk Til Dawn. The still remains available without scripts. To refresh the four individual logo previews, append --marks to both export commands below.

## Supporting visuals

Asset IDs refer to approved derivatives in `display/`. Use a unique slug for each. Store dimensions and available widths in `display/sizes.json`. Supply matching `id-width.avif`, `id-width.webp`, and `id-display.jpg` files plus a 1200 × 630 `id-share.jpg` for social images. Set `thumbnail`, `hero`, `alt`, and separate `thumbAlt` if the preview differs. The position accepts center, left, right, top or bottom. Optional `watermark: true` adds a visible credit on the thumbnail and cover. It does not prevent copying.

For repeat exports edit the source map and share-image rules in `scripts/export-images.cjs`. Use an existing local Playwright installation with Chrome offline. Run `node scripts/export-images.cjs` then `swift scripts/export-media.swift` on a Mac with ImageIO AVIF support. These optional utilities regenerate the managed set and its size manifest. Back up additional entries first. The site build needs neither tool. Review rights, orientation, EXIF, GPS, embedded credits, and legibility. Preserve required attribution in visible credits. Never place a master file in the display set.

Add two to four supporting images when available in `gallery`. Use `pieces` for art. Each has image, alt, optional title, caption, and layout. Use portrait, landscape, square, full, spread, diptych or sequence. Pair adjacent diptychs. Captions can stand alone for a typography or concept note. For animated marks supply a still and `motion` pointing to a reviewed GIF in display. Review contrast and motion. Local video objects use file (MP4), captions (English VTT), title, and a descriptive transcript. Add audio description when visuals carry essential information. Never embed external media by default.

## Evidence

Supply up to four metric records. Each needs `verified: true`, `kind` (Research scope, Measured outcome or Qualitative finding), label, value, period, source and method, all text except the verification flag. Baseline is optional. Use the value for the final measurement. Keep targets and hypotheses out of results. Verification is an editorial responsibility. A build can check required fields but cannot establish their truth.

## Visibility and withdrawal

| Setting | Result |
|---|---|
| public and published | Gallery, project route, sitemap, structured and sharing data |
| unlisted and published | Anyone with the URL can open it. No gallery, sibling listings, sitemap or sharing metadata. Noindex applies to HTML. Assets remain accessible. |
| protected | Excluded entirely. No authentication service is configured. |
| draft visibility or status | Excluded, including uniquely referenced assets. |

To withdraw a project set status to draft or move its record to private storage. Rebuild a clean output. Verify its old URL, remove stale root editor copies from shared sources, purge provider caches, and check old deployments. Assets used by another public project remain public. A renamed public slug needs a permanent redirect in the hosting configuration. Do not redirect private paths. Use a separate authenticated host with authorization on every asset, expiring sessions, and revocation before offering protected material. No client-side password can provide that protection.
