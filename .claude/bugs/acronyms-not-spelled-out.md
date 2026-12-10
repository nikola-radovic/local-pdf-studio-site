# Five acronyms are used without being spelled out, and the suite does not know them

## What was seen

CLAUDE.md asks that an acronym be spelled out at its first use, and that a page
bringing a new one add it to `ACRONYMS` in `tests/lib/expectations.ts`, which
holds only IBAN, OCR, CSV and UTF-8. Five are used in the pages' own text
(outside copied text) with neither:

| Page | Block | Sentence |
|---|---|---|
| / (home) | What it does not do | "It exports pages as PNG, JPEG or WebP pictures, or the text as one file." |
| /fill-pdf-forms-from-excel/ | Questions (line 244) | "In a browser with no folder picker, they come as one ZIP file instead." |
| /redact-pdf-without-adobe/ | Limits (line 143) | "It does not look for names, postal addresses or ID numbers" |
| /remove-personal-information-from-pdf/ | Limits (line 165) | "Names, postal addresses and ID numbers are not looked for" |

The suite's `plain-words` rule passes them because it checks only the acronyms
in its list.

Not included: PDF (the searched word on every page), MB, KB and GB (units in
the `figures` rule), and IRCC, whose headline use before the lead spells it out
is a logged decision (DECISIONS.md, 2026-12-10, words).

The writing-guidelines review notes the cheaper reading: spelling out
"Portable Network Graphics" helps nobody, so a written exemption for file
formats in CLAUDE.md, or plain words ("as pictures or text", "one compressed
folder") may serve the reader better than the long forms. "ID numbers" can be
"identity numbers". That choice is the owner's.

Found by the pre-launch audit (writing-guidelines review and a capitals scan),
10 December 2026.

## How to reproduce

1. `npm run build`
2. `grep -o -E ".{0,40}\b(PNG|JPEG|WebP|ZIP|ID)\b.{0,20}" dist/index.html dist/fill-pdf-forms-from-excel/index.html dist/redact-pdf-without-adobe/index.html dist/remove-personal-information-from-pdf/index.html`
3. `sed -n '30,35p' tests/lib/expectations.ts`

## Evidence

The four sentences above, in the build of 10 December 2026. (The privacy page
also says ZIP and ID inside the copied policy, which is exempt.)

## Rule it breaks

CLAUDE.md, "Rules for the words", Plain words: "An acronym is spelled out at
its first use ... a page that brings a new one adds it there."

## Where to look

`src/pages/index.astro`, `src/pages/fill-pdf-forms-from-excel/index.astro`,
`src/pages/redact-pdf-without-adobe/index.astro`,
`src/pages/remove-personal-information-from-pdf/index.astro`, and `ACRONYMS`
in `tests/lib/expectations.ts` (with a fixture in
`tests/fixtures/broken-pages.ts` for each entry added).
