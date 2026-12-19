# The footer says every page was checked on 9 December, including five written on 10 December

## What was seen

Every page's footer reads "Version 1.6.1, pages checked on 9 December 2026."
Five live pages were published on 10 December 2026 and checked against the
extension that day:

| Page | `published` in the registry | Article `datePublished` |
|---|---|---|
| /compress-pdf-for-canada-visa/ | 2026-12-10 | 2026-12-10 |
| /clean-up-scanned-pdf/ | 2026-12-10 | 2026-12-10 |
| /remove-personal-information-from-pdf/ | 2026-12-10 | 2026-12-10 |
| /about/ | none (an info page; its commit is dated 2026-12-10) | none |
| /privacy/ | none (an info page; its commit is dated 2026-12-10) | none |

So on those pages the footer states a check day before the page existed.
DECISIONS.md (2026-12-10, registry) kept `checkedOn` at 2026-12-09 because the
older pages were not checked again that day; that reason holds for the older
pages, not for the footer line on the newer ones.

This pre-launch audit read every live page's product sentences against the
README of version 1.6.1 on 10 December 2026. Once the fact tickets from it are
fixed, every page will have been checked on one later day, and one date can be
true for all of them.

Found by the pre-launch audit, 10 December 2026.

## How to reproduce

1. `npm run build`
2. `grep -o "pages checked on[^.]*" dist/compress-pdf-for-canada-visa/index.html`
3. `grep -n "published: '2026-12-10'" src/config/pages.ts`

## Evidence

`src/config/site.ts` line 27, `checkedOn: '2026-12-09'`; `src/config/pages.ts`
lines 160, 181 and 202, `published: '2026-12-10'`.

## Rule it breaks

CLAUDE.md, "Rules for the words": every sentence about the product is checked
against the README or a real run; the footer's date is such a statement.

## Where to look

`src/config/site.ts` (`extension.checkedOn`), and DECISIONS.md's line for the
rule. The owner decides: move `checkedOn` to the day the last fact ticket is
fixed and every page is read again, or let the footer give each page its own
day.

## Decided, 14 December 2026

The owner chose to wait. `checkedOn` moves once these fact tickets are fixed
and one run has then read every live page against the README:

- compress-claims-drop-readme-qualifiers
- network-check-shows-the-tab-only
- copied-policy-differs-from-chrome-and-the-extension (the extension's own
  PRIVACY.md first)

On 14 December, at main f005692, each still matched its own reproduction
greps. For the policy that is items 1 and 2: "about 4 GB" and "read data on
the sites you visit". The run that reads the pages sets `checkedOn` to its own
day. Rejected: setting 10 December now (the audit found false
sentences that day) and a day per page (a new registry field on info pages).

The same value sets each job page's Article `dateModified`
(`max(checkedOn, published)`, `src/layouts/JobPageLayout.astro` line 48). It
reads 2026-12-09 on Fill, Redact and Edit text and 2026-12-10 on the other
three. All six were edited through 13 December. A `checkedOn` on or after the
last edit corrects both.

Repro: `.claude/repro/footer-check-date.sh` exits 1 while a live page's footer
gives a day before the page first existed (the registry's `published`, or the
page file's first commit). On f005692 it failed on 5 of 9 live pages.

## Fixed on 19 December 2026

Commit: `fix(config): Moved the pages' check day to 19 December 2026` on `fix/release-1-7-0`.

`site.extension.checkedOn` is 2026-12-19, the owner's answer for this run: the day the run read every live page against the extension's release 1.7.0 (README.md and PRIVACY.md), after the last change. The three fact tickets the 14 December choice waited on are fixed: compress-claims-drop-readme-qualifiers and network-check-shows-the-tab-only on 16 December, and copied-policy-differs-from-chrome-and-the-extension today, from the extension's PRIVACY.md at `69dc007`. That copy was the last change to the pages' words. After it the run read About's and the privacy page's own text against it; the seven other pages build as they did when the run read every live page against README 1.7.0 earlier today, and none of them names either corrected Chrome statement.

Before (`.claude/repro/footer-check-date.sh` on this branch, `checkedOn` 2026-12-09): exit 1, "5 of 9 live pages give a check day before the page existed" (Compress, Clean up and Remove personal information, published 2026-12-10; About and Privacy, first committed 2026-12-10), each footer reading "pages checked on 9 December 2026". After: exit 0, "0 of 9", each footer (and the 404 page's) reading "Version 1.7.0, pages checked on 19 December 2026."

| Job page | `datePublished` | `dateModified` before | after |
|---|---|---|---|
| Fill, Redact, Edit text | 2026-12-09 | 2026-12-09 | 2026-12-19 |
| Compress, Clean up, Remove personal information | 2026-12-10 | 2026-12-10 | 2026-12-19 |

Regression test: `tests/check-date.test.ts` (new, two checks). Before the change the first, the repro's rule against the suite's build, failed for this ticket's reason on the same five pages; the second, each job page's `dateModified` the later of `checkedOn` and `published`, held already, as the layout computes it. Suite: 27 files, 517 passed, 3 skipped (the counter-off checks).

Figures (agent-browser 0.34.0, an iframe resized at every pixel from 320 to 1440 px on Home, Redact and About, both roots, the store-button state; real resizes at the 20 px root at 13 widths from 320 to 1440 px matched it): the footer's check line, one character longer, takes two lines from 320 to 352 px and from 768 to 1056 px at the 16 px root (was 320 to 346 and 768 to 1039), and from 320 to 440 px and 960 to 1321 px at the 20 px root (was 320 to 433 and 960 to 1299); its longest line is 49 characters (was 48). The date stays on one line at every width. At every width and both roots: no sideways scroll, no line past its edge, and in the Get it list and the footer's three columns no item over another and nothing outside its own box.
