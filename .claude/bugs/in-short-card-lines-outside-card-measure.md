# "In short" card text runs 26 to 95 characters a line, outside the 35 to 50 a card's text holds

Severity: medium
Found: 16 December 2026, second pre-launch audit (measure)
Rule: "Text in a card or a narrow column holds 35 to 50, in a 336 px column at most (`--measure-narrow`)." (DESIGN.md, Type); "Text in a job card or a narrow column (`.narrow-text`, 16 px): 35 to 50 characters." and "no line over 70" (CLAUDE.md, Measure before a page is done, body lines)

## What was seen

All six job pages, the "In short" cards (`InShort.astro`, `span.in-short-text` in `li.card.in-short-card`), light, store-button state, every 16 px from 768 to 1440 px plus each breakpoint and one pixel either side. The text is 16 px at the 16 px root (20 px at the 20 px root) and takes the card's whole width; it is neither `.narrow-text` nor `.card-text`, and DESIGN.md's stating-card exception ("the checks, What you get, Limits") does not name it.

Capacity (a probe paragraph in the card, median full line):

| Root | Width | Columns | Capacity |
|---|---|---|---|
| 16 px | 1200 to 1440 px (17 widths) | four | 26 |
| 16 px | 959 to 1199 px (18 widths) | two | 52 to 67 |
| 16 px | 768 to 958 px (13 widths) | two | 37 to 50 |
| 20 px | 768 to 959 px (13 widths) | one (48em is 960 px) | 73 to 95 |
| 20 px | 960 to 1440 px (34 widths) | two | 37 to 66 |

Longest line of a card, per page:

| Page | 16 px root | 20 px root |
|---|---|---|
| Redact | 65 (1184 px) | 88 (928 px) |
| Fill | 73 (1199 px): "Save the list as CSV in UTF-8 (a way of storing text for every alphabet)." | 94 (959 px) |
| Edit text | 68 (1152 px) | 82 (832 px) |
| Canada visa | 68 (1152 px) | 91 (912 px) |
| Clean up | 67 (1184 px) | 79 (816 px) |
| Remove personal information | 65 (1104 px) | 91 (912 px) |

At 1440 px and the 16 px root the four cards are 252 px wide; the longest line of each of Fill's four cards is 28, 29, 29 and 26 characters ("UTF-8 (a way of storing text", "Give each field its column; a"), over two to five lines.

## How to reproduce

1. Open http://localhost:4321/fill-pdf-forms-from-excel/ at 1199 x 900, 16 px root: card 1 is one line of 73 characters.
2. Resize to 1440 x 900: the same text wraps into three lines of 23, 28 and 20 characters.
3. With Chrome's Large font (20 px root) at 959 x 900, card 2's first line is 94 characters ("Open the form and the CSV in Local PDF Studio, a free Chrome extension, with Start a job, then").

## Evidence

- `.claude/reports/prelaunch-audit-2/shots/measure-inshort-fill-1199-16.jpg` (two across, 73 characters)
- `.claude/reports/prelaunch-audit-2/shots/measure-inshort-fill-1440-16.jpg` (four across, 23 to 29)
- `.claude/reports/prelaunch-audit-2/shots/measure-inshort-fill-959-20.jpg` (one column at the 20 px root)
- Lines read off the screenshots by hand match the script (73 at 1199 px; 23 and 29 at 1440 px).

## Where to look

- `src/components/InShort.astro` (`.in-short-text`, `.in-short-card`)
- `src/styles/base.css` (`.cols-4`, `.narrow-text`, `.card-text`)
- DESIGN.md, Layout (the stating-card exception) and CLAUDE.md's measure table, if the owner chooses to exempt "In short" as the other stating cards are: the owner's call, since the four-across layout is the owner's choice of 16 December 2026 (DECISIONS.md).

## Fixed on 16 December 2026

Commit: `fix(measure): Named the In short cards among the whole-width texts` on
fix/prelaunch-2.

What changed: the owner's answer (16 December 2026) keeps the layout and
exempts the cards. CLAUDE.md's measure table now names a job page's "In
short" cards (`.in-short-text`) beside the stating cards and the Limits rows,
which take their whole width with no limit; DESIGN.md's stating-card bullet
says the same, with this ticket's figures. No markup, style or test changed.

Figures: unchanged by design. The capacity stays 26 characters four across
(1200 to 1440 px, 16 px root) and the longest line 73 characters (Fill,
1199 px, 16 px root) and 94 (Fill, 959 px, 20 px root), as the audit
measured; those are now inside the stated rule.
