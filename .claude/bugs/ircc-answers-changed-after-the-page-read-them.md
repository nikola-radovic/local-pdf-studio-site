# The Canada visa page says IRCC's answers were last changed on 30 November; all three now say 14 December

Severity: low
Found: 16 December 2026, second pre-launch audit (facts)
Rule: "Anything said about another product is read on its own page that day and dated, or left out." (CLAUDE.md, Rules for the words)

## What was seen

The Questions answer "What is IRCC's size limit?" on /compress-pdf-for-canada-visa/ ends: "Both were read on 10 December 2026, and both were last changed on 30 November 2026." The source constant `IRCC_CHANGED_ON = '2026-11-30'` holds that date.

The three IRCC answers the page links were read with curl on 16 December 2026. Each now carries "Date modified: 2026-12-14":
- qnum 1123, file size limits
- qnum 1213, reducing file size
- qnum 1160, one file per field

Each sentence the page quotes or restates is still on those pages:
- 1123: "4 MB" for the IRCC secure account and "5 MB" for the IRCC Portal.
- 1213: "Depending on what you're applying for, the limit can be as low as 2 MB." It also has the 96 DPI sentence and the "lowest file size" option.
- 1160: "You can only upload 1 file per field." and "If you try to upload multiple files in the same field, only 1 (the last one you upload) will be saved."

The 1123 table now has six rows: IRCC secure account 4 MB, IRCC Portal 5 MB, Online citizenship application 4 MB, Asylum portal 4 MB, Permanent Residence Portal 4 MB, IRCC Portal – New version 5 MB. The page's "4 MB or 5 MB per file, by the online account you use" still holds. Whether the table had these rows on 30 November cannot be checked: the run's notes are not in the repository.

A visitor who follows a link sees 2026-12-14, not the date the page gives.

## How to reproduce

`curl -sL 'https://ircc.canada.ca/english/helpcentre/answer.asp?qnum=1123' | grep -o 'Date modified: [0-9-]*'`, and the same for qnum 1213 and 1160.

## Evidence

Read with curl on 16 December 2026 (HTTP 200 each). Saved under the audit's scratch folder, not committed.

## Where to look

`src/pages/compress-pdf-for-canada-visa/index.astro`: `IRCC_READ_ON`, `IRCC_CHANGED_ON` and the "What is IRCC's size limit?" answer. Read the three answers again, then move both dates, or drop the "last changed" clause.

## Fixed on 16 December 2026

Commit: `fix(compress): Redated IRCC's answers to the day they were read again` on `fix/prelaunch-2`.

Read again with curl on 16 December 2026 (HTTP 200 each, 353,097, 354,696 and 353,893 bytes); not committed. Each page reads "Date modified: 2026-12-14". Every sentence the page quotes or restates was found in today's text:
- 1123: "IRCC secure account 4 MB", "IRCC Portal 5 MB" (the table's six rows as the audit gives them; the page's "4 MB or 5 MB per file, by the online account you use" holds).
- 1213: "Depending on what you’re applying for, the limit can be as low as 2 MB."; "Saving your images at a lower resolution, such as 96 DPI (dots per inch) or 150 DPI, can greatly reduce image file size."; the "lowest file size" option; "photo-editing software".
- 1160: "You can only upload 1 file per field."; "If you try to upload multiple files in the same field, only 1 (the last one you upload) will be saved." (the page's markup puts a space before the full stop, inside its link).

No figure changed, so nothing on the page changed but its dates: `IRCC_READ_ON` from 2026-12-10 to 2026-12-16 (five places on the page read "read on 16 December 2026"), `IRCC_CHANGED_ON` from 2026-11-30 to 2026-12-14 ("Both were read on 16 December 2026, and both were last changed on 14 December 2026."), and the comments that give them.

Tests (`tests/compress-visa-canada-page.test.ts`): changed, `const READ_ON = '2026-12-10'` to `'2026-12-16'` and the test's title "read on 10 December 2026" to "read on 16 December 2026", and the file's header comment; new, "gives the day IRCC last changed its answers...": wants `time[datetime="2026-12-14"]` and the sentence above, and no `2026-11-30`. Before the dates moved, both failed.

Figures: every width 320 to 1440 px, both roots: no date (`main time`) breaks across lines, no sideways scroll. Suite 471 passed.
