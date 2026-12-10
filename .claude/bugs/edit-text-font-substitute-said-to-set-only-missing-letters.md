# Edit text says the look-alike font sets only the missing letters

## What was seen

The Edit text page (/edit-pdf-text-same-font/) tells the reader that when a
retyped paragraph needs a letter the file lacks, only those letters change
font. The extension does otherwise: one missing letter moves the whole style to
the substitute, for every re-set line of that style from the first changed line
on, unchanged words included.

Three sentences, one cause:

| Block | Sentence | Verdict |
|---|---|---|
| Questions, "What if a letter is missing from the font?" | "Those letters are set in a look-alike font that comes with the extension." | contradicts README line 53 |
| Limits, item 2 | "your own installed copy of the font sets those letters instead" | contradicts README line 53 |
| Questions, "Why does the font change when I edit a PDF elsewhere?" | "**Edit text** uses the file's own letters when it has them, and says beforehand when it does not." | drops a qualifier: the own font is kept only when no letter of the retyped text is missing |

The extension's README, line 53 (version 1.6.1): "a character one of its fonts
cannot draw moves only that style to the installed copy of its font or a
bundled substitute". "Only that style" means the other styles of a mixed
paragraph stay; it does not mean only the missing letters change. The
extension's code agrees: when any character of the draft is missing from the
block's font, the font decision for that style becomes "installed" or
"substitute", and every re-set line of that style is written in that face.

Found by the pre-launch audit, 10 December 2026.

## How to reproduce

1. `grep -n "sets those letters\|Those letters are set\|own letters when it has them" src/pages/edit-pdf-text-same-font/index.astro`
   (lines 195, 238 and 232).
2. Read the extension's README, line 53, from "A paragraph that mixes fonts" to
   "a bundled substitute".
3. In the extension, open a PDF whose embedded font lacks a letter, retype a
   word of a paragraph with that letter, and compare the font of an unchanged
   word on a later line before and after Done.

## Evidence

The README sentence above, and the three page sentences at lines 195, 232 and
238 of `src/pages/edit-pdf-text-same-font/index.astro`.

## Rule it breaks

CLAUDE.md, "Rules for the words": every sentence about the product is checked
against the extension's README or a real run; a page promises nothing the
extension does not do.

## Where to look

`src/pages/edit-pdf-text-same-font/index.astro` (Limits 1 and 2, Questions 1
and 2). The lead ("otherwise a look-alike font is used") and Limits 1 are
traced and can stay; they do not say what the look-alike sets.
