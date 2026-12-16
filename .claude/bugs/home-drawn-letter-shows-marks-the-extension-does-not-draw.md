# The home page's drawn letter is captioned as Local PDF Studio's screen but shows a struck-through old rent the extension never draws

Severity: medium
Found: 16 December 2026, second pre-launch audit (facts)
Rule: "Every sentence about the product is checked against the extension's README or a real run. A page promises nothing the extension does not do." (CLAUDE.md, Rules for the words)

## What was seen

Home page `/`, top figure (`EditedLetter.astro`), every width, both roots, light and dark.

The drawing shows the rent paragraph as "The monthly rent for the new term will be ~~$1,495~~ $1,450, due on ...": the old rent in grey and struck through, then the new rent underlined in coral. Every other paragraph is dimmed, and only the edited paragraph has a coral outline.

The caption presents the drawing as the extension's own screen: "A lease renewal letter in Local PDF Studio, right after an edit: the rent now reads $1,450, set in the letter's own font." The text alternative (`aria-label`) says "Its rent paragraph reads $1,450, and every paragraph has a dashed outline" and does not mention the struck-through $1,495.

The capture the drawing copies (`src/assets/captures/home/edited-letter-with-bar.png`, MANIFEST.md "home": "the viewer right after Done") shows only `$1,450`. It has no struck-through text, no dimmed paragraphs, and every paragraph has the same pink dashed outline. The component's own comment says the strike-through and the dimming are "the drawing's own (the extension shows only the new text)". Nothing on the page tells the visitor this.

What does match the extension:
- The letter's words, word for word against the extension's seed `rent-letter.pdf` (read with pdf.js): 14 outlined blocks, the bold subject line.
- The bar's labels and icons: "Edit text" (TextCursorInput), "Original font: Georgia" (Type), "Verified" (CircleCheck), as in the extension's `TopBar.tsx`, `ToolOptionsBar.tsx` and `TextEditOptions.tsx`.

A first-time visitor reads the struck-through figure as something Local PDF Studio shows, like a tracked change. That works against the page's own point: the old words are gone from the file.

The strike-through itself was built on purpose: DESIGN.md ("One picture is
drawn instead") records it as "the drawing's addition: the extension replaces
the words and shows no struck-through text", from the owner's answers of
15 December. What DESIGN.md records is not said to the visitor: the caption
and the text alternative do not say it. The decision is the owner's: keep the
mark and say it, or drop it.

## How to reproduce

1. Open http://localhost:4321/ and look at the rent line in the top picture.
2. Compare it with `src/assets/captures/home/edited-letter-with-bar.png`.

## Evidence

- `src/components/EditedLetter.astro` lines 11 to 16 (the comment) and line 61 (`<del>$1,495</del> <ins data-part="mark">$1,450`).
- MANIFEST.md, "home", `edited-letter-with-bar.png`.

## Where to look

`src/components/EditedLetter.astro` (the `del`, `.drawn-edited` and dimmed `.drawn-sheet` colour), the caption and alt in `src/pages/index.astro`. One option is to drop the `del` and keep the coral underline as the mark. Another is to say in the caption that the strike-through and the dimming are the site's own marks. Which one is the owner's call (DECISIONS.md, 2026-12-15: the home top picture is drawn in HTML).
