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

## Fixed on 16 December 2026

Commit: `fix(edit-text): Said missing letters are named as you type` on `fix/prelaunch-2`.

| Where | Before | After |
|---|---|---|
| Description (registry; the page's meta, link-preview text and Article entry take it) | "Click a paragraph and retype it. New words use the document's own font when the file holds the letters, and you are told before you type if not." (146) | "Click a paragraph and retype it. New words use the document's own font when the file holds the letters, and you are told as you type if not." (142) |

Source: the extension's `useTextEdit.ts` (1.6.1 source): `beginEdit` calls `decideNow(block, block.text)`, and `updateDraft` calls `decideNow(block, current.draft)` after `DECIDE_DEBOUNCE_MS` (150). Not checked in a real run of the extension: read from the code only.

Regression test: `tests/edit-text-page.test.ts`, "says the missing letters are named as you type, not before" (new). Before, it failed on "before you type".

Figures: the built page's `meta name="description"`, `og:description` and the Article entry's `description` read the new sentence (142 characters). Nothing visible on the page changed. The link preview draws the headline and the after sheet, not the description: not remade.
