# Fill's `key-receipt row 2.pdf` widens the What you get cards into the gutter at 320 to 339 px with Chrome's Large font

Severity: medium
Found: 16 December 2026, second pre-launch audit (widths)
Rule: "Width up to 1152 px, twelve columns, 24 px gutters (16 px on phones)." (DESIGN.md, Layout); "A short token kept on one line (an address of 20 characters or fewer); long ones still break." (`src/styles/base.css`, the comment on `.nowrap`)

## What was seen

/fill-pdf-forms-from-excel/, What you get, the first card ("Each row gave its
own file."), 20 px root (Chrome's Large), light and dark, all three install
states.

The card's text holds `<code class="nowrap">key-receipt row 2.pdf</code>` and
`key-receipt row 4.pdf`: 21 characters each, 237.6 px wide at the 20 px root.
At 320 px the card's text column would be 218 px (the card is 280 px with
62 px of padding and border), so the name sets the column to 237.6 px and the
card to 299.6 px. The grid track takes that width, so **all three What you get
cards** end at 319.6 px, **19.6 px past the container's content edge** (300 px)
and 0.4 px from the window's edge, while the cards below them (Limits) end at
300 px. The overrun shrinks by 1 px a pixel of width: 19.6 px at 320, 9.6 px at
330, 1.6 px at 338, 0.6 px at 339, none from 340 px.

A second symptom of the same token: the comma after `key-receipt row 4.pdf`
starts a line (", each holding its own row's values.") at **320 to 343 px**
(20 px root), because the unbreakable name fills the line and the comma is
left for the next.

The page does not scroll sideways (scrollWidth equals the window at every
width), so a check against the window's edge passes; the check against the
container's content box fails. At the 16 px root the name fits at every width.

This is the class of the first audit's
`home-extension-address-overflows-step-at-large-font` (a `.nowrap` code token
wider than its column at 320 px and the 20 px root), and the
`nowrap-comment-allows-tokens-a-step-cannot-hold` ticket's figure: this token
is 21 characters, past the 20 the `.nowrap` comment allows.

## How to reproduce

1. Open a Chrome profile whose `Default/Preferences` is
   `{"webkit":{"webprefs":{"default_font_size":20}}}`, window 320 px wide.
2. Open /fill-pdf-forms-from-excel/ and scroll to What you get.
3. Read `document.querySelector('li.card.info-card').getBoundingClientRect().right`:
   319.6, against the Limits cards' 300.

## Evidence

- `.claude/reports/prelaunch-audit-2/shots/fill-320-20-light-store-card.png`:
  the card's right border at the window's edge, its left 20 px in; the comma
  at the start of a line.
- Width sweep, every width from 320 to 1440 px at both roots, light and dark,
  three install states: the card past the container at 320 to 338 px (over
  1 px) in every 20 px state and in no 16 px state; confirmed with real window
  sizes at 320, 330, 338, 339, 340, 343 and 344 px.

## Where to look

`src/pages/fill-pdf-forms-from-excel/index.astro`, the `what-you-get` slot's
first `InfoCard`: the two `<code class="nowrap">` file names. Pointing back
to the caption's figure, or a name the column holds, are the directions the
first audit's home ticket took.

## Fixed on 16 December 2026

Commit: `fix(fill): Let the receipt file names break after their first word` on
fix/prelaunch-2.

What changed: in `src/pages/fill-pdf-forms-from-excel/index.astro`, each of
the two file names is now `<code translate="no">` holding two `.nowrap`
pieces, `key-receipt` and `row 2.pdf` (`row 4.pdf`), with an ordinary space
between them. The text, the words and the `translate="no"` are as they were;
a name may break after `key-receipt` and nowhere else.
`tests/fill-page.test.ts` gained a test that every unbreakable piece of code
in a card fits the card's 218 px text column at 320 px with the 20 px root
(11.31 px a character, from 237.6 px for 21 characters).

Figures (agent-browser 0.34.0, fresh builds, 20 px root):

- Before: the first card's right edge at 319.6 px against the container's
  300 px at 320 px; all three cards past the container at 320 to 339 px, and
  the comma starting a line at 320 to 343 px, light, store button, phone and
  Firefox states.
- After: the card's right edge at 300.0 px and its text column 218 px at
  320 px; `key-receipt` 124.5 px and `row 2.pdf` 101.8 px, each on its own
  line there. No card past the container and no comma at a line's start at
  any width from 320 to 1440 px, both roots, light and dark (store button),
  and at 320 to 400 px in the phone and Firefox states (dark phone state also
  320 to 1440 px).
