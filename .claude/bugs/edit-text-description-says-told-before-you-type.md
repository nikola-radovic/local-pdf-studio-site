# Edit text's description says you are told before you type

## What was seen

The registry's description of the Edit text page (`src/config/pages.ts:133`,
shown as the page's meta description, its link-preview description and in
search results) ends: "and you are told before you type if not". The extension
cannot know before you type which letters you will type. It names missing
letters while you type, after a short pause, and before **Done**.

- When a paragraph opens for typing, the extension decides its font on the
  paragraph's own text, which the file's font can always draw (`useTextEdit.ts`,
  `beginEdit` calls `decideNow(block, block.text)`).
- Each change to the draft decides again a moment later (`updateDraft`, a
  debounced `decideNow(block, current.draft)`), and only then are the missing
  letters named.
- Only text that cannot be edited at all (locked) says so before you type.

The page's own sentences say "beforehand", as README line 53 does ("Each
block says beforehand whether the new words can use the document's own font"),
and hold. Only the description says "before you type".

The page's first review round noted it on 9 December 2026
(`.claude/reports/feature-edit-text-page.review-round-1.md`, "Registry
description") and left it as the owner's to change. No ticket was filed. Seen
again by the edit-text-font-substitute fix, 11 December 2026.

## How to reproduce

1. `grep -n "before you type" src/config/pages.ts`: line 133.
2. In the extension (version 1.6.1), open a PDF whose embedded font lacks a
   letter and click a paragraph. The bar names the paragraph's own font and no
   missing letter.
3. Type that letter and wait a moment. Only now are the missing letters named.

## Evidence

The description at `src/config/pages.ts:133`, and the extension's
`src/features/text-edit/hooks/useTextEdit.ts` (`beginEdit`, `updateDraft`,
`decideNow`).

## Rule it breaks

CLAUDE.md, "Rules for the words": every sentence about the product is checked
against the extension's README or a real run.

## Where to look

`src/config/pages.ts`, the `edit-text` entry's `description` (at most 155
characters, changed only by hand-written intent, so the wording is the owner's).
Check a new wording against `updateDraft`'s pause (`DECIDE_DEBOUNCE_MS`)
in a real run. Whether a **Done** clicked inside that pause comes before the
letters are named was not checked. Run `npm run previews -- edit-text` only if the picture shows the description.
It does not today: the picture shows the headline and the after sheet.
