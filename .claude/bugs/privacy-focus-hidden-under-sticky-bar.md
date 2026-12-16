# Below 60em, Shift+Tab on the privacy page puts the focused link under the sticky On this page bar

Severity: medium
Found: 16 December 2026, second pre-launch audit (access)
Rule: WCAG 2.2 AA 2.4.11 Focus Not Obscured (Minimum): a focused component is not entirely hidden by author-created content. DESIGN.md (Layout) draws the bar "that stays at the top of the screen"; the page gives headings a `scroll-margin-top` "below the bar that stays at the top on a phone", but nothing does the same for focus.

## What was seen

/privacy/, light mode, 16 px root, desktop Chrome (agent-browser 0.34.0):
- 390 x 844, phone and store-button user agents: pressing Shift+Tab from "Metric definitions" (the next link) with the policy's first "Tracker configuration" link just above the screen. Chrome scrolls it to the top edge: the link sits at -0.2 px to 49 px; the bar's bottom is at 76.6 px; `document.elementFromPoint` at the link's centre returns `summary.on-this-page-bar`. The link and its focus ring are wholly hidden.
- 800 x 900: "Umami's answers to common questions" lands at 19.9 to 41.9 px, under the same bar (bottom 76.6 px).
- A backward walk through the whole page at each width hit it on 1 link (390) and 2 links (800); which link depends on the scroll position. Forward Tab scrolls a link to the bottom edge and was not hit (25 of 25 stops at 390, 38 of 38 at 1440). From 60em the list is a side column and covers nothing.

## How to reproduce

1. Open http://localhost:4321/privacy/ at 390 x 844; scroll until a link in the policy's text is just above the bar.
2. Focus the link after it, then press Shift+Tab.
3. The focused link is behind the bar: no ring is visible.

## Evidence

- shots/access-privacy-390-focus-under-bar.png and shots/access-privacy-800-focus-under-bar.png under .claude/reports/prelaunch-audit-2/ (the focused link is behind the bar at the top).
- Figures in .claude/reports/prelaunch-audit-2/access.md, "Focus walk".

## Where to look

- `src/components/OnThisPage.astro` (`.on-this-page { position: sticky; top: 0 }` below 60em)
- `src/pages/privacy/index.astro` (`scroll-margin-top: 6rem` on headings only). A `scroll-padding-top` on the page's scroller below 60em, the bar's height, applies to focus scrolling as well.
