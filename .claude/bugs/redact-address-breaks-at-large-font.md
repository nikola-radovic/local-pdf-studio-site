# The Redact page's searched address breaks across two lines at 320 px with Chrome's Large font

## What was seen

On /redact-pdf-without-adobe/, the answer in the Questions block that quotes
the search for `jordan.ellis@mail.example` (the paragraph ending in "No
matches") draws the address on two lines at 320 px with a 20 px root font
(Chrome's Large). CLAUDE.md's "Measure before a page is done" allows no break
inside a code address at 320, 390 and 1440 px at either root.

The same address in the top figure's caption stays on one line there: its
caption is set smaller.

## How to reproduce

1. `npm run build`, then `npm run preview`.
2. Open the page in Chrome with a fresh profile whose `Default/Preferences`
   holds `{"webkit":{"webprefs":{"default_font_size":20}}}`, at a 320 px wide
   window.
3. Scroll to Questions. The address wraps after `jordan.ellis@`.

## Evidence

Measured on 9 December 2026 (agent-browser 0.34.0, the built site): the
`<code>` in the answer's paragraph has two line boxes. Its type is 20 px
there, and kept on one line it is 300.6 px wide against a paragraph 280 px
wide, so it cannot fit even on a line of its own. The caption's copy is
16.45 px type and 247.6 px wide, so it fits. At the 16 px root neither breaks.
The page's text was not changed by the run that found it (feature
fill-from-excel).

## Where to look

- `src/pages/redact-pdf-without-adobe/index.astro`, the Questions block's
  answer that quotes the search (around line 183).
- `src/styles/base.css`: `main :where(..., code, ...) { overflow-wrap: anywhere }`
  lets a long token break; `.nowrap` keeps a token of 20 characters or fewer
  on one line. The address has 25 characters and does not fit 280 px at the
  answer's size, so `nowrap` would push it past the column. The repair is a
  choice: drop the address from the answer (the top figure's caption already
  quotes it), or allow this one token to break and record the exception in
  CLAUDE.md's measure list.

## Reproduced on 10 December 2026 (pre-launch audit)

Still there, with a different break: at 320 px with the 20 px root, the
answer's `jordan.ellis@mail.example` is drawn as "jordan.ellis@mail.examp" and
"le", against a 280 px paragraph. The top figure's caption keeps it on one line
(247.6 px). Neither breaks at 390 or 1440 px at either root, nor at 320 px at
the 16 px root.
