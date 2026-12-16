# Three dates in the home page's drawn letter break across lines ("31 / January 2027") at most widths

Severity: medium
Found: 16 December 2026, second pre-launch audit (measure)
Rule: "Unit breaks: a line break between a figure and its unit, inside a date, or inside a code address | 320, 390 and 1440 px | both | store button | none" (CLAUDE.md, Measure before a page is done)

## What was seen

Home page `/`, the drawn letter at the top (`EditedLetter.astro`, `figure.drawing`, the `[role=img]` drawing with `data-verbatim`), light, store-button state. The letter's text is real page text, and three dates in it are written with ordinary spaces, so they break where the line ends:

| Date | 16 px root | 20 px root |
|---|---|---|
| 31 January 2027 (paragraph 1) | 71 of 150 widths, 320 to 1440 px | 48 of 149 widths, 320 to 1440 px |
| 1 February 2027 (the edited paragraph) | 64 widths, 384 to 1440 px | 45 widths, 320 to 1128 px |
| 15 December 2026 (the last paragraph) | 13 widths, 384 to 472 px | 22 widths, 320 to 592 px |

At the row's own widths: 320 px, "31 January 2027" (16 px root) and all three (20 px root); 390 px, all three (16 px root) and two (20 px root); 1440 px, "31 / January 2027" and "1 / February 2027" (16 px root) and "31 January 2027" (20 px root).

No other page breaks a figure from its unit, a date or a code address at 320, 390 or 1440 px at either root (the detector was proven on planted breaks first). The drawing's dates are plain text with ordinary spaces, in no `<time>` element and with no `&nbsp;`.

The drawing stands for a document page, and a printed letter breaks its dates where its lines end: whether the row covers text inside the drawing is the owner's call. If it does, join each date's parts with no-break spaces in `EditedLetter.astro`; if not, the row could name the drawing as exempt, as it names the full-width blocks.

## How to reproduce

1. Open http://localhost:4321/ at 1440 x 900 (16 px root).
2. Look at the letter's first paragraph: "... ends on 31" ends a line and "January 2027, and we ..." starts the next.
3. At 390 x 900 the third paragraph reads "... renewal by 15" / "December 2026."

## Evidence

- `.claude/reports/prelaunch-audit-2/shots/measure-home-letter-dates-1440-16.jpg`
- `.claude/reports/prelaunch-audit-2/shots/measure-home-letter-dates-390-16.jpg`
- Read by eye on both crops: at 1440 px "31 / January 2027" and "1 / February 2027"; at 390 px "31 January / 2027", "1 / February 2027" and "15 / December 2026".

## Where to look

- `src/components/EditedLetter.astro` (paragraphs at lines 56 to 68)
