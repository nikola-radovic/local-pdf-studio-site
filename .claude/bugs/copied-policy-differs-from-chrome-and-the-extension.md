# The copied privacy policy: two Chrome statements that no longer hold, and an address the extension's policy does not give

## What was seen

The privacy page copies the extension's PRIVACY.md word for word inside
`data-verbatim`, so its word rules do not read it. Read against today's pages,
the copy has four problems; three of them must be fixed in the extension's own
PRIVACY.md first and then copied again.

1. **"about 4 GB"** (section 3.2, Ask this document): "The first time you ask,
   **Chrome** may download its built-in model, about 4 GB, from Google." Chrome's
   Prompt API page, read on 10 December 2026, gives no size: "Gemini Nano's
   exact size may vary as the browser updates the model. To determine the
   current size, visit chrome://on-device-internals." It asks for at least
   22 GB of free space. No public page read today gives 4 GB.
2. **"read data on the sites you visit"** (section 3.1, Use Studio for all
   PDFs): Chrome's warning for access to all sites, in Chrome's list of
   permission warnings read on 10 December 2026, is "Read and change all your
   data on all websites." The policy leaves out "change", which is the part a
   reader would want to know before granting it.
3. **The published address.** The page says "Published at:
   https://localpdfstudio.com/privacy/" and, in section 9, "This policy is
   published at https://localpdfstudio.com/privacy/". The extension's current
   PRIVACY.md (lines 5 and 147, version 1.6.1) gives
   https://nikola-radovic.github.io/local-pdf-studio/, and nothing in the
   extension names localpdfstudio.com. The change is the owner's choice
   (DECISIONS.md, 2026-12-10, feature/privacy-page), but it holds only once the
   extension's own policy, and the store listing's privacy link, give this
   address. The store listing, read on 10 December 2026, still links the
   github.io address. About's "Could this change?" ("the new version is published at the
   same address, this site's privacy page") depends on the same step.
4. **"word for word"**: the privacy page's description ("The privacy policy of
   the Local PDF Studio Chrome extension, word for word") is true except at the
   two addresses of item 3. It becomes true when item 3 is done in the
   extension.

Found by the pre-launch audit, 10 December 2026.

## How to reproduce

1. `grep -n "about 4 GB\|read data on the sites you visit\|github.io" src/policy/PRIVACY.md`
   (lines 95, 64, 5 and 147).
2. Open https://developer.chrome.com/docs/ai/prompt-api and search for "GB".
3. Open https://developer.chrome.com/docs/extensions/reference/permissions-list
   and find the warning for all-sites host access.

## Evidence

The quotations above, read on 10 December 2026. `src/policy/source.ts` line 18
records the old address as `publishedAt`; `src/lib/policy.ts` lines 118 to 127
swap it on purpose.

## Rule it breaks

CLAUDE.md, "Rules for the words": every sentence about the product is checked
against the README or a real run, and anything said about another product is
read on its own page that day. Copied text is exempt from the word rules, not
from being true.

## Where to look

The extension's PRIVACY.md (outside this repository): fix items 1 and 2, give
the new address (item 3), and update the store listing's privacy link. Then
copy it again into `src/policy/PRIVACY.md`, update `src/policy/source.ts`, and
remove the address swap in `src/lib/policy.ts` if it is no longer needed. The
privacy page's test (`tests/privacy-page.test.ts`) pins the old address and
the "4 GB" figure, so it changes with the copy. DEPLOY.md has no step for the
store's privacy link yet.

## Fixed on 19 December 2026

Commit: `fix(privacy): Copied the corrected policy and dropped the address swap` on `fix/release-1-7-0`.

The extension's main is at `69dc007` ("docs(privacy): Corrected two Chrome statements and the policy date"), whose parent is the 1.7.0 release commit `199fdbc`. Its PRIVACY.md (19,263 bytes) is now `src/policy/PRIVACY.md`, byte for byte, and `src/policy/source.ts` records its commit, its SHA-256, `lastUpdated` 2026-12-19, `copiedOn` 2026-12-19, and `publishedAt` https://localpdfstudio.com/privacy/, the address the copy gives itself on lines 5 and 147. With nothing left to swap, `moveAddress` and `PUBLISHED_AT_LINKS` are gone from `src/lib/policy.ts`, and `PolicyText.astro` passes only the title. The store listing's privacy link, read on 19 December 2026, is https://localpdfstudio.com/privacy/.

Before, on a fresh build: the ticket's step 1 found lines 5, 64, 95 and 147; the built /privacy/ showed "about 4 GB" once, "read data on the sites you visit" once, localpdfstudio.com/privacy/ twice through the swap, "Last updated: 2026-12-08", and section 3's seven languages; About read "last updated on 8 December 2026" and quoted the seven. After: step 1 finds no line; /privacy/ shows "Read and change all your data on all websites" once, "22 GB" once, "about 4 GB" nowhere, the address twice from the copy itself, and "Last updated: 2026-12-19"; About reads "last updated on 19 December 2026", and both pages quote "English, Spanish, Portuguese, French, German, Italian, Russian, and Serbian in Latin and Cyrillic". No other page's own text names either statement.

| Item | The copy, 1.6.1 (`c4a956c`) | The copy now (`69dc007`) | Read on 19 December 2026 |
|---|---|---|---|
| 1, line 95 | "may download its built-in model, about 4 GB, from Google." | "may download its built-in model from Google. Its exact size may vary as Chrome updates the model; to determine the current size, visit `chrome://on-device-internals`. Chrome requires at least 22 GB of free space on the volume that contains your Chrome profile." | Prompt API (last updated 21 October 2026): "The exact size may vary as the browser updates the model. To determine the current size, visit chrome://on-device-internals"; "At least 22 GB of free space on the volume that contains your Chrome profile" |
| 2, line 64 | "permission to read data on the sites you visit (`<all_urls>`)" | "permission to "Read and change all your data on all websites" (`<all_urls>`)" | Permissions list (last updated 9 September 2026): the warning "Read and change all your data on all websites", given there for five permissions (debugger, pageCapture, proxy, tabCapture, webAuthenticationProxy); the page has no row for host access |
| 3, lines 5 and 147 | https://nikola-radovic.github.io/local-pdf-studio/ | https://localpdfstudio.com/privacy/ | the store listing's privacy link |
| 4 | the description's "word for word" held except at item 3 | holds: the page shows every word of the copy in order, its address included | |

Regression test: `tests/privacy-page.test.ts`. Before the fix, five checks failed for this ticket's reason: the record's `publishedAt` named the old address, the copy gave "about 4 GB", it gave "read data on the sites you visit", the word-for-word compare left the copy at its 14th word (the address), and the copy's figures read 4 GB where 22 GB now stands. The compare no longer replaces the address first, and the check that the old address appears nowhere on the page is unchanged. `chrome://on-device-internals` has 28 characters, over the 20 that `keepUnits` keeps whole, so the test holds it breakable.

Figures (agent-browser 0.34.0, an iframe resized at every pixel from 320 to 1440 px, both roots, the store-button state; real resizes at the 20 px root at 320, 390, 449, 450, 599, 600, 959, 960, 1199, 1200 and 1440 px matched it on both pages):

| Block | Lines, 16 px root | Lines, 20 px root | Longest line, 768 to 1440 px | Limit |
|---|---|---|---|---|
| /privacy/, the Last updated card | 2 (was 2) | 2 (was 2) | 13 | none (a card) |
| /privacy/, section 3's opening | 12 to 38 (was 11 to 37) | 12 to 51 (was 11 to 50) | 125 (was 125) | none (the policy, full width) |
| /privacy/, 3.1's first item | 3 to 8 (was 2 to 7) | 3 to 10 (was 2 to 9) | 116 (was 118) | none |
| /privacy/, 3.4's first item | 6 to 20 (was 4 to 13) | 6 to 27 (was 4 to 19) | 118 (was 117) | none |
| About, section 3's quote, its text recognition paragraph | 3 to 13 (was 3 to 12) | 4 to 16 (was 3 to 16) | 142 at 16 px, 136 at 20 px (was 141, 134) | none (full width, the owner's choice) |
| About, Could this change? | 5 to 9 (was 5 to 9) | 5 to 13 (was 5 to 13) | 66 (was 66); capacity 63 | capacity 60 to 70, no line over 70 |

At every width and both roots: no sideways scroll on either page, no line past its container's edge, and in the dates cards, the 3.1 and 3.4 lists and About's quote no item over another and nothing outside its own box. "22 GB", the card's 2026-12-19 and About's "19 December 2026" each stay on one line. About's inline styles now list the check cards' rules after the policy's, as PolicyText no longer imports `source.ts`; a computed-style comparison of About's 263 elements and their `::before`, `::after` and `::marker` (1,052 rows), before and after, at 40 widths at the 16 px root and 38 at the 20 px root, found only `grid-template-rows` changed, on the three boxes that hold the quote, which is one line taller. Suite: 26 files, 515 passed, 3 skipped (the counter-off checks).

Held: `chrome://on-device-internals` takes two lines on 542 widths at the 16 px root and 397 at the 20 px root, among them 320 and 1440 px at both roots and 390 px at the 20 px root. Read at every width, it breaks only at a hyphen ("chrome://on-|device-internals" on 147 and 205 widths, "chrome://on-device-|internals" on 395 and 192), where CLAUDE.md's measure table wants no break inside a code address. Keeping it whole would take a wrapping rule for the copy's code, a layout change left to the owner. DEPLOY.md still has no step for the store listing's privacy link. Not seen today: the prompt Chrome itself shows when the switch asks for `<all_urls>`.
