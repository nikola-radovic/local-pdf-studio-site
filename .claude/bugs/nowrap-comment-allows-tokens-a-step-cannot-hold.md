# `.nowrap`'s comment and DESIGN.md allow code tokens a step's column cannot hold

## What was seen

`src/styles/base.css`, above `.nowrap`, says the class keeps "a short token"
on one line, "an address of 20 characters or fewer". DESIGN.md's unit-break
line gives `chrome-extension://` (19 characters) as its example of "a short
code address". At 320 px with a 20 px root (Chrome's Large font), a step's
text column (`.step-text`) is 210 px wide, and the mono stack draws step body
text at 12.02 px a character (228.44 px for 19 characters, measured), so a
step holds 17 characters on one line: 18 are 216.4 px, 20 are 240.5 px
(computed from the measured figure). A token that the comment calls short then
runs past the step's column, which is how the home page's `chrome-extension://`
came to overrun it (fixed by fix/home-extension-address-overflow, which names
the address `chrome-extension`, as the About page does).

The two texts are not behaviour: the class works. The figure in them is what a
writer reads when deciding whether a token may carry `.nowrap`. The same
figure is behaviour in `src/lib/policy.ts` (`SHORT_ADDRESS = 20`, beside
`CODE_ADDRESS`): an address in the copied policy of 20 characters or fewer is
kept on one line. About's step 3 renders a policy section inside a `Step`
(`<PolicyText section="permissions" />`); the review of
fix/home-extension-address-overflow (11 December 2026) found no `scheme://`
address in that section today, so nothing overruns now. One that the policy
adds there at 18 to 20 characters would.

## How to reproduce

1. Read `src/styles/base.css` at the `.nowrap` rule and DESIGN.md's bullet
   "A figure and its unit never part".
2. Put any 18 to 20 character code token in a `Step` with `class="nowrap"`
   and measure it at 320 px with the 20 px root (a fresh Chrome profile with
   `webkit.webprefs.default_font_size` 20): its right edge passes
   `.step-text`'s.

## Evidence

Measured on 11 December 2026 (agent-browser 0.34.0, the dev server, 320 px,
20 px root): `chrome-extension://` 228.44 px against a 210 px `.step-text`,
18.44 px past it; `chrome-extension` (16 characters) inside it at every width
from 320 to 340 px. `tests/job-page.test.ts` holds body code against a 280 px
column at 320 px (23 characters fit, 276.5 px computed); a step is narrower.

## Where to look

- `src/styles/base.css`, the comment above `.nowrap`.
- DESIGN.md, the unit-break bullet's example.
- `src/lib/policy.ts`, `SHORT_ADDRESS` and the comment above `CODE_ADDRESS`.
- Options: state the limit per place with its condition (17 characters in a
  step, 23 in body text, at 320 px with the 20 px root); or change the
  example to a token that fits everywhere (`chrome-extension`).

## Fixed on 16 December 2026

Commit: `fix(words): Stated what a line holds where a token is kept whole` on
fix/prelaunch-2. The ticket's first option: the limit per place, with its
condition.

Measured again today (agent-browser 0.34.0, the built pages, 320 px, 20 px
root, a probe of 20 code characters in each place):

| Place | Line | A character | Holds |
|---|---|---|---|
| A job page's step text | 205 px | 12.023 px | 17 |
| About's step lists | 195 px | 11.313 px | 17 |
| About's step text | 220 px | 11.313 px | 19 |
| A Limits card | 210 px | 11.313 px | 18 |
| The other cards (checks, What you get, In short) | 218 px | 11.313 px | 19 |
| Body text, answers, the policy's body | 280 px | 12.023 px | 23 |
| `.reading` prose | 280 px | 12.734 px | 21 |
| The policy's lead | 280 px | 14.148 px | 19 |
| A figure caption | 280 px | 9.904 px | 28 |

What changed:

- `src/styles/base.css`, above `.nowrap`: the 20-character figure is replaced
  by these limits (17 in a step, 18 in a card, 19 in other text, 28 in a
  caption) and what to do with a longer token.
- DESIGN.md: the example is `chrome-extension` (16 characters), with the same
  limits.
- `src/lib/policy.ts`: the comment beside `SHORT_ADDRESS` gives the policy's
  places and their figures. `SHORT_ADDRESS` stays 20: the one address under
  it, `chrome://extensions` (19), sits in body text that holds 23, and 17
  would let it break inside the address.
- `tests/job-page.test.ts`: a test holds every code token kept whole on every
  built page to its place's limit. It passes on today's pages (the longest
  kept tokens: 16 in a step, `chrome-extension` and `<name>-clean.pdf`; 16
  in a card; 19 in other text, `chrome://extensions`). On the builds before the
  Fill fix (main, and this branch before 600f142) it fails on
  `key-receipt row 2.pdf` and `key-receipt row 4.pdf`, 21 characters in a
  card.

Nothing on a page changed.
