# Code and keyboard text is not kept from page translation

## What was seen

None of the 63 `code` and `kbd` elements on seven pages carries
`translate="no"`; `el.translate` is `true` for every one: / 1 of 1, /about/ 12
of 12, /privacy/ 33 of 33, /fill-pdf-forms-from-excel/ 11 of 11,
/redact-pdf-without-adobe/ 2 of 2, /remove-personal-information-from-pdf/ 3 of
3, /clean-up-scanned-pdf/ 1 of 1.

Some of them are values the reader must type or see exactly:

- /fill-pdf-forms-from-excel/ line 188 and 209: `Yes` (a check box takes a
  cell "only when it reads exactly as the form names the choice"), `yes`,
  `TRUE`, `x`, `1`; file names `tenants.csv`, `name (1).pdf`,
  `key-receipt row 2.pdf`.
- /clean-up-scanned-pdf/ line 118: the search word `boiler`.
- /redact-pdf-without-adobe/ lines 66 and 189: `jordan.ellis@mail.example`.
- /remove-personal-information-from-pdf/ lines 134, 160 and 243:
  `<name>-clean.pdf`, `-clean.pdf`.
- /privacy/: four of the extension's own menu paths in `kbd` (`Settings →
  Editor` twice, `Settings → Browser`, `Settings → Editor → "Offer to
  translate"`); the fifth, `Chrome settings → AI → On-device AI`, is Chrome's
  own and Chrome translates its menus.

If Chrome's page translation renders `Yes` as "Sí" or "Oui", the fill page
tells a translated reader to type a value the extension refuses. That effect is
inferred: Chrome's page translation was not run in this audit (it needs a
language download in the automation browser).

Found by the web-design-guidelines review, 10 December 2026. Guideline only:
CLAUDE.md's control-name rule covers `Control` and `Words`, and DESIGN.md gives
the reason ("the extension's menus are in English only").

## How to reproduce

1. `npm run build && npm run preview`
2. Open http://localhost:4321/fill-pdf-forms-from-excel/ in Chrome.
3. In the console:
   `[...document.querySelectorAll('main code, main kbd')].filter(e=>e.translate).length`
   gives 11 (every one).

## Evidence

The counts above, read on 10 December 2026.

## Rule it breaks

Web Interface Guidelines (vercel-labs): "Brand names, code tokens, identifiers:
wrap with `translate="no"`". Guideline only.

## Where to look

The `<code>` elements in `src/pages/*/index.astro`, and `src/lib/policy.ts`
(line 132 writes the policy's `kbd`; the Markdown processor writes its `code`).
Adding the attribute changes no copied word. Leave Chrome's own menu path
translatable if the owner agrees.
