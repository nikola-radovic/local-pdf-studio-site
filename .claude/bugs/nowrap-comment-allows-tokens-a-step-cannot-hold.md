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
