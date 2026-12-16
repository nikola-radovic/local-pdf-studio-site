# With scripts off, the privacy page's "On this page" list stays open over the section a reader chooses on a phone

Severity: low
Found: 16 December 2026, second pre-launch audit (scripts off, links and search)
Rule: "The page is finished HTML: readable with scripts off." (CLAUDE.md, "Search rules for every page")

## What was seen
/privacy/, 390 x 844 px, 16 px root, light, store-button state, Chrome with JavaScript blocked in a fresh profile (proof: the inline install-state script's `data-install` attribute is absent; with scripts on it reads `computer`).

Below 60em the list is a `details` bar that stays at the top of the screen. Tapping its summary opens it and every one of its 12 links moves to its section (12 of 12, `location.hash` set, heading at 96 px from the top). With scripts off the list then stays open: it covers 64 px to 620 px of the 844 px screen, over the chosen heading (96 px to 161 px) and the top of its first paragraph (177 px). The reader must tap the bar again to see the section. With scripts on, the page's own script closes the bar on a choice and nothing covers the heading (same 12 links, `coveredBy: none`).

At 1440 px the list is drawn open beside the text with scripts off and on; all 12 links reach their sections uncovered there.

## How to reproduce
1. Open a Chrome profile whose `Default/Preferences` is `{"profile":{"default_content_setting_values":{"javascript":2}}}` at 390 x 844 px on /privacy/.
2. Tap "On this page", then "3. Outbound Network Connections".
3. The list is still open over the "3. Outbound Network Connections" heading.

## Evidence
- .claude/reports/prelaunch-audit-2/shots/nojs-privacy-off-390x844-network.png (list open over the section)
- .claude/reports/prelaunch-audit-2/shots/nojs-privacy-off-390-after-link1.png
- .claude/reports/prelaunch-audit-2/shots/nojs-privacy-off-390-start.png
- The section is still reachable (one more tap closes the list), so nothing is lost; a CSS-only close (for example a `:target` rule, or the list not overlaying the text below 60em) is one possible repair.

## Where to look
- src/components/OnThisPage.astro (the `details` bar, its styles below 60em, and the script that closes it on a choice)

## Fixed on 16 December 2026

Commit: `fix(privacy): Opened the list in the page's flow with scripts off` on `fix/prelaunch-2`.

What changed (`src/components/OnThisPage.astro`): a rule for `@media (scripting: none) and (width < 60em)` puts `.on-this-page` at `position: static` (not sticky) and `.on-this-page-list` at `position: static` with no height limit, 0.5rem under the bar. With scripts off the bar sits above the policy where it stands and opens its list there, pushing the text down; a chosen link scrolls the page to its heading and the list stays behind, above it. With scripts on nothing changes (the script closes the bar on a choice): measured sticky, the bar closed after each of four choices, headings at 104 px under a 77 px bar at 390 px. A `:target` rule was not used: it would hide a list the reader opens again while a section is chosen.

Regression tests (`tests/privacy-page.test.ts`, new describe "the list with scripts off"): the page's styles hold, under `scripting: none` below 60em, `position: static` for `.on-this-page` and for `.on-this-page-list`. Before the fix both failed.

Figures (Chrome with JavaScript blocked in a fresh profile, `(scripting: none)` matched; tap the summary, tap each of the 12 links):
- Before: 12 of 12 headings COVERED at 390 x 844 and at 800 x 844 (16 px root; list 64 to 620 px, heading at 104 px) and at 1199 x 844 (20 px root; list 80 to 774 px, heading at 130 px).
- After: 12 of 12 clear at 390, 800 and 959 px (16 px root; heading at 104 px) and at 320, 767 and 1199 px (20 px root; heading at 130 px). At 1199 px with the 20 px root the ninth link stood across the screen's bottom edge when the list opened, and the tool's click there did nothing; scrolled into view and clicked, it reached its heading, uncovered.
