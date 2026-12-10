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
