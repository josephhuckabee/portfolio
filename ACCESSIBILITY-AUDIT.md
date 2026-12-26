# Editorial redesign · 26 December 2026

The [current test results](TESTING-REPORT.md) cover 17 public pages and the missing-page response. Work has a visible heading, an announced filtered count and distinct native links for overviews and live sites. The thumbnail crop has a separate description. The contact form associates character limits with each relevant input and identifies errors and success in text. The revised header wraps at enlarged text sizes. Test with native screen readers, physical keyboards, touch and browser zoom before making any conformance assessment.

The following sections document previous versions.

# Follow-up · 26 December 2026

[Regression results](TESTING-REPORT.md) cover the 16 published pages and the error page. The revised museum page exposes the project title, Problem, Approach and Solution headings, a definition list of facts, descriptive images and an announced new-tab link. Filtered paging follows the selected discipline. The complete project sequence remains available without JavaScript.

Contact fields render before scripts load. The form is the sole contact route, including for accessibility reports. Sending requires JavaScript and Turnstile. If either is blocked, visitors can copy their draft and retry later, but cannot submit a report while the block persists. Verification expiry and retry preserve the draft in simulated checks. Test the live interactive challenge, timing, error recovery, focus and status announcements with native assistive technology. The test widget and virtual reader cannot establish that experience.

The [WCAG 2.2 AA target](https://www.w3.org/TR/WCAG22/) and open manual checks below still apply. Verify native 400% zoom, screen readers, touch, large text and forced colors on physical devices. Confirm legal scope separately using the [DOJ guidance](https://www.ada.gov/resources/web-guidance/) and advice specific to the practice. No certification or legal conclusion is implied.

# Accessibility review · 24 December 2026

Scope covers Home, Work, About, Contact, three policy pages, nine project overviews and the error page. The target is [WCAG 2.2 Level AA](https://www.w3.org/TR/WCAG22/). Each row records the available evidence or a remaining check. “Reviewed” means an implementation or sampled test was examined. “Open” requires further evaluation. “N/A” refers to the current content only. No conformance determination is made.

The previous theme depended on remote fonts. A redundant modal contained a second form, submission errors gave little guidance, and the mobile menu depended on scripts. The new layout uses a single form with field errors, native controls, visible focus, normal-flow navigation, fallback links, and reserved image space. The automated results and test conditions are in [Testing](TESTING-REPORT.md).

## Perceivable

| Criterion | Level | Assessment and follow-up |
|---|---|---|
| 1.1.1 Non-text content | A | Reviewed. Screenshots, artwork, marks and portrait have descriptions. Check client-specific accuracy and fine print in the Pet Places board. |
| 1.2.1 Audio-only and video-only | A | Reviewed. The optional logo animation repeats the named still. Reassess any new meaningful motion and provide an equivalent description. |
| 1.2.2 Captions for recorded media | A | N/A. No synchronized audio. |
| 1.2.3 Audio description or alternative | A | N/A. No synchronized media. |
| 1.2.4 Live captions | AA | N/A. No live audio. |
| 1.2.5 Recorded audio description | AA | N/A. For future video, supply description when important visuals are absent from the audio. |
| 1.3.1 Info and relationships | A | Reviewed. Landmarks, headings, lists, definition lists, field labels and figure captions. Verify reading in VoiceOver and NVDA. |
| 1.3.2 Meaningful sequence | A | Reviewed. DOM and gallery order match, including linearized mobile content. |
| 1.3.3 Sensory characteristics | A | Reviewed. Labels identify actions independently of color and position. |
| 1.3.4 Orientation | AA | Reviewed. No locked orientation. Viewport rotation simulated. Physical device check open. |
| 1.3.5 Identify input purpose | AA | Reviewed. Name and email use HTML autocomplete. |
| 1.4.1 Use of color | A | Reviewed. Underlines, button states, text feedback, and visible outlines supplement color. |
| 1.4.2 Audio control | A | N/A. No automatic audio. |
| 1.4.3 Minimum contrast | AA | Reviewed. Both themes sampled with axe. Check 4.5 to 1 for text and 3 to 1 for large type whenever tokens change. Review artwork separately. |
| 1.4.4 Resize text | AA | Reviewed. Simulated 200% root text at 320px. Verify native text-only resizing in other browsers. |
| 1.4.5 Images of text | AA | Reviewed. Main content is HTML. Project images reproduce designs and marks. Descriptions accompany them. |
| 1.4.10 Reflow | AA | Reviewed. 320 CSS pixels tested. Native 400% browser zoom remains open. |
| 1.4.11 Non-text contrast | AA | Reviewed. Strong border and focus tokens. Recheck transient hover and high-contrast states on physical devices at 3 to 1. |
| 1.4.12 Text spacing | AA | Reviewed. Script exercises 1.5 line height, .12em tracking, .16em word spacing and 2em paragraph spacing. Inspect content manually at custom settings. |
| 1.4.13 Content on hover or focus | AA | N/A. Hover exposes no additional information. |

## Operable

| Criterion | Level | Assessment and follow-up |
|---|---|---|
| 2.1.1 Keyboard | A | Reviewed. Native links and buttons. Enter, Space, arrows and Escape exercised. Retest third-party challenges if enabled. |
| 2.1.2 No keyboard trap | A | Reviewed. Dialog closes from its button or Escape. Menu closes with Escape. |
| 2.1.4 Character shortcuts | A | N/A. No single-character shortcuts. |
| 2.2.1 Timing adjustable | A | N/A. The form has no session deadline. Retest optional verification expiry. |
| 2.2.2 Pause, stop, hide | A | Reviewed. Animation requires user initiation and includes Stop. Dusk Til Dawn keeps its static image until Play is selected. |
| 2.3.1 Flashes | A | Reviewed. The opt-in animated logo has 16 frames at 200 ms each, or five transitions per second at nominal speed. Recheck timing and flash risk if replaced. |
| 2.4.1 Bypass blocks | A | Reviewed. Visible-on-focus skip link points to focusable main. |
| 2.4.2 Page titled | A | Reviewed. Unique titles checked in generated pages. |
| 2.4.3 Focus order | A | Reviewed. Document order, menu focus return, dialog close, form errors and gallery return. Check screen reader cursor behavior separately. |
| 2.4.4 Link purpose | A | Reviewed. Project names and visible labels give context. External indicators include new-tab text. |
| 2.4.5 Multiple ways | AA | Reviewed. Header, homepage links, gallery, sibling navigation, in-page links and footer. |
| 2.4.6 Headings and labels | AA | Reviewed. Each page has a primary heading. Work uses a visually hidden heading before its filters. |
| 2.4.7 Focus visible | AA | Reviewed. Three-pixel contrasting outlines with spacing. |
| 2.4.11 Focus not obscured | AA | Reviewed. Static header and theme switch take space in layout. Recheck with on-screen keyboards. |
| 2.5.1 Pointer gestures | A | Reviewed. Single activation for every control. |
| 2.5.2 Pointer cancellation | A | Reviewed. Activation uses standard click behavior. |
| 2.5.3 Label in name | A | Reviewed. Visible labels are included in control names. |
| 2.5.4 Motion actuation | A | N/A. No device motion input. |
| 2.5.7 Dragging | AA | N/A. No drag-dependent tasks. |
| 2.5.8 Target size | AA | Reviewed. Main actions aim for 44px height. Compact filter and inline text exceptions require continued review when labels change. |

## Understandable and robust

| Criterion | Level | Assessment and follow-up |
|---|---|---|
| 3.1.1 Page language | A | Reviewed. English declared. |
| 3.1.2 Language of parts | AA | N/A. No substantial passages in another language. |
| 3.2.1 On focus | A | Reviewed. Focus does not navigate. |
| 3.2.2 On input | A | Reviewed. Changes occur on explicit actions. |
| 3.2.3 Consistent navigation | AA | Reviewed. Four primary links in fixed order. |
| 3.2.4 Consistent identification | AA | Reviewed. Shared templates, labels and action indicators. |
| 3.2.6 Consistent help | A | Reviewed. Contact is consistently fourth in the primary navigation. |
| 3.3.1 Error identification | A | Reviewed. Visible field messages, invalid state, first invalid field focused. |
| 3.3.2 Labels or instructions | A | Reviewed. Persistent labels, required instructions and privacy note. |
| 3.3.3 Error suggestion | AA | Reviewed. Email example, required-field prompts, retained input after failed requests and retry guidance. |
| 3.3.4 Error prevention | AA | N/A. No legal commitments, financial transactions, exam responses or user-controlled records edited. |
| 3.3.7 Redundant entry | A | Reviewed. One form, no re-entry step. |
| 3.3.8 Accessible authentication | AA | N/A. No accounts or protected pages deployed. Review any future login and optional verification independently. |
| 4.1.2 Name, role, value | A | Reviewed. Native controls, expanded and pressed state, dialog label, form names. Verify speech output. |
| 4.1.3 Status messages | AA | Open. Programmatic live regions present for count and submission. Confirm announcements and error recovery with real screen readers. |

## Release checks

Use VoiceOver with Safari on macOS and iOS, NVDA with Firefox or Chrome, and TalkBack on Android. Read by headings, links, and landmarks. Tab from skip link through filters and into a project, then return. Check announced counts, names, focus, modal isolation, failures, and success. Test native zoom, system contrast, full keyboard access, landscape, and large text. Record browser, OS, steps, impact, remediation, and retest date. Third-party pages are outside this audit.

The [US Department of Justice web accessibility guidance](https://www.ada.gov/resources/web-guidance/) discusses public entities and businesses serving the public. Ask counsel whether the activities promoted here bring the practice within Title III or applicable state or local requirements. No government affiliation is established. Technical checks alone do not resolve applicability or legal obligations.
