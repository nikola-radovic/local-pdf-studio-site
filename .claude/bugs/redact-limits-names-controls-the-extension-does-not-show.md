# Redact's Limits bolds two control names the extension does not show

## What was seen

On /redact-pdf-without-adobe/, Limits item 4 reads: "**Export as text or
images**, **Page layout**, **Compare**, **Translate** and text recognition do
not apply redactions yet." Bold marks the extension's own control names, but
two of these are not labels the extension shows:

| On the page | In the extension (version 1.6.1) |
|---|---|
| **Export as text or images** | The Save menu's "Export as", then "Images..." or "Text..." (`documentTools.ts` lines 151 to 166); the dialog's title "Export as images or text" (`ConvertDialog.tsx` line 76) |
| **Page layout** | "Booklet or N-up..." in the tools (`documentTools.ts` line 170); the dialog's title "Booklet and page layout" (`PageLayoutDialog.tsx` line 103) |

The wording comes from the README, line 38, which describes the features, not
their labels. `CONTROL_NAMES` in `src/lib/words.ts` (lines 49 and 50) holds the
same two strings, so the suite would mark them bold wherever they appear.

The same item does not say what goes wrong: "do not apply redactions yet"
leaves the reader to guess that the exported pictures or text, the laid-out
pages, the comparison and the translation still show the text under the boxes
until the file is saved. Check that reading against the README before writing
it.

Found by the pre-launch audit, 10 December 2026.

## How to reproduce

1. `sed -n '154,157p' src/pages/redact-pdf-without-adobe/index.astro`
2. `sed -n '49,50p' src/lib/words.ts`
3. In the extension, open the Save menu and the tools rail: there is no control
   called "Export as text or images" or "Page layout".

## Evidence

The extension's labels quoted above, read in its source on 10 December 2026.

## Rule it breaks

CLAUDE.md, "Rules for the words": the extension's control names are bold and
kept from translation; bold text that is not a control name tells the reader
to look for a button that does not exist.

## Where to look

`src/pages/redact-pdf-without-adobe/index.astro` Limits 4 and
`src/lib/words.ts` `CONTROL_NAMES`. Either name the real controls, or write the
features in plain text without bold and take the two entries out of
`CONTROL_NAMES` if no other page uses them (`grep -rn "Page layout\|Export as text" src`).
