# The footer's hairline sits 48 px above its first line, where the measure rule asks for a section's space

## What was seen

On all ten pages, at every width, the footer's hairline is 48 px above the
footer's first line at the 16 px root and 60 px at the 20 px root (the
footer's `padding-block: 3rem 2rem`). CLAUDE.md's measure row asks for 72 px
below 48em and 112 px from 48em (90 and 140 px at the 20 px root) for "last
content to the next hairline, and hairline to the next content, the footer's
hairline included".

DESIGN.md says only what is above that hairline: "The footer's hairline counts
as one: the last section's own space is the whole gap above it." It says
nothing about the space below it. Earlier feature runs (fill, compress, remove,
privacy) each recorded the 48 px as designed in their reports, but no line in
DECISIONS.md settles it, and the About run's report states "footer hairline
included" with no width off. The two documents can be read two ways, and the
pages follow one of them.

Found by the pre-launch audit, 10 December 2026. The space above the footer's
hairline passes on every page.

## How to reproduce

1. `npm run build && npm run preview`
2. Open any page at 390 px in Chrome.
3. In the console: `const f=document.querySelector('.site-footer'); f.querySelector('h2').getBoundingClientRect().top - f.getBoundingClientRect().top - parseFloat(getComputedStyle(f).borderTopWidth)`
   gives 48 (the footer's first heading's box, below the 1 px hairline).

## Evidence

48 px (60 px at the 20 px root) at 40 widths (38 at the 20 px root) on each of
the ten pages, 10 December 2026.

## Rule it breaks

CLAUDE.md, "Measure before a page is done", Space between sections, read
literally ("hairline to the next content, the footer's hairline included").

## Where to look

The owner decides which reading is meant, and the run records it in
DECISIONS.md: either `.site-footer` in `src/components/Footer.astro` takes
`var(--section-space)` as its top padding, or CLAUDE.md's row says the
footer's hairline counts for the space above it only.
