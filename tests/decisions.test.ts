/**
 * DECISIONS.md keeps every decision a run logged (decisions-md-lost-lines-to-later-commits): two
 * later commits (4ee74c0 and 7cf08fb) wrote the file over 19 lines from an older copy. The lines
 * below are those 19, word for word as their runs wrote them (987c7fc, 56e0181).
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT } from './lib/paths.ts';

const decisions = readFileSync(resolve(ROOT, 'DECISIONS.md'), 'utf8').split('\n');

const RESTORED: readonly string[] = [
  "2026-12-09 | feature/edit-text-page | Unlocked the test tests/home-jobs.test.ts during the feature | It names edit-text as the planned page the tests turn live, and its 'no job list while no job page is live' case leaves edit-text out of the pages it turns planned, so it fails once this run sets edit-text live. Rewritten to take a planned job page and the live ones from the registry by status (the repo's LEARNINGS rule), with the same six behaviours. | keeping the test as it was",
  "2026-12-09 | feature/edit-text-page | Unlocked the test .claude/temp/feature-edit-text-page/walk.sh during the feature | The walk names the row by the registry label 'Edit text in the same font', which contains the control name 'Edit text': the suite's control-name rule fails it in the footer, breadcrumbs, Related and the home row on every page (10 places). The label becomes 'Edit PDF text in the same font' (the title's words, no control name); the walk follows it, nothing else changes. | keeping the test as it was",
  "2026-12-09 | edit-text/top figure | The before and after paragraphs stack in the page's own figure (DocumentSheet, Mark, Screenshot) instead of BeforeAfter's side-by-side pair | side by side, the 1040 px paragraph crop is drawn at about 35 % of its size at 390 px; stacked it is 100 % from about 540 px and 69 % at 390 px | BeforeAfter as it is (DESIGN.md's before left, after right), or changing BeforeAfter for every page",
  "2026-12-09 | edit-text/top figure | The coral bracket spans the after paragraph's first two lines (the new rent, and \"is\" moved up a line), its label beside the short third line | the label hangs under the bracket, so on the second line it would cover \"is\" | a bracket on the first line only; a horizontal mark (a change to the shared Mark)",
  "2026-12-09 | edit-text/pictures | The paragraph sheets are capped at their 1x width in px (520), as Screenshot caps its pictures | a rem cap would draw the 2x picture past its density at the 20 px root | a rem cap",
  "2026-12-09 | registry | The edit-text label is \"Edit PDF text in the same font\" (was \"Edit text in the same font\") | the old label holds the control name Edit text, which the control-name rule wants bold and translate=\"no\" in every footer, breadcrumb, Related link and home row: 10 failures | label text through Words (bold fragments in navigation), or exempting labels from the rule",
  "2026-12-09 | words | Use my installed fonts and Replace all join CONTROL_NAMES | CLAUDE.md: a new control name goes in the list, so the suite catches it unmarked | marking them by hand only",
  "2026-12-09 | edit-text/lead | The lead is one 30-word sentence holding both README conditions (the file holds the letters, or a standard font) and what a missing letter brings; no privacy line | the request asks the lead to say when the own font is used and what happens when a letter is missing; 30 words leave no room for a privacy line | a privacy line in place of the standard-font condition",
  "2026-12-09 | edit-text/words | The README's bundled look-alike fonts, and the fonts they stand in for, are not named: \"a look-alike font that comes with the extension\" | the request names no other product on this page | listing Liberation, Carlito, Caladea and Gelasio with Arial, Calibri, Cambria and Georgia",
  "2026-12-09 | edit-text/words | README figures that are not in the captures manifest (20 seconds, 200 and 500 characters, 1,000 matches, 64 MB) are left out | the request: figures come from the manifest only | quoting the README's limits",
  "2026-12-09 | edit-text/steps | Four steps as section 6 lists them; Save is step 4's second sentence | section 6 lists four steps, and the toast after Done says Save keeps the edit | a fifth step for Save",
  "2026-12-09 | edit-text/pictures | Step 4 shows verified-bar.png (896 px: the font name, Verified, Undo, Restore original), cut inside the bar's top line, bottom border and separators, not the whole font-bar.png | the whole bar is drawn at about 62 % in the steps' column at 1440 px, its words a few pixels tall, and carries its own coral line and border inside the site's frame | the whole bar, or a phone crop only",
  "2026-12-09 | edit-text/scans | \"English only\" for scans stands in step 1 (above the steps' install button), in Limits and in the scanned-PDF question | the request: where a reader with a scan sees it before installing; the 30-word lead has no room | the lead or In short",
  "2026-12-12 | words | fact-qualifiers-dropped: each of items 1 to 11, 13 and 14 gives its source's condition (README 16, 31, 33, 36, 60, 63, 66, 69; MANIFEST.md redact; SensitiveDataDialog.tsx 81); the \"a scan with no text layer\" part of item 1 went into Redact's scanned-page answer beside Find personal data, and item 4's answer points back to What you get instead of repeating its figure | One cause: a qualifier lost when the source was shortened; pointing back keeps the page free of a ten-word repeat | Quoting each README sentence whole",
  "2026-12-12 | privacy | \"This website\" says what the counter will do while counterOn is false and what it does once it is on, through one tense() helper beside counterOn; \"sets no cookie\" stays in the present (true while off, pinned by privacy-page.test.ts) | The paragraphs after the counterOn branch were shared by both states | Duplicating each paragraph in both branches",
  "2026-12-12 | words | Clean up's description now reads \"Straighten a crooked colour or grey scan ...\" (134 characters): the black-and-white fax and the plain-scan conditions stay in Limits 1 and 2 | 155 characters cannot hold README 66's whole condition; \"colour or grey\" excludes the scans it never redraws | Adding \"Faxes are left as they are\" (160 characters)",
  "2026-12-12 | fix/fact-qualifiers-dropped | Unlocked tests/fact-qualifiers.test.ts after it was red | Item 2's check put README 31's grazing rule in step 4, but tests/job-page.test.ts caps a Redact step at two sentences and step 4 needs both of its own (the check and what happens when it fails); README 31 is about what Save cuts, so the check moves to step 3, and step 4 keeps README 36's letter body | keeping the test as written",
  "2026-12-12 | words | The label \"Edit PDF text in the same font\" stays in the footer, the home job row, the 404 list, related links and breadcrumbs (item 12 of fact-qualifiers-dropped) | The owner's pick: a label names the page and its search, as its title and address do; the page's description and body give README 53's condition | Qualifying it in all 17 places",
  "2026-12-12 | fix/fact-qualifiers-dropped | Unlocked tests/fact-qualifiers.test.ts after it was red | Review round 1 blocked: item 3's check read only the question, so step 3's 'the rest of the page stays as it was' (README 30, qualified by README 33) passed; the test also missed item 11's 'Umami makes an anonymous code' in the cookie paragraph, present tense while the counter is off. Adding a step 3 assertion and the Umami tense pair | keeping the test as written",
];

describe('DECISIONS.md', () => {
  it('holds each of the 19 lines two later commits wrote over, word for word', () => {
    for (const line of RESTORED) expect(decisions, line.slice(0, 90)).toContain(line);
  });

  it('keeps its decision lines in date order, the suggested list aside', () => {
    const dates = decisions.filter((line) => /^\d{4}-\d{2}-\d{2} \|/.test(line)).map((line) => line.slice(0, 10));
    const outOfOrder = dates.flatMap((date, index) => (index > 0 && date < (dates[index - 1] ?? '') ? [`${dates[index - 1]} then ${date}`] : []));
    expect(outOfOrder).toEqual([]);
  });
});
