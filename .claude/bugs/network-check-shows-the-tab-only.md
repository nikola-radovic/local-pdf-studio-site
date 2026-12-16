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

## Fixed on 16 December 2026

Commit: `fix(words): Said the Network check sees the PDF's tab only` on `fix/prelaunch-2`. Released from hold by the owner on 16 December 2026.

| Where | Before | After |
|---|---|---|
| About, description (meta and link-preview text) | "Who makes Local PDF Studio and three ways to check for yourself that your PDFs are never uploaded: go offline, watch the network, read the permissions." (151) | "... go offline, watch the PDF’s tab, read the permissions." (153) |
| About, step 2, first paragraph | "In the tab where the PDF is open, right-click the page and choose **Inspect**, then open the **Network** tab and save the PDF." | the same, then "The panel lists that tab’s requests only, not the extension’s background ones, such as fetching a PDF link you chose to open in it." |
| Home, check 3 | "Right-click the PDF’s page, choose **Inspect**, then **Network**, and save. In that tab, the edited letter at the top and a redacted letter saved with **no request except to the extension’s own files**." | the same, then the sentence above |

Sources: the extension's README line 87 ("The background service worker fetches the bytes with the user's own cookies", for a PDF link opened in the extension) and PRIVACY.md section 2 ("The only requests it can make are ones you trigger yourself — opening a PDF link or clipping an image"); "such as" claims no full list. "Worker" is a developer's word the site does not use, so the sentence says "background". No place to see the worker's requests was tried, so none is named.

Tests: new, `tests/about-page.test.ts` "says the panel lists the PDF tab’s requests only..." and `tests/home-page.test.ts` "says check 3 sees the PDF tab’s requests only"; both failed before the change. Changed, `tests/about-page.test.ts` "carries the title, description and headline of the plan": old `toBe('... go offline, watch the network, read the permissions.')`, new `toBe('... go offline, watch the PDF’s tab, read the permissions.')`.

Figures: every width 320 to 1440 px, both roots: home's three checks and About's three checks hold their text inside the card, no sideways scroll; the cards' foot names stay level at their bottoms (the third, two lines, shares the bottom edge: 2645.5 px for all three at 1300 px). Home's check cards grew from 372.0 to 446.3 px at 1300 px, 16 px root. The link previews draw the headline and a sheet, not the description: not remade.
