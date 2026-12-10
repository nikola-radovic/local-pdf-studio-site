# The Canada visa page promises a result and a fit the README qualifies

## What was seen

On /compress-pdf-for-canada-visa/ four sentences drop a condition the
extension's README states, so a reader expects more than Fit under does:

| Block | Sentence | What the README says (line 52, version 1.6.1) |
|---|---|---|
| Description (meta, link preview and the Article structured data) | "Pick a size, see the result before you save, and get a PDF that fits." | The Save menu shows "a live estimate"; "the estimate does not see what Save adds to the pages ... so the saved size can differ from it, and under Flatten: Everything the size is worked out only at save". It "says plainly when a size is out of reach and which part is why": the PDF fits only when its photos can shrink enough. |
| Lead | "... and see the size before you save." | An estimate, as above. Step 4 and Limits 4 say so; the lead does not. |
| Limits, item 2 | "Only photos shrink: text, fonts, drawings and pictures it cannot shrink, such as some black-and-white scans, stay as they are" | "only JPEG photos shrink (text, fonts and PNG-like, JBIG2, CCITT and `/DeviceCMYK` pictures stay as they are and count against the size)". A photo stored losslessly (PNG-like) or in CMYK does not shrink either; the example names only black-and-white scans. |
| Limits, item 2 | "So a PDF of typed text barely changes." | An adjective where DESIGN.md asks for the figure (item 15: sentences say what happens and give the figure). |

"Why not just", paragraph 2 ("**Fit under** lowers the photos' quality or size
inside the PDF you already have") uses "photos" in the same unqualified way;
it reads correctly once Limits 2 says JPEG.

Found by the pre-launch audit, 10 December 2026.

## How to reproduce

1. `grep -n "see the result before you save" src/config/pages.ts` (line 154).
2. `grep -n "see the size before you save\|Only photos shrink" src/pages/compress-pdf-for-canada-visa/index.astro`
   (lines 57 and 122).
3. Read the extension's README, line 52, from "The Save menu shows a live
   estimate" to the end of its Limits.

## Evidence

The README quotations above. The page's own run is consistent with the
README: the menu estimated "About 1.4 MB, under 2 MB (now 5 MB)" and Save
wrote 1,496,134 bytes (MANIFEST.md), an estimate followed by a different exact
size.

## Rule it breaks

CLAUDE.md, "Rules for the words": a page promises nothing the extension does
not do. DESIGN.md item 15 and CLAUDE.md ("Sentences say what happens and give
the figure") for "barely changes".

## Where to look

`src/config/pages.ts` (the compress-visa-canada description: at most 155
characters, written by hand, so the owner approves a new one) and
`src/pages/compress-pdf-for-canada-visa/index.astro` (lead, Limits 2). A new
lead must keep the top button above 568 px at 320 x 568 (the lead is 24 words
today, and the button's bottom edge was measured at 533.9 to 551.7 px across
the job pages).
