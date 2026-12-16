# DECISIONS.md lost 19 decision lines to two later commits, among them the reason Clean up's description differs from the site plan

Severity: medium
Found: 16 December 2026, second pre-launch audit (scripts off, links and search)
Rule: "DECISIONS.md           One line per decision a run made" (CLAUDE.md, "Folder layout")

## What was seen
Clean up a scan's meta description ("Straighten a crooked colour or grey scan in Chrome, whiten its yellowed paper and make its text searchable. Free, offline, no account.", 134 characters) differs from the description the site plan gives the page. Commit 987c7fc (12 December, fix(words): Restored the README's conditions to thirteen page sentences) changed it and logged why in DECISIONS.md. That line is no longer in DECISIONS.md: no line dated 2026-12-12 remains at all.

Every line ever removed from DECISIONS.md (`git log -p -- DECISIONS.md`, 19 removed lines) was checked against today's file; none of the 19 is there now, reworded or not:

1. Commit 4ee74c0 (13 December, fix(steps): Put each step's number in its heading for screen readers) replaced six 2026-12-12 lines from 987c7fc with its own three:
   - fact-qualifiers-dropped: each of items 1 to 11, 13 and 14 gives its source's condition
   - privacy: "This website" says what the counter will do while counterOn is false (the tense() helper)
   - words: Clean up's description now reads "Straighten a crooked colour or grey scan ..." (134 characters)
   - fix/fact-qualifiers-dropped: unlocked tests/fact-qualifiers.test.ts (item 2 moved to step 3)
   - words: the label "Edit PDF text in the same font" stays in the footer, home job row, 404 list, related links and breadcrumbs (the owner's pick)
   - fix/fact-qualifiers-dropped: unlocked tests/fact-qualifiers.test.ts again (review round 1)
2. Commit 7cf08fb (chore(notes): Recorded the fill run's lessons and a Redact ticket) removed thirteen 2026-12-09 lines written by the Edit text page's run (56e0181): two test unlocks, the top figure's stacking and bracket, the paragraph sheets' cap, the label "Edit PDF text in the same font", Use my installed fonts and Replace all in CONTROL_NAMES, the 30-word lead, the look-alike fonts left unnamed, README figures not in the manifest, the four steps, step 4's picture, and "English only" for scans.

Both look like a DECISIONS.md written from an older copy (a branch or a second working copy) over lines another run had already committed. Among the lost lines are two owner's choices (the label) and two test unlocks.

## How to reproduce
1. `git show 4ee74c0 -- DECISIONS.md` and `git show 7cf08fb -- DECISIONS.md`: the removed lines.
2. `grep -c '^2026-12-12' DECISIONS.md` prints 0.
3. `grep -n "Clean up's description" DECISIONS.md` prints nothing.

## Evidence
The removed lines are recoverable whole from `git show 987c7fc -- DECISIONS.md` and `git show 56e0181 -- DECISIONS.md`.

## Where to look
- DECISIONS.md (restore the 19 lines in date order)
- src/config/pages.ts (clean-scan `description`, the difference the lost line explained)

## Fixed on 16 December 2026

Commit: `fix(decisions): Restored the 19 lines two commits wrote over` on
fix/prelaunch-2.

What changed: the 19 lines are back in DECISIONS.md, word for word as
56e0181 and 987c7fc wrote them (the lines 4ee74c0 and 7cf08fb removed are
identical to them, compared with `diff`), each group where it was first
written, so the file stays in date order:

- thirteen lines dated 2026-12-09 (the Edit text page's run), after the
  fill page's table-sheet line and before the fill run's git line;
- six lines dated 2026-12-12 (fact-qualifiers-dropped), after the last
  2026-12-11 line and before the first 2026-12-13 one.

One line dated 2026-12-16 says they were restored. In all of
`git log -p -- DECISIONS.md` one other line was ever removed: this run's own
word-count correction (deeb1c6), which replaced it.

`tests/decisions.test.ts` (new) holds the 19 lines word for word and the
file's decision lines in date order; the first test failed before the
change.

Figures: `grep -c '^2026-12-12' DECISIONS.md`, 0 before and 6 after; `grep -n
"Clean up's description" DECISIONS.md`, nothing before and line 241 after.
