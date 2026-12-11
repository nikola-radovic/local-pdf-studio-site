# The home page's `chrome-extension://` runs past its step's column at 320 px with Chrome's Large font

## What was seen

On the home page, step 3 of "Why it stays on your computer" ("Watch the Network
panel while you save.") names the address `chrome-extension://` in a
`<code class="nowrap">`. At a 320 px wide window with a 20 px root font
(Chrome's Large), the address is wider than the step's text column, so it runs
past the column's right edge into the page's gutter. The page does not scroll
sideways, so a check against the window's edge passes; a check against the
column's edge does not.

The address is kept on one line on purpose (DESIGN.md, CLAUDE.md's unit-break
line), so it cannot wrap to fit.

## How to reproduce

1. `npm run build`, then `npm run preview`.
2. Open the home page in Chrome with a fresh profile whose
   `Default/Preferences` holds `{"webkit":{"webprefs":{"default_font_size":20}}}`,
   at a 320 px wide window.
3. Scroll to step 3 of "Why it stays on your computer". Compare the code's
   right edge with the step text's right edge.

## Evidence

Measured on 10 December 2026 (agent-browser, the built site, 320 x 800,
`html` font size read as 20px): the `<code>` is 228.4 px wide; the step's text
column (`.step-text`) is 210 px wide and ends at x = 300; the code ends at
x = 318.4, 18.4 px past it and 1.6 px from the window's edge. The About page's
run (feature about-page) measured the same address in the same `Step` at
320 to 337 px: past the column by 18.4 px at 320, 13.4 at 325, 8.4 at 330 and
1.4 at 337, clear from 338 px. At the 16 px root it is 182.8 px against a
232 px column and fits at every width.

The About page names the address by its first 16 characters,
`chrome-extension` (192.4 px at the same width and root), which fits.

## Where to look

- `src/pages/index.astro`, the step 3 paragraph that names the address.
- `src/components/Step.astro`: the number column (2.5rem) and the gap take
  the room; `src/styles/base.css` sets code at 0.94em.
- Options: name the address as About does; or let the step's number sit above
  its text below 22.5em, which widens every step's column on phones.

## Reproduced on 10 December 2026 (pre-launch audit)

Still there. At 320 px with the 20 px root, the `<code>` is 228.4 px wide
against a 210 px `.step-text`, and ends 18.4 px past it; the page's
`scrollWidth` stays 320. The step's heading and body boxes widen with it (both
measured past the column at 320 px only). No other width in the sweep (38
widths at the 20 px root, 40 at the 16 px root) showed it.

## Measured again on 11 December 2026 (fix home-check-3-inspect-step)

Still there, after check 3's first paragraph was reworded (the address is in
the second paragraph, unchanged). With the 20 px root, both paragraphs are
228.44 px wide against the 210 px column at 320 px, and 0.44 px past it at
338 px. They fit from 339 px, not 338 as above. With the second paragraph
hidden, the first is 210 px wide at 320 px: the address alone sets the width.
No width from 320 to 1440 px scrolls sideways at either root.
