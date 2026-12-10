# Code names on Privacy and About break at an arbitrary letter, leaving one-letter lines

## What was seen

`main code` has `overflow-wrap: anywhere` (`src/styles/base.css` line 77), so a
code name longer than its line breaks at whichever letter reaches the edge.
Three names do, on two pages:

| Page | Element | Root | Widths | Lines it is set on |
|---|---|---|---|---|
| /privacy/ | `localStorage`, three times in the table of section 2, "Data Stored on Your Device" (the cells "Browser localStorage / IndexedDB" and "Browser localStorage") | 16 px | 320 to 680 px (every sweep width; one line from 720) | "localStorag" / "e" in a cell 124 to 131 px wide |
| /privacy/ | the same | 20 px | 320 to 840 px (one line from 880) | "localStorag" / "e" in a cell 155 to 163 px wide |
| /about/ | `unlimitedStorage` (the permissions list, rendered from the copied policy) | 20 px | 320 px | "unlimitedStorag" / "e" |
| /about/ | `declarativeNetRequestWithHostAccess` (the permissions list) | 16 px | 320 to 440 px | at 440 px: "declarativeNetRequestWithHostAcces" / "s" |
| /about/ | the same | 20 px | 320 to 520 px | at 320 px: "declarativeNetR" / "equestWithHostA" / "ccess" |
| /privacy/ | `declarativeNetRequestWithHostAccess` (the permissions list) | 16 px | 320 to 361 px | at 320 px: "declarativeNetRequestWithHo" / "stAccess" |
| /privacy/ | the same | 20 px | 320 to 480 px | at 480 px: "declarativeNetRequestWithHostAcces" / "s" |

The 35-letter permission name cannot fit a 320 px column and must break
somewhere; the defect is where. The table cell is the worse case: the cell is
narrow because of how the table shares its width, and the word breaks at the
last letter even at 840 px.

The policy is copied text (`data-verbatim`), so its words stay; markup and
style around them may change. Menu paths in `kbd` break only at spaces or
hyphens, and `script-src 'self'` at its hyphen, which is fine.

Found by the pre-launch audit, 10 December 2026.

## How to reproduce

1. `npm run build && npm run preview`
2. Open http://localhost:4321/privacy/ in Chrome at 680 x 900 (16 px root) and
   scroll to the table of section 2, "Data Stored on Your Device": each `localStorage` ends
   "localStorag" with "e" on the next line.
3. Open http://localhost:4321/about/ at 440 px: the permission
   `declarativeNetRequestWithHostAccess` leaves "s" alone on the next line.

## Evidence

Line splits measured letter by letter with a DOM range on 10 December 2026, at
every sweep width (40 at the 16 px root, 38 at the 20 px root); the figures
above.

## Rule it breaks

CLAUDE.md, "Measure before a page is done", Unit breaks: no line break inside
a code address. These are code names rather than addresses, so the row applies
by its intent; nothing is cut off or scrolls sideways.

## Where to look

`src/styles/base.css` line 77 (the `overflow-wrap` rule), the policy table's
style in `src/pages/privacy/index.astro` or `src/lib/policy.ts` (the markup
around the copied text), and About's permissions list. Ways to try: break
camel-case names only at their word joins (a `<wbr>` before each capital in
`policy.ts`, which leaves the words unchanged), and give the table's code a
column that fits it, re-swept at both roots.
