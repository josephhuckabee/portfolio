# Design system

Change shared tokens near the beginning of `style.css`. Update both the explicit dark selector and the dark system preference fallback. Test high contrast, large text and reduced motion before accepting a token change.

| Token group | Application |
|---|---|
| paper, ink, muted, grid, line | Cream or charcoal paper with a 42px grid and contrasting text |
| peach, blue, error | Current navigation and actions, focus and underlines, validation feedback |
| heading, body, small, base, sub, display | Space Grotesk and Plus Jakarta Sans when installed, then local system fonts. No font requests. |
| leading, tight, caps, tracking | Reading rhythm and display spacing |
| edge, gap, section, unit, measure | Fluid margins and gutters, project page measure |
| glass, rim, glint, sheen, glass-shadow | All Work cards share the same neutral glass surface. Pointer movement shifts the edge highlight behind opaque artwork. Reduced motion keeps the highlight still. Increased contrast and reduced transparency use a solid surface. |
| move, focus, border, shadow | Short interactions, contrasting outlines and navigation depth |

The header takes space in normal flow. Without scripts, the full navigation and all projects remain visible. The theme button follows the system until the visitor chooses a mode. Native links open project pages. Native filter buttons expose pressed state and a live count. A card has one destination. No controls are nested in it.

The Work gallery starts at one column and expands to two at 768 CSS pixels, three at 1024, four at 1280 and six at 1920. Keep the card image sizes in `scripts/render.js` and the layout checks in `tests/browser.cjs` aligned with these breakpoints. Incomplete rows stay left-aligned. Previews keep a 4 to 3 frame with whole website screenshots and transparent margins. Keep page text out of thumbnails. Test the smallest and largest cards with both themes.

Use the editorial layouts in `_includes/`. Pair art with plain-language captions. Prioritize the finished product in a study. Keep research reports in separate approved viewers. Print rules remove controls and preserve credits. Avoid writing essential information into hover states or motion.
