# Fill's receipt row hides the third receipt with no cut edge at 528 to 544 px (16 px root) and 660 to 680 px (20 px root)

Severity: medium
Found: 16 December 2026, second pre-launch audit (widths)
Rule: "below 48em the receipts scroll sideways, one and the next one's edge in view" (DECISIONS.md, 2026-12-16, fill page; the owner's choice). The same promise in the page's own style comment: "Below 48em the receipts sit in a row that scrolls sideways, one receipt and the edge of the next in view." (`src/pages/fill-pdf-forms-from-excel/index.astro`, the `<style>` block's first comment)

## What was seen

/fill-pdf-forms-from-excel/, the top figure's receipts box (`div.receipts`,
`role="region"`, "The three key receipts"), light and dark, all three install
states (the layout does not change with them).

Below 48em the box scrolls sideways at every width (448 of 448 widths at the
16 px root, 640 of 640 at the 20 px root). A receipt is `min(15rem, 80%)` wide
with a 1rem gap, so from about 500 px each receipt is a fixed 240 px (300 px at
the 20 px root). Where the box's right edge falls in the gap between the second
and third receipt, both visible receipts are whole and the third is entirely
out of view:

- 16 px root: no receipt cut at the box's edge at **528 to 544 px** (17
  widths). At 536 px the box spans 16 to 520 px, receipt 2 ends at 512 px and
  receipt 3 starts at 528 px.
- 20 px root: no receipt cut at **660 to 680 px** (21 widths). At 670 px the box
  spans 20 to 650 px, receipt 2 ends at 640 px and receipt 3 starts at 660 px.
- Next to those bands the cut is a sliver of 1 to 7 px: the second receipt
  cut by 7 to 1 px at 521 to 527 px and the third showing 1 to 7 px at 545 to
  551 px (16 px root); the same at 653 to 659 px and 681 to 687 px (20 px
  root).

No scrollbar shows either: the box's `offsetHeight - clientHeight` is 0 px at
every width (overlay scrollbars, as on a Mac with default settings and on
Android). So at those widths the page shows the table's three rows and two
receipts, with nothing to say a third receipt is there, while the caption
reads "Three tenants in tenants.csv, and the key receipt each row filled".

At every other width below 48em a receipt is cut at the box's right edge (431
of 448 widths at 16 px, 619 of 640 at 20 px); the narrowest showing of the next
receipt is 41.6 px at 320 px (16 px root) and 36 px at 320 px (20 px root).
The box is reachable by keyboard (the seventh Tab stop at 390 px, a 3 px focus
ring; ArrowRight scrolled it 256 px, then 394 px).

## How to reproduce

1. `agent-browser set viewport 536 900`, open /fill-pdf-forms-from-excel/.
2. Scroll to the receipts: two whole receipts, the third not in view, no
   scrollbar.
3. Read `[...document.querySelectorAll('.receipt-item')].map(i => i.getBoundingClientRect().left)`
   against `document.querySelector('.receipts').getBoundingClientRect().right`:
   16, 272, 528 against 520.

## Evidence

- `.claude/reports/prelaunch-audit-2/shots/fill-536-16-light-store-receipts.png`
  (16 px root) and `fill-680-20-light-store-receipts.png` (20 px root).
- Sweep of every width from 320 to 1440 px in 1 px steps at both roots,
  confirmed with real window sizes at 528, 536 and 544 px (16 px root) and
  660, 670 and 680 px (20 px root).

## Where to look

`src/pages/fill-pdf-forms-from-excel/index.astro`: `.receipt-list`
(`grid-auto-columns: min(15rem, 80%)`, `gap: 1rem`) and `.receipts`. A width
that is a share of the box at every width below 48em (not capped at 15rem), so
a fraction of the next receipt always shows, is one direction; the owner chose
the layout, so the repair is the owner's call.
