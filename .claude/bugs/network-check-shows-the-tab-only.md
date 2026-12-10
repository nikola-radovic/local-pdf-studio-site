# The "watch the network" check sees the PDF's tab only, and the pages do not say so

## What was seen

Two pages tell the visitor to prove nothing is uploaded by watching Chrome's
Network panel in the PDF's tab. That panel lists the tab's requests only. The
extension's background service worker makes its own requests (README line 87:
the opt-in takeover of .pdf links), and those do not appear there. The site's
own runs say so of themselves ("The log covered that tab only", MANIFEST.md
lines 93 to 94: "The log covers that tab only, not the extension's service
worker"), but the visitor's own check is presented as complete.

| Page | Block | Sentence |
|---|---|---|
| /about/ | Description (meta, link preview) | "three ways to check for yourself that your PDFs are never uploaded: go offline, watch the network, read the permissions" |
| /about/ | Step 2, "Watch the Network panel while you save." | "In the tab where the PDF is open, right-click the page and choose **Inspect**, then open the **Network** tab and save the PDF." Nothing says what the panel does not show. |
| / (home) | "Why it stays on your computer", check 3 | "Right-click the Local PDF Studio page, choose **Inspect**, then the **Network** tab, and save a PDF." Same gap. |

Found by the pre-launch audit, 10 December 2026.

## How to reproduce

1. `grep -n "The log covered that tab only" src/pages/about/index.astro` (line 114: said of the site's runs only).
2. `sed -n '90,95p' src/assets/captures/MANIFEST.md`
3. Read the extension's README, line 87: "The background service worker
   fetches the bytes with the user's own cookies". That request is the
   worker's, not the tab's. (Where Chrome shows a worker's requests was not
   tried in this audit; try it before the page names a place.)

## Evidence

MANIFEST.md lines 93 to 94 (quoted above) and the extension's README line 87.

## Rule it breaks

CLAUDE.md, "Rules for the words": a page promises nothing the extension does
not do; the About description promises a check that is partial.

## Where to look

`src/pages/about/index.astro` step 2 and `src/config/pages.ts` (about's
description, at most 155 characters); `src/pages/index.astro` check 3. Either
say what the tab's panel covers, or add a second place to look for the
worker's requests (only after trying it in a real run and recording it in
MANIFEST.md).
