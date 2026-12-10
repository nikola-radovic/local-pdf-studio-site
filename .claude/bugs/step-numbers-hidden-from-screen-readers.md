# Step numbers are hidden from screen readers while the text points back to them by number

## What was seen

`src/components/Step.astro` line 35 writes each step's number as
`<p class="step-number" aria-hidden="true">{number}</p>`, and `.steps` sets
`list-style: none`, so a screen reader hears no step number at all. The pages
point back to steps by number, as CLAUDE.md asks ("Save reads the file back and
checks it (step 4)."):

| Page | Line | Pointer |
|---|---|---|
| /redact-pdf-without-adobe/ | 188 | "(step 4)" |
| /fill-pdf-forms-from-excel/ | 194, 229, 234 | "step 1" |
| /fill-pdf-forms-from-excel/ | 244 | "(step 4)" |
| /remove-personal-information-from-pdf/ | 243 | "(step 5)" |
| /compress-pdf-for-canada-visa/ | 144 | "steps 2 to 4" |

On Redact the only "4" a screen reader announces is In short's fourth item,
which is about something else; on Remove personal information, "(step 5)" has
no counterpart, since In short has four items. In Chrome's accessibility tree,
In short's items carry list markers "1." to "4."; the steps' items carry only
their heading and text.

Found by the web-design-guidelines review, 10 December 2026. No written rule of
the repository covers it (guideline only); CLAUDE.md's "point back" rule is
what makes it matter.

## How to reproduce

1. `npm run build && npm run preview`
2. Open http://localhost:4321/redact-pdf-without-adobe/ in Chrome, DevTools,
   Elements, Accessibility pane, and select step 4's heading.
3. Its name is "The saved file is read back and checked." with no number, and
   the number above it is marked hidden.

## Evidence

`src/components/Step.astro` line 35; the accessibility tree on
/redact-pdf-without-adobe/ and /fill-pdf-forms-from-excel/, read on
10 December 2026.

## Rule it breaks

Web Interface Guidelines (vercel-labs): `aria-hidden` is for decorative
content; this number is not decorative. Guideline only.

## Where to look

`src/components/Step.astro`. The review's suggestion, not tried: put
`<span class="visually-hidden">Step {number}: </span>` inside the `h3`, so
heading navigation reads "Step 4: The saved file is read back and checked."
Removing `aria-hidden` alone would read a bare "4" outside the heading. Tests
that compare h3 text may need the visible text only.
