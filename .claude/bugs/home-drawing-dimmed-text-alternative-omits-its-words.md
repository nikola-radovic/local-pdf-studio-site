# The home drawing's dimmed text is 3.68:1, and the text alternative DESIGN.md relies on does not carry its words

Severity: low
Found: 16 December 2026, second pre-launch audit (access)
Rule: "Its dimmed paragraphs and the old rent are Rule, strong on white, 3.7: below what text needs, so this colour is used only inside the drawing, whose text alternative carries its words." (DESIGN.md, Colour)

## What was seen

Home page, top drawing (`EditedLetter`), light and dark (the drawing stays light), 1440 x 900 and 390 x 844, 16 px root. Measured from computed colours: #8a8577 on #ffffff, 3.68:1, on 15 text nodes: the letterhead (20.6 px at 1440, 17.9 px at 390), its address (12.2 px, 10.6 px at 390), the date, the three address lines, the bold subject, the greeting, two body paragraphs, the closing, the name and the title (15 px at 1440, 13 px at 390), and the struck-through $1,495.

DESIGN.md's condition has two parts:
- "used only inside the drawing": holds. No other text node in #8a8577 on any of the ten pages, in either mode.
- "whose text alternative carries its words": does not hold. The drawing is `role="img"` named "Local PDF Studio's Edit text bar, reading Original font: Georgia and Verified, above a lease renewal letter from Harbor Lane Property Co. to Jordan Ellis. Its rent paragraph reads $1,450, and every paragraph has a dashed outline." It gives the sender, the addressee and the new rent; not the date, the address, the subject, the paragraphs or the old rent. (Chrome's own accessibility tree, read over CDP, still lists the letter's paragraphs as the image's children; ARIA makes an image's children presentational, so whether a screen reader reads them was not established: no screen reader was run.)

WCAG 1.4.3 exempts text that is part of a picture with significant other visual content, which can cover a dimmed screen drawn as a picture; the finding is against DESIGN.md's stated reason, not a WCAG failure by itself. At 390 px the dimmed address is 10.6 px at 3.68:1, the hardest text on the page to read.

Related: home-drawn-letter-shows-marks-the-extension-does-not-draw (the struck-through rent and the dimming are the drawing's own, and the text alternative omits $1,495).

## How to reproduce

1. Open http://localhost:4321/ in light or dark mode.
2. Read `getComputedStyle` on `.drawn-sheet p` (color rgb(138, 133, 119)) and the `aria-label` on the drawing's `role="img"`.

## Evidence

.claude/reports/prelaunch-audit-2/access.md, "Contrast" (rows "Drawn letter's dimmed text"). Lighthouse 13.8.0 and axe 4.12.1 report the same 3.68 nodes.

## Where to look

- `src/components/EditedLetter.astro` (the `aria-label`, the dimmed paragraphs)
- `src/styles/tokens.css` `--sheet-ink-dim`
- DESIGN.md, Colour and Pictures (the drawn letter)

## Fixed on 16 December 2026

Commit: `fix(home): Raised the drawing's dimmed text to the soft ink` on `fix/prelaunch-2`.

What changed, by the owner's default of 16 December 2026: `--sheet-ink-dim` in tokens.css is the light soft ink `#4a5265` (an existing value) in place of Rule, strong `#8a8577`; the letterhead's rule under it takes the same value. The text alternative is unchanged, word for word. DESIGN.md, Colour, now gives the dimmed and edited figures and no longer says the alternative carries the dimmed words.

Regression test: `tests/colour-contrast.test.ts`, "gives the home drawing's dimmed paragraphs 4.5 to 1 on the sheet": before, 3.68; after, 7.82.

Figures, home page, contrast walk at 1440 x 900 and 390 x 844, light and dark (the drawing stays light): the 14 dimmed text nodes from 3.68 to 7.82; the edited paragraph stays full ink, 18.72. The one text node still under 4.5 on the page is the drawn bar's "Edit text" label (#ff385c on white, 3.52), which the owner's answers do not cover: left for the owner. Colour does not move layout; the drawing's width sweep is the previous ticket's.
