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
