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
