# The extension's main branch now contradicts the pages' OCR and scan-editing sentences while still calling itself 1.6.1

Severity: low
Found: 16 December 2026, second pre-launch audit (facts)
Rule: "Every sentence about the product is checked against the extension's README or a real run." (CLAUDE.md, Rules for the words)

## What was seen

The pages, and the copied policy (`src/policy/PRIVACY.md`), match the extension's README and PRIVACY.md at version 1.6.1. That is the version the Chrome Web Store shows (read on 16 December 2026: "Version 1.6.1, Updated December 8, 2026").

On 15 December 2026 the extension's `main` changed. It still says `"version": "1.6.1"` in both `package.json` and `public/manifest.json`:
- `0c6f886` (OCR): text recognition reads nine languages (adds Serbian (Latin) and Serbian (Cyrillic)). Its README now says "Edit text reads a scanned page in the same Document language", where 1.6.1 said "Edit text's scanned-page reading stays English". PRIVACY.md section 3 lists the new languages, but its "Last updated" stays 2026-12-08.
- `cf2b2f1` (Edit text): Chrome-printed Type 3 text can now be edited. 1.6.1 listed "Type3" as not editable.

When a version built from this `main` ships, these sentences become false:
- Home, What it does not do: "Text recognition reads English, Spanish, Portuguese, French, German, Italian and Russian".
- Home, What else it does: "in seven languages".
- Edit text, step 1: "On a scanned page, it reads English only".
- Edit text, Limits heading "Scans are edited in English only." and its text ("reads English only ... reads seven languages").
- Edit text, Question: "Yes, if its text is English. Edit text reads a scanned page ... with English text recognition (OCR)".
- Clean up, Limits: "Text is recognized in seven languages: ..."
- Clean up, Question: "It reads the seven languages listed under Limits."
- About and /privacy/: the copied section 3 lists seven languages. Today it is word for word the 1.6.1 PRIVACY.md, but it differs from `main`'s.

The new runs of 15 and 16 December (reference-letter, lease-letter, notice-scan-full, garden-proposal-full) used the extension built from `main` at `95fad01`, which holds these changes. MANIFEST.md calls that build "version 1.6.1". The notice run's Language list held nine languages ("The pages keep the seven of the README for version 1.6.1").

The figures the pages quote from those runs were checked here and do not depend on the changes:
- `lease-letter.pdf`'s fonts are CIDFontType2 (TrueType), not Type 3.
- The OCR runs were in English.

The footer's "Version 1.6.1" now names two different builds, though: the store's of 8 December and the one the new figures came from.

## How to reproduce

1. In the extension's repository: `git log --since=2026-12-09 --format='%h %ad %s' --date=short -- README.md PRIVACY.md`
2. `git diff c4a956c 95fad01 -- README.md PRIVACY.md`
3. `grep -rn "seven languages\|English only\|if its text is English" src/pages`

## Evidence

The extension's README at `c4a956c` line 66 ("stays English") against `95fad01` line 66 ("reads a scanned page in the same Document language"). Seed font types were read from `scripts/seeds/lease-letter.pdf`'s font dictionaries.

## Where to look

The sentences above, `src/policy/PRIVACY.md` (copy it again once the extension's own "Last updated" moves), `src/config/site.ts` (`version`, `checkedOn`). Do this together with `footer-check-date-predates-pages-published-later`. Until the next release ships, the pages are right for the store's 1.6.1.
