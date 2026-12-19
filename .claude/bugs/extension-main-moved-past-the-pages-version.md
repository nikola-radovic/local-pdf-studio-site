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

## Fixed on 19 December 2026

Commit: `fix(words): Described release 1.7.0's languages and scan reading` on `fix/release-1-7-0`.

The store has served 1.7.0 since 17 December 2026 ("Version 1.7.0, Updated December 17, 2026", read on 19 December). Its release commits are `c4a956c` (1.6.1) and `199fdbc` (1.7.0); between them README.md changed lines 53 and 66, and PRIVACY.md its address and section 3's language list. In the extension, `git diff --stat 95fad01 HEAD -- src` shows one change, the privacy address in `SettingsDialog.tsx`, so the 15 December captures used 1.7.0's code.

Before, on a fresh build: the ticket's step 3, run on the built HTML, found nine sentences on three pages (Home 2, Edit text 5, Clean up 2: "seven languages" four times, "reads English only" twice, "edited in English only", "if its text is English", "English text recognition"), and every page's footer read "Version 1.6.1". After: none, and "Version 1.7.0".

| Where | Before | After | 1.7.0 line |
|---|---|---|---|
| Home, What else it does | "Text recognition (OCR): make a scanned page searchable, in seven languages" | "Text recognition (OCR): make a scanned page searchable, in eight languages, with Serbian in Latin or Cyrillic letters" | README 66 |
| Home, What it does not do | "Text recognition reads English, Spanish, Portuguese, French, German, Italian and Russian; text in other scripts, ..." | "Text recognition reads English, Spanish, Portuguese, French, German, Italian, Russian and Serbian; text in other scripts, ..." | README 66 |
| Edit text, step 1 | "On a scanned page, it reads English only, and outlines the scan line by line." | "On a scanned page, it reads the language set in **Recognize text**, and outlines the scan line by line." | README 53 |
| Edit text, Limits heading | "Scans are edited in English only." | "Scans are edited in eight languages." | README 66 |
| Edit text, Limits text | "On a scanned page, **Edit text** reads English only, though **Recognize text**, which makes a scan searchable, reads seven languages." | "On a scanned page, **Edit text** reads the language set in **Recognize text**, which makes a scan searchable in eight languages, with Serbian in Latin or Cyrillic letters." | README 53, 66 |
| Edit text, Can I edit a scanned PDF? | "Yes, if its text is English. **Edit text** reads a scanned page on your computer with English text recognition (OCR) and outlines each line." | "Yes, in eight languages (see Limits). **Edit text** reads a scanned page on your computer with text recognition (OCR) in the language set in **Recognize text**, and outlines each line." | README 53, 66 |
| Clean up, Limits | "Text is recognized in seven languages: English, Spanish, Portuguese, French, German, Italian and Russian." | "Text is recognized in eight languages: English, Spanish, Portuguese, French, German, Italian, Russian and Serbian in Latin or Cyrillic letters." | README 66 |
| Clean up, Does it make the scan searchable? | "It reads the seven languages listed under Limits." | "It reads the eight languages listed under Limits." | README 66 |
| Footer of every page; Home's `softwareVersion` | "Version 1.6.1" | "Version 1.7.0" | `public/manifest.json` |

The dialog shows the language field as "Language" ("Document language" is only its screen-reader name), so the pages say "the language set in **Recognize text**". The Type 3 change (README 53) leaves the Edit text lead and font answers true: Chrome-printed Type 3 text "has no glyphs to reuse", and the extension counts each of its letters missing, so a look-alike is used and the letters are named. MANIFEST.md: the edit-text, redact, clean-scan and remove-personal-info entries each gain "`95fad01` was released as 1.7.0, with no change to `src/` but the privacy address."; no figure changed. The three pages' header comments name README 1.7.0. About and /privacy/ still quote section 3's seven languages in this commit: `copied-policy-differs-from-chrome-and-the-extension` copies the policy again.

Regression test: `tests/extension-version.test.ts` (new, seven checks). Before the change six failed for this ticket's reason (the version, four "seven languages" places, two lists without Serbian, four English-only scan sentences, Edit text's three places, four manifest entries without the line); the seventh, "eight" only beside Serbian's alphabets or a pointer to Limits, had nothing to hold yet. `tests/edit-text-page.test.ts` (three checks), `tests/writing-review.test.ts` (E5) and `tests/clean-scan-page.test.ts` (the languages limit) pinned the 1.6.1 sentences and now pin 1.7.0's.

Figures (agent-browser 0.34.0, an iframe resized at every pixel from 320 to 1440 px, both roots, the store-button state; real resizes at the 20 px root at 320, 449, 450, 599, 600, 959, 960, 1199, 1200 and 1440 px matched it):

| Block | Lines, 16 px root | Lines, 20 px root | Longest line, 768 to 1440 px | Limit |
|---|---|---|---|---|
| Home, the text recognition row | 2 to 4 (was 2 to 3) | 2 to 7 (was 2 to 5) | 58 (was 58); capacity 63 | under 70 |
| Home, the languages card | 5 to 7 (was 5 to 7; one more at 72 widths) | 5 to 10 (was 5 to 9) | 44 (was 47); capacity 41 to 46 | 35 to 50 |
| Edit text, step 1 | 2 to 8 (was 2 to 8) | 2 to 12 (was 2 to 11) | 145 | none (full width) |
| Edit text, scans limit title / text | 1 to 2 / 3 to 12 (was 1 to 2 / 3 to 11) | 1 to 3 / 3 to 18 (was 1 to 2 / 3 to 15) | 36 / 126 | none (a limits row) |
| Edit text, scanned-PDF answer | 8 to 14 (was 7 to 12) | 8 to 18 (was 7 to 15) | 66 (was 62); capacity 63 | 70 |
| Clean up, languages limit | 2 to 8 (was 2 to 6) | 2 to 11 (was 2 to 9) | 122 | none (a limits row) |
| Clean up, searchable answer | 3 to 6 (was 4 to 6: "eight" draws narrower than "seven") | 3 to 8 (was 4 to 8) | 68 (was 64); capacity 63 | 70 |

At every width and both roots: no sideways scroll, no break inside a word or at a no-break space, no line past its container's edge, and in each block's row (the home rows and cards, the limits rows, the questions) no item over another and nothing outside its own box. Suite: 26 files, 513 passed, 3 skipped (the counter-off checks).

Held: the clean-scan entry of MANIFEST.md still says "The pages keep the seven of the README for version 1.6.1." (the notice run's Language list); no answer of this run covers its words.
