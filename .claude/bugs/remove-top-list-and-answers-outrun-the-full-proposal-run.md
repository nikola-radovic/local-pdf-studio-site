# Remove personal information: the drawn list's caption and two answers claim readings the full-proposal run did not make

Severity: low
Found: 16 December 2026, second pre-launch audit (facts)
Rule: "Every sentence about the product is checked against the extension's README or a real run." (CLAUDE.md, Rules for the words)

## What was seen

On /remove-personal-information-from-pdf/ (every width, both roots), since the top moved to the full-page proposal on 16 December 2026:

1. **The caption says the wrong order.** It reads "what the file carried besides it, in the order Check before sharing listed it". The drawn rows do not follow that order:
   - They put Author first, then "Five more properties: Title, Subject, ...".
   - They put "Attached file cost-notes.txt" between the note and the form field.

   The run in MANIFEST.md ("The full-page proposal", Figures read) lists Title before Author under DOCUMENT PROPERTIES. It has no attached-file row in the list: the file is named only in the list's foot ("Left out of every saved copy: 1 file in the attachment list."). The component's own comment says so too ("the attached file the list's foot names").
2. **Questions, "How do I remove the author's name?"** The page says: "In the proposal above, Author read 'Dana Whitfield' before and 'Not set' in the clean copy." The full-proposal run never opened Properties and metadata. "Not set" was read only on the old seed's clean copy (`garden-proposal.pdf`, MANIFEST.md, `properties-author-after.png`).
3. **Questions, "How do I clear the details in a PDF's properties?"** The page says: "on the proposal it counted six fields filled in". This was read on the old seed only (`properties-before.png`). The full proposal carries "the same six properties" by construction, but the run did not read this count on it.

Items 2 and 3 are very likely true of the full proposal: its clean copy's Info dictionary is empty and it has no XMP (MANIFEST.md). But the page credits them to "the proposal above", and that run did not read them.

## How to reproduce

1. `grep -n "in the order" src/pages/remove-personal-information-from-pdf/index.astro`
2. `grep -n "Not set\|six fields filled in" src/pages/remove-personal-information-from-pdf/index.astro`
3. Read MANIFEST.md, "remove-personal-info", "The full-page proposal", Figures read. It has no Properties dialog reading.

## Evidence

MANIFEST.md lines 700 to 727 (the full run) and 599 to 630 (the old run's Properties readings).

## Where to look

`src/pages/remove-personal-information-from-pdf/index.astro`: the `INSIDE` list order and the caption, and the two answers. Either reword the caption ("the rows as Check before sharing listed them, with the attached file its foot names"), or reorder the rows. Then open Properties and metadata on `garden-proposal-full.pdf` and its clean copy, and record both in MANIFEST.md, or point the two answers at the earlier run.
