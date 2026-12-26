# Portfolio design system

## Audit and direction

The previous cream graph paper, peach buttons, blue rules and dark offset shadows competed with the artwork. On Work, the heading was visually hidden. Equal glass panels made a wide logo and a full website compete at thumbnail size. Projects offered little context beyond title, category and the occasional date. At phone widths the count crowded the filters. On detail pages, visitors sometimes had to scroll past the cover to identify the project.

The name and navigation links sit directly on the page without a symbol or divider. Home introduces the disciplines alongside the biography and leads directly into two projects. Work starts with a title, keeps filter choices together and uses a travel landscape and fashion diptych as its opening pair. The complete triptych appears in the Hair Color Portfolio overview. The portrait anchors About. Contact puts character limits beside the relevant fields.

## Shared choices

Edit the tokens at the top of `style.css`. Keep both the explicit theme and system preference fallback in sync.

| Tokens | Role |
| --- | --- |
| paper, surface, ink, muted, line | Warm stone backgrounds, primary copy, captions and dividers |
| accent, focus | Cobalt in light mode and pale blue on charcoal for navigation, links and focus |
| error, success | Feedback paired with an explicit text message |
| serif, sans | A local Times display face with italic emphasis, and a Helvetica stack for text, controls and project titles |
| small, base, sub, title, display | Metadata, body, headings, page titles and the Work title |
| edge, gap, section, measure | Outer margins, gutters, separation between sections and maximum content width |
| columns | One below 768px, two from 768px, four from 1024px and six from 1440px |

## Work

The index uses native articles. A primary link covers each entry and a separate link above it opens the live site when supplied. Overviews and full external studies have distinct labels. Each number follows the public sequence, so the same project keeps its number after filtering. A visually hidden status announces matching results to screen readers.

On larger screens, each pair shares the grid. The shared edge shifts between rows while the outer edges and gutter stay fixed. An unpaired final project places its caption alongside the artwork. On phones, read each project in a single column. Keep image proportions and the responsive sizes in `scripts/render.js` aligned. If the hair portfolio screenshot changes, review its crop and thumbnail description together.

With scripts disabled, all work, navigation and the static artwork remain visible. JavaScript adds the filters, theme control, menu, focus restoration and artwork viewer. Motion is optional. Print excludes controls and retains project credits.

## Review

Run the checks in [README](README.md) and see the [current test notes](TESTING-REPORT.md). Check both themes and both filters whenever the sequence changes. Verify the rendered pixels of new image exports. Some AVIFs decode successfully but paint blank in Chrome. The three affected sets use WebP and JPEG until their AVIF exports are replaced and retested.
