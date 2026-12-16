# Two new top-picture descriptions are single sentences over 35 words

Severity: low
Found: 16 December 2026, second pre-launch audit (facts, writing review)
Rule: "Sentences up to 35 words, and no ten words in a row twice on a page." (CLAUDE.md, Rules for the words)

## What was seen

Two picture descriptions written on 16 December 2026 are one sentence each, read aloud as one:
- /remove-personal-information-from-pdf/, before sheet `alt`, 41 words: "The proposal's page as opened: a full page from Lindqvist Design Studio with a black box over one line and a yellow note beside it, contact lines with an email address and a phone number, and a filled Approved by field."
- /redact-pdf-without-adobe/, before sheet `alt`, 36 words: "A full page of text: a tenant reference from Harbor Lane Property Co. about Jordan Ellis, with an email address near the top, a phone number in the middle and an email address at the foot."

The suite's `sentence-length` rule reads the main text only, so it does not catch these. CLAUDE.md's rule is written for every sentence. No other description or `aria-label` on the ten pages runs over 33 words.

## How to reproduce

`grep -n 'alt="' src/pages/remove-personal-information-from-pdf/index.astro src/pages/redact-pdf-without-adobe/index.astro`, then count the words.

## Evidence

Counted from the built pages' `alt` attributes (whitespace-separated words).

## Where to look

The two `alt` strings in those pages. Split each after its colon into two sentences.
