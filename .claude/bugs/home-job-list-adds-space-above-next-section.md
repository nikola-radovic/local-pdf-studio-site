# The home page's job list leaves 20 px too much above the next section

## What was seen

On the home page, the space from the last job row's text to the hairline of
"Why it stays on your computer" is larger than every other gap between
sections:

| Root | Widths | Measured | Rule |
|---|---|---|---|
| 16 px | 320 to 767 px (17 widths) | 92 px | 72 px |
| 16 px | 768 to 1440 px (23 widths) | 132 px | 112 px |
| 20 px | 320 to 959 px (22 widths) | 115 px | 90 px |
| 20 px | 960 to 1440 px (16 widths) | 165 px | 140 px |

The extra 20 px (25 px at the 20 px root) is the last row's own bottom padding:
`.job-row` has `padding-block: 1.25rem` and only a top border, so the last row's
1.25rem below its text adds to the section's own space. Every other gap on the
ten pages measured within 0.6 px of the rule (In short's box excepted, which is
its own bordered box).

Found by the pre-launch audit, 10 December 2026.

## How to reproduce

1. `npm run build && npm run preview`
2. Open http://localhost:4321/ at 390 x 844 in Chrome.
3. In the console: `const s=[...document.querySelectorAll('section')].find(x=>/Why it stays/.test(x.querySelector('h2')?.textContent||'')); const last=document.querySelector('.job-rows li:last-child'); const r=document.createRange(); r.selectNodeContents(last); const rects=[...r.getClientRects()].filter(b=>b.height>0); s.getBoundingClientRect().top - Math.max(...rects.map(b=>b.bottom))`
   gives 92 (72 expected); at 1440 px it gives 132 (112 expected). The
   section's 1 px top border is the hairline.

## Evidence

The four figures above, measured at every width of the sweep (40 widths at the
16 px root, 38 at the 20 px root) on 10 December 2026.

## Rule it breaks

CLAUDE.md, "Measure before a page is done", Space between sections: 112 px
from 48em, 72 px below (140 and 90 px at the 20 px root). DESIGN.md: "Space
between sections: 112 px on desktop, 72 px on phones".

## Where to look

`src/components/JobRow.astro` (`.job-row` padding) and `.job-rows` in
`src/pages/index.astro`. Taking the bottom padding off the last row only, or
pulling the section's bottom space up by the row's padding, both restore 72
and 112 px; re-measure the job list's own row spacing after.
