# Home check 3: the right-click and Inspect step has no source, and "the Local PDF Studio page" is ambiguous

## What was seen

On the home page, "Why it stays on your computer", check 3 reads: "Right-click
the Local PDF Studio page, choose **Inspect**, then the **Network** tab, and
save a PDF. The panel lists requests only while it is open (Chrome's guide to
the Network panel, read on 9 December 2026)."

1. The linked guide is Chrome's Network panel guide. It opens DevTools with
   Control+Shift+J and has no right-click or Inspect step. The Inspect step is
   on Chrome's "Open Chrome DevTools" page, which the source comment above it
   names (`src/pages/index.astro` lines 37 to 40) and About links in its step 2;
   the home page does not link it.
2. "Right-click the Local PDF Studio page" can be read as the website page the
   visitor is reading (this site is also Local PDF Studio). About says it
   plainly: "In the tab where the PDF is open, right-click the page".

Found by the pre-launch audit (the outside-claims read and the
writing-guidelines review), 10 December 2026.

## How to reproduce

1. `sed -n '148,156p' src/pages/index.astro`
2. Open https://developer.chrome.com/docs/devtools/network and search the page
   for "Inspect": no right-click step.
3. `grep -n "CHROME.open\|In the tab where the PDF is open" src/pages/about/index.astro`

## Evidence

Chrome's Network guide, read on 10 December 2026; the About page links both
guides with one read-on date.

## Rule it breaks

CLAUDE.md, "Rules for the words": anything said about another product is read
on its own page that day and dated, or left out (the Inspect step about Chrome
has no page behind it here). The ambiguity is a writing-guideline finding
("define every term"), not a written rule.

## Where to look

`src/pages/index.astro` check 3, and the constants above it (`CHROME_NETWORK`,
`CHROME_READ_ON`). About's step 2 is the model. The "tab only" gap of this
check is a separate ticket: `network-check-shows-the-tab-only.md`.
