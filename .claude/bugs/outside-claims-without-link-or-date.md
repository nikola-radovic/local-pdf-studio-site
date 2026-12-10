# Claims about other products are made with no link and no date

## What was seen

Seven sentences say something about another product or body without a link to
the page that says so and without the day it was read. Each was read on its
maker's page on 10 December 2026 and holds today, so nothing here is false; the
rule is that such a claim is dated or left out.

| Page | Block | Sentence | Read today on |
|---|---|---|---|
| Every job page, the home page and About (install note shown to Firefox and Safari) | `InstallButton` | "Needs Chrome, Edge or Brave on a computer." | Microsoft's Edge help: "Add an extension to Microsoft Edge from the Chrome Web Store"; brave.com/learn: "any extension found in the Chrome Web Store will also work in Brave". Brave's own help article refused automated reading (403). The extension's README, policy and store-listing draft never name Edge, and no run in MANIFEST.md used Edge or Brave. |
| / (home) | What else it does | "with Chrome's own on-device translator (Chrome 138 and later)" | developer.chrome.com/docs/ai/translator-api: "from Chrome 138" |
| / (home) | Why it stays on your computer, check 1 | "a language pack the first time you translate into that language, and Chrome's built-in model the first time you use Ask this document. After that, both work offline too." | Chrome's Translator and Prompt API pages confirm on-demand packs and the model; the Translator page does not say translation works offline afterwards. |
| /about/ | Could this change? | "A new version reaches your Chrome only through the Chrome Web Store" | developer.chrome.com, extensions update lifecycle (true except where an enterprise policy sets `override_update_url`) |
| /compress-pdf-for-canada-visa/ | Step 5 | "this route was not tried on IRCC's portal, which needs an account" | IRCC help answer 1123 ("documents I upload to my account") |
| /privacy/ | This website | "... from Umami's servers, and the script sends each count back to them." | cloud.umami.is/script.js posts to gateway.umami.is/api/send |
| /clean-up-scanned-pdf/ | Limits | "A fax sent at standard resolution is 98 dots per inch down the page." | not read in this audit; the page gives no source |

The install note is the main one: it is on every page with a store button,
names two products, and has nothing behind it in the extension's own records
for Edge. Its text is DESIGN.md's ("The install button") and DECISIONS.md's
(2026-12-09, install), so the wording is the owner's to change.

Found by the pre-launch audit, 10 December 2026.

## How to reproduce

1. `grep -rn "Needs Chrome, Edge or Brave" src DESIGN.md`
2. `grep -n "Chrome 138\|work offline too" src/pages/index.astro`
3. `grep -rn "98 dots per inch\|which needs an account\|only through the Chrome Web Store" src/pages`

## Evidence

The table above; the pages were read on 10 December 2026 (Edge help and
brave.com/learn by plain request, Chrome's pages, IRCC 1123 dated 2026-11-30,
Umami's script).

## Rule it breaks

CLAUDE.md, "Rules for the words": "Anything said about another product is read
on its own page that day and dated, or left out."

## Where to look

`src/components/InstallButton.astro` line 29 (and DESIGN.md, "The install
button"); `src/pages/index.astro`; `src/pages/about/index.astro`;
`src/pages/compress-pdf-for-canada-visa/index.astro`;
`src/pages/clean-up-scanned-pdf/index.astro`; the privacy page's "This website"
text in `src/pages/privacy/index.astro` (outside the copied policy). The
existing pattern is a linked guide with "read on <date>" (About step 2, home
check 3).
