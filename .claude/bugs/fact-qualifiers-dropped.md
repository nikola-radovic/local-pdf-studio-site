# Low: sentences that drop a condition the README or the runs state

## What was seen

Each sentence below is traced to the README or MANIFEST.md, but leaves out a
condition the source states. None of them changes what a reader takes away as
much as the separate fact tickets; together they are one cause: a qualifier
dropped when the source was shortened. Lines are in the page's
`src/pages/<address>/index.astro` unless named.

| # | Page, block, line | Sentence | What the source adds |
|---|---|---|---|
| 1 | Redact, Questions "Can it find every email and phone number?", 205 | "**Redact all matches**, which boxes every match on every page" | README 16: what it does not box it names (a page it cannot read, a match in vertical or Type 3 text, or in a font Edit text cannot read); one run reads for at most a minute and makes at most 5,000 boxes; a scan with no text layer has nothing to match. |
| 2 | Redact, step 4, 117 | "checks that no letter, picture detail, shape or note is left under a box" | README 36: "no letter *body*"; README 31: a box that only grazes the ascenders or descenders of the next line leaves that line alone. |
| 3 | Redact, Questions "Is the rest of the page still searchable?", 219 | "Only what lay under the boxes is removed" | README 33: a form field one of whose widgets a box covers loses its value, default value and option labels everywhere; the redacted page's thumbnail and private application data go too. |
| 4 | Redact, Questions "Can I do it without sending the file anywhere?", 196 | "During the Save in the pictures above, the only request was the extension loading one of its own files." | MANIFEST.md, Redact: the log was "the request log of the tab" (a tab's log does not show the service worker, as lines 93 to 94 say), and `saved-message.png` was "taken at a second Save of the same marked document". See also `network-check-shows-the-tab-only.md`. |
| 5 | Redact, step 2, 99 | "untick anything to keep, then click **Mark 6 for redaction**" | The extension's button counts what is ticked (`Mark ${selectedCount} for redaction`): once one item is unticked it reads "Mark 5 for redaction". |
| 6 | Home, What else it does, `src/pages/index.astro` 62 | "Translate a PDF, shown beside the original, with Chrome's own on-device translator (Chrome 138 and later)" | README 63: targets in Latin, Greek and Cyrillic scripts only. |
| 7 | Fill, Why not just, 222 | "a field its cell does not fit is named in that row's result" | README 69: a row's note names its first three such fields and counts the rest. |
| 8 | Clean up a scan, description, `src/config/pages.ts` 175 | "Fix a crooked, grey or yellowed scan" | README 66: Clean up applies only to a plain scan, and a black-and-white scan is never redrawn, so a crooked fax is recognised but not straightened. Limits 1 and 2 say so; the description does not. |
| 9 | Clean up a scan, Limits 1, 129 | "**Clean up** works on a plain colour or grey scan: one scanned picture that covers at least half the page, with no other picture over it and nothing drawn beside it." | README 66 adds: on a page whose crop box is its whole media box, in a file without layers. |
| 10 | Remove personal information, Limits 3, 171 | "A picture, a pattern or a gradient over text is not read as a box. Neither is ..." | README 60 adds: nor two overlapping rectangles drawn as one shape. |
| 11 | Privacy, This website, 71 and 83 | "the counter records ..." and "It counts each click on a link or button to the Chrome Web Store" | Present tense for a counter the section's first paragraph says is not switched on (`counter.websiteId` is empty in `src/config/site.ts`). DEPLOY.md's checklist already has a step to update this section when the counter goes on; until then the sentences should say what it will do. |
| 12 | Every page's footer job list (and the 404 page's list), `src/config/pages.ts` 130 | label "Edit PDF text in the same font" | README 53: the same font only when the document's font can draw the new characters; otherwise a metric-compatible bundled face, or no edit at all. A short label may stand; the owner decides. |

Picture descriptions (alt text):

| # | Page, line | Text | Note |
|---|---|---|---|
| 13 | Edit text, 80 | "and the word is has moved up to the end of the second line" | Read aloud, "the word is has moved" sounds garbled; quote the word: "the word "is" has moved up". |
| 14 | Canada visa, 65 and 69 (`alt` of the before and after sheets) | "... as opened: 4,972,735 bytes." and "... now 1,496,134 bytes." | The pictures do not show a byte count; the figures are MANIFEST.md's and the caption under the pair gives them. An alt says what the picture shows. |

Found by the pre-launch audit's two fact passes, 10 December 2026.

## How to reproduce

1. `grep -n "every match on every page\|no letter, picture detail\|Only what lay under\|During the Save in the pictures\|Mark 6 for redaction" src/pages/redact-pdf-without-adobe/index.astro`
2. Read the README lines named in the table (the extension's README at
   version 1.6.1).
3. Repeat the grep for each other page's sentence in the table.

## Evidence

The README and MANIFEST.md lines in the table, read on 10 December 2026; the
button label in the extension's `SensitiveDataDialog.tsx` line 81.

## Rule it breaks

CLAUDE.md, "Rules for the words": every sentence about the product is checked
against the README or a real run; a page promises nothing the extension does
not do. The alt notes: the suite's `picture` rule asks for a description, and
item 13 is a writing fix.

## Where to look

The page files named in the table, `src/config/pages.ts` (descriptions and
labels: at most 155 characters, written by hand), and
`src/pages/privacy/index.astro` ("This website"). Each fix keeps the sentence
under 35 words and the page free of a ten-word repeat.
