# The extension's quoted messages are open to page translation

## What was seen

Words the extension shows on screen, quoted on the pages as plain text, carry
no `translate="no"`, though DESIGN.md gives the reason to keep the extension's
words: "its menus are in English only". They are not control names, so
`<Control>` does not hold them, and not code, so the `code-text` rule (13
December 2026) does not either. Among them:

- /clean-up-scanned-pdf/ (`src/pages/clean-up-scanned-pdf/index.astro:104`):
  the dialog's “Recognized text on 1 page · 136 words” and “Cleaned 1 scanned
  page”.
- /remove-personal-information-from-pdf/
  (`src/pages/remove-personal-information-from-pdf/index.astro:107`, `:214`,
  `:230`): “Whole file”, “Not set”, “Under a box”.
- /compress-pdf-for-canada-visa/ (`src/pages/compress-pdf-for-canada-visa/index.astro:106`
  and `:114`): the Save menu's “About 1.4 MB, under 2 MB (now 5 MB)”.
- /privacy/ and About's quoted section, in the copied policy (`data-verbatim`):
  “Use Studio for all PDFs” (3 times), “Use my installed fonts” (2), “Open side
  reader”, “Append image as page”, “Fit a PDF for an upload on this page”,
  and in bold, **Fill from my details** and **Put it in the upload field**.
  `control-name` never reads them: `textNodesOf` (`tests/lib/site-rules.ts`)
  skips copied text (`NOT_WORDS`), and these names are not in
  `CONTROL_NAMES`.

Alt text and `aria-label` text that holds exact values
(`jordan.ellis@mail.example`, `tenants.csv`, `Yes`) cannot be kept in part:
`translate="no"` applies to a whole element, its attributes included. Whether
Chrome's page translation rewrites alt text was not checked.

Found by the review of the code-and-kbd-not-kept-from-translation fix, 13
December 2026, and read again in the source and in `dist/` that day.

## A decision for the owner first

A translated message can help a reader understand what happened, or send them
looking for words the extension does not show. Decide which, per kind:

1. Keep every quoted message of the extension's (a `<Message>` part, or
   `translate="no"` on the quote), held by a suite rule over a list such as
   `CONTROL_NAMES`.
2. Keep only the names a reader looks for on screen (the setting names in the
   policy, the row labels), and let a sentence-long message translate.
3. Leave them all to translation, and say so in DESIGN.md.

## How to reproduce

1. `npm run build && npm run preview`
2. Open http://localhost:4321/clean-up-scanned-pdf/ in Chrome.
3. In the console, for the step's paragraph that quotes the dialog:
   `[...document.querySelectorAll('main p')].find(p => p.textContent.includes('Recognized text')).translate`
   gives `true`.

## Evidence

The lines above, read on 13 December 2026 at commit 91faa5e. The policy's
quoted names were counted in `dist/privacy/index.html`.

## Rule it breaks

DESIGN.md's reason for `translate="no"` ("its menus are in English only"),
which today the pages apply to control names, the product's name and code.
Web Interface Guidelines (vercel-labs): "Brand names, code tokens,
identifiers: wrap with `translate="no"`". Guideline only.

## Where to look

The quoting sentences in `src/pages/*/index.astro`; `src/lib/policy.ts`, which
marks the copied policy's other words (`markMenuPaths` is the pattern for
marking exact names); `src/lib/words.ts` and `tests/lib/site-rules.ts`
(`control-name`) for a rule that would hold them.
