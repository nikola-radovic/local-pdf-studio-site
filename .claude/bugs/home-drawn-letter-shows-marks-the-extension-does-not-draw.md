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

## Fixed on 16 December 2026

Commit: `fix(home): Dropped the struck-through old rent from the drawing` on `fix/prelaunch-2`.

What changed, by the owner's answer of 16 December 2026: `EditedLetter.astro` no longer draws `<del>$1,495</del>` or its line-through style; the rent paragraph reads "The monthly rent for the new term will be $1,450, ...", the new rent still in its coral underline (the mark, "Edited" hidden). The caption and the text alternative are unchanged, word for word. DESIGN.md's Pictures sentence and the Colour paragraph, and the component's and tokens.css's comments, no longer name the old rent. Every other paragraph stays dimmed (the drawing's one addition, recorded in the component's comment).

Test: `tests/home-page.test.ts`, the drawing check. Old assertion: `expect(text(drawing?.querySelector('del')), 'the old rent, struck through').toBe('$1,495')`. New: no `del`, `s` or `strike` in the drawing, no "$1,495" in its text, and no `line-through` in `EditedLetter.astro`. Before the fix it failed on the `del` element.

Figures: before, the rent line held "$1,495" struck through (one `del`, #8a8577 on white, 3.68). After, no struck-through text; the swept build (every width 320 to 1440 px, both roots, light and dark) shows no overflow, no sideways scroll and the rent mark on one line at every width. The date breaks it found are the next ticket's.
