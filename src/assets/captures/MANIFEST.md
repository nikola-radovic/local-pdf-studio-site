# Captures: manifest

status: complete

The record of every picture in this folder: the seed it was made from, the
steps taken, and every figure read from the screen or from a saved file. A
figure that was not read is not here. If a run is cut off, resume from this
file.

## How the pictures were made

- Extension: Local PDF Studio **1.6.1** (`public/manifest.json`), the
  extension's `main` branch at commit `c4a956c`, built with `npm run build`
  and loaded unpacked.
- Browser: Chrome for Testing 152.0.7977.42 (agent-browser 0.34.0's own
  browser), light colour scheme, a fresh profile.
- Date: 2026-12-09.
- Density: viewport in CSS pixels at device scale factor 2, so every picture
  is at double pixel density unless its entry says otherwise.
- Seeds: the fictional documents of the extension's `promo/seed/`, and the
  fictional seeds this repository keeps in `scripts/seeds/` (each entry names
  its seed).

- Sheets: a page drawn by the extension's own viewer at 100 % zoom, cut to
  the page's canvas (a Letter page is 612 x 792 CSS px, so 1224 x 1584 px).
  Before and after sheets of a page are drawn the same way, at the same zoom.
- Controls: a screenshot of the whole window at 2x, cut to the control with
  `sips`. Window sizes are given per picture in CSS px.

## edit-text

Seed: `promo/seed/rent-letter.pdf` (extension repo), 57,230 bytes, one Letter
page, a fictional lease renewal letter from Harbor Lane Property Co. to Jordan
Ellis, set in Georgia (embedded subsets `AAAAAA+Georgia` to `CAAAAA+Georgia`
and `DAAAAA+Georgia-Bold`, read with pdf.js).

Steps: home screen, close the tour; open `rent-letter.pdf` with the home
screen's single-file input; zoom box 100 %; window 1280 x 1500 (before sheet).
Zoom 150 %; choose **Edit text** (`button[aria-label="Edit text"]`); click the
paragraph starting "The monthly rent"; in the editor select `1,495` and type
`1,450`; click **Done**; Save PDF. Then open the saved file from the home
screen at 100 % (after sheet).

| Picture | Size (px) | What it shows |
|---|---|---|
| `before-sheet.png` | 1224 x 1584 | The seed's page, as opened |
| `outlined-paragraphs.png` | 1426 x 742 | Edit text chosen, 150 %: dashed outlines round the heading, "Dear Jordan," and the three body paragraphs |
| `editor-open.png` | 1426 x 360 | The rent paragraph open in the editor with `$1,450` typed, and its small bar "Editing / Done / Cancel" (it covers the first line of the next paragraph, as on screen) |
| `font-bar.png` | 1872 x 80 | The options bar after Done: "Edit text", Auto and the four alignments, "Original font: Georgia", "Verified", "Undo", "Restore original", "Find and replace" |
| `after-sheet.png` | 1224 x 1584 | The saved file's page |

Cut from the pictures above with `sips` for the Edit text page (each checked
pixel for pixel against its source):

| Picture | Size (px) | Cut from | What it shows |
|---|---|---|---|
| `before-paragraph.png` | 1040 x 160 | `before-sheet.png` at x 140 to 1180 and y 748 to 908 | The rent paragraph as opened: its lines at y 772 to 796, 811 to 835 and 848 to 872 (the paragraph above ends at 733, the one below starts at 911) |
| `after-paragraph.png` | 1040 x 160 | `after-sheet.png`, the same cut | The same paragraph saved: lines at y 772 to 796, 810 to 834 and 848 to 872; the second line's ink ends at x 1079 (1056 before the edit) |
| `font-name-bar.png` | 474 x 74 | `font-bar.png` at x 664 to 1138 and y 4 to 78 | "Original font: Georgia" and "Verified", inside the bar's coral top line (rows 0 to 3) and bottom border (rows 78 to 79), between its separators at x 650 to 651 and 1151 to 1152 |
| `verified-bar.png` | 896 x 74 | `font-bar.png` at x 664 to 1560 and y 4 to 78 | "Original font: Georgia", "Verified", "Undo" and "Restore original", inside the bar's top line and bottom border and between its separators at x 650 to 651 and 1574 to 1575, so the site's hairline frame is its only edge. The whole bar (936 px at 1x) would be drawn at about 62 % in the steps' picture column at 1440 px; this cut is drawn at its own size there |
| `font-bar-phone.png` | 570 x 74 | `font-bar.png` at x 990 to 1560 and y 4 to 78 | "Verified", "Undo" and "Restore original", between the separators at x 978 to 979 and 1574 to 1575. Shown below 48em in place of the whole bar |
| `outlined-paragraphs-phone.png` | 840 x 526 | `outlined-paragraphs.png` at x 30 to 870 and y 30 to 556 | The outlined heading and "Dear Jordan," whole, and the left part of the first two body paragraphs. Shown below 48em in place of the whole view |
| `editor-open-phone.png` | 860 x 254 | `editor-open.png` at x 10 to 870 and y 14 to 268 | The left part of the open paragraph (with `$1,450`) and its bar "Editing / Done / Cancel". Shown below 48em in place of the whole view |

The three phone crops are at most 860 px wide, so at 390 px they are drawn at
80 % or more of their 1x size at both root sizes; the pictures they stand in
for (1426, 1426 and 896 px) would be drawn at 49 to 80 %.

The two paragraph cuts and `font-name-bar.png` were the page's top figure
until 16 December 2026, when the full-page letter below took its place; kept.

Figures read:

- Every outlined block named its font beforehand: 14 blocks, 13 "(Original
  font: Georgia)" and the heading "(Original font: Georgia Bold)" (their
  accessible names, e.g. `Edit text: "The monthly rent for th…" (Original
  font: Georgia)`).
- The font label's full text: "Original font: Georgia. The document's own
  font draws every character, so the text keeps it."
- After Done: status "Verified", its tooltip "Verified: nothing on the page
  changed outside the edited text"; toast "Changed the text. Save to keep the
  edit."
- Save toast: "Saved rent-letter.pdf". Seed 57,230 bytes; saved file 52,100
  bytes.
- Read from the saved file with pdf.js: the line reads "The monthly rent for
  the new term will be $1,450, …"; `$1,495` found 0 times (1 in the seed),
  `$1,450` once. Fonts drawn on the page, before and after: the same four
  Georgia subsets; no other font was added.
- The edited paragraph re-wraps: "is" moves from the start of the third line
  to the end of the second. That line now ends at 540.6 pt from the left edge;
  in the seed it ended at 528.7 pt, which is the right edge of every other
  line of the letter (the widest is 528.7 pt). The other 15 lines are at the
  same places, to 0.1 pt.
- Network: agent-browser's request log for the viewer tab, cleared just
  before Save PDF, held no request after the save. Control: two fetches made
  from the same tab afterwards were both logged. The log covers that tab only,
  not the extension's service worker.

### The full-page lease letter (the page's top from 16 to 20 December 2026)

Seed: `scripts/seeds/lease-letter.pdf` (this repository; printed by
`scripts/seeds/make-lease-letter.ts` from `scripts/seeds/lease-letter.html`
with headless Chrome 159), 74,105 bytes, one Letter page (612 x 792) in five
Georgia subsets (`AAAAAA+Georgia`, `BAAAAA+Georgia`, `CAAAAA+Georgia`,
`EAAAAA+Georgia` and `DAAAAA+Georgia-Bold`, read with pdf.js): a fictional
lease renewal letter from Harbor Lane Property Co. to Jordan Ellis, a full
page of text from the letterhead to a foot line, 26 lines. The rent paragraph
is the middle one: its first baseline is at 414.8 pt from the page's bottom
edge, and its ink on the sheet runs from row 738 to row 826 of 1584 (46.6 %
to 52.1 % of the height).

Extension: version 1.6.1 as built in the extension repository's `dist` folder
on 15 December 2026, copied and loaded unpacked (the same copy as the redact
run above); agent-browser 0.34.0's Chrome 152; light colour scheme; a fresh
profile; device scale factor 2.
`95fad01` was released as 1.7.0, with no change to `src/` but the privacy address.

Steps: window 1280 x 1500; open `lease-letter.pdf` from the home screen; set
the zoom to 100 % (the page's canvas 1224 x 1584 px); screenshot the canvas
(before sheet). Choose **Edit text**; click the paragraph starting "The
monthly rent"; in the editor select `495` of `$1,495` and type `450`; click
**Done**; clear the tab's request log; Save PDF (the file downloaded to the
scratch folder). Open the saved file from the home screen at 100 %;
screenshot the canvas (after sheet).

| Picture | Size (px) | What it shows |
|---|---|---|
| `lease-before-sheet.png` | 1224 x 1584 | The seed's page, the rent reading `$1,495` |
| `lease-after-sheet.png` | 1224 x 1584 | The saved file's page, the rent reading `$1,450`; the rest of the page as it was |

The page highlights the rent on both sheets with a coral wash drawn by the
site, not by the extension: x 576 to 659 and y 731 to 766 of 1224 x 1584.
The figure's ink, its comma included, lies at x 582 to 652 before the edit
and 582 to 654 after it, and the line's ink at y 738 to 759; "be" ends at
x 573 and "due" starts at 661 (662 after), and the next line's ink starts at
y 772, so the wash's edges lie in the gaps. The two sheets differ only at x 152 to 1036 and
y 737 to 825 (8,866 pixels, compared with `sharp`): the paragraph's first
two lines.

Figures read:

- Every outlined block named its font beforehand: 17 blocks, 16
  "(Original font: Georgia)" and the heading "(Original font: Georgia
  Bold)" (their accessible names).
- The editor held the paragraph with `$1,450` typed; after Done: status
  "Verified", its tooltip "Verified: nothing on the page changed outside
  the edited text"; the font label "Original font: Georgia. The document's
  own font draws every character, so the text keeps it."; toast "Changed
  the text. Save to keep the edit."
- Save toast: "Saved lease-letter.pdf". Seed 74,105 bytes; saved file
  67,446 bytes.
- Read from both files with pdf.js: `$1,495` once in the seed and 0 times
  in the saved file; `$1,450` 0 times in the seed and once in the saved
  file; the same five Georgia subsets in both.
- In the extension's find bar on the saved file: `$1,495` "No matches";
  `$1,450` "1 of 1".
- Lines, read with pdf.js from both files: no line break moved, and every
  line holds the same words. The rent line ends at 518.4 pt from the left
  edge (517.8 pt in the seed); the paragraph's second line sits 0.4 pt
  lower (baseline 397.1 pt, 397.5 pt in the seed), with its ends unmoved.
  The other 24 lines, the paragraph's third included, start and end at the
  same places, to 0.1 pt.
- Network: the tab's request log, cleared just before Save PDF, held no
  request after the save. Control: two fetches made from the same tab
  afterwards were both logged.

### The lease letter typed to $1,535 (What you get since 20 December 2026)

The page's top is the film since 20 December 2026, and its edit types
`$1,535`, so What you get gives this run of the same edit. Seed:
`scripts/seeds/lease-letter.pdf`, 74,105 bytes (SHA-1 `7965e6aa…a5a5`, the
same after the run).

Extension: version 1.7.0 as built in the extension repository's `dist`
folder (its manifest reads 1.7.0), loaded unpacked; agent-browser 0.34.0's
Chrome 152; light colour scheme; a fresh profile; device scale factor 2;
20 December 2026.

Steps: window 1280 x 1500; open `lease-letter.pdf` from the home screen
(the tour showed, and was skipped); set the zoom to 100 % (canvas
1224 x 1584 px); screenshot the canvas. Choose **Edit text**; click the
paragraph starting "The monthly rent"; in the editor select `495` of
`$1,495` and type `535`; click **Done**; clear the tab's request log; Save
PDF. Open the saved file from the home screen at 100 %; screenshot the
canvas.

| Picture | Size (px) | What it shows |
|---|---|---|
| `lease-1535-after-sheet.png` | 1224 x 1584 | The saved file's page, the rent reading `$1,535`; the page's link preview shows it |

The before sheet of this run differs from `lease-before-sheet.png` (the
1.6.1 run) in 43,945 pixels, by at most 1 in any colour channel. Its after
sheet differs from its before sheet only at x 152 to 1034 and y 737 to 825
(10,406 pixels, compared with `sharp`): the paragraph's first two lines.

Figures read:

- Every outlined block named its font beforehand: 17 blocks, 16
  "(Original font: Georgia)" and the heading "(Original font: Georgia
  Bold)".
- After Done: toast "Changed the text. Save to keep the edit."; status
  "Verified", its tooltip "Verified: nothing on the page changed outside
  the edited text"; the font label "Original font: Georgia. The document's
  own font draws every character, so the text keeps it."
- Save toast: "Saved lease-letter.pdf". Seed 74,105 bytes; saved file
  67,449 bytes.
- In the extension's find bar on the saved file: `$1,495` "No matches";
  `$1,535` "1 of 1"; `$1,450` "No matches".
- Read with pdf.js 5.4.624 from both files: `$1,495` once in the seed and
  0 times in the saved file; `$1,535` 0 times in the seed and once in the
  saved file; the same five Georgia subsets drawn in both (`AAAAAA+Georgia`,
  `BAAAAA+Georgia`, `CAAAAA+Georgia`, `EAAAAA+Georgia`,
  `DAAAAA+Georgia-Bold`).
- Lines, read with pdf.js from both files: 26 in each. The rent line
  (baseline 414.8 pt) starts at 75.6 pt in both and ends at 517.3 pt
  (517.8 pt in the seed): 0.5 pt short of where it ended. The paragraph's
  second line sits 0.4 pt lower (baseline 397.1 pt, 397.5 pt in the seed),
  its ends unmoved (75.6 pt to 504.2 pt), so no word crossed between the
  two lines. The other 24 lines hold the same words and start and end at
  the same places and baselines to 0.05 pt (the page says "to within
  0.1 points"). The widest line ends at 528.8 pt in both.
- Network: the tab's request log, cleared just before Save PDF, held no
  request after the save. Control: two fetches made from the same tab
  afterwards were both logged.

## home

Same run and seed as edit-text. `before-sheet.png` and `after-sheet.png` are
byte-for-byte copies of edit-text's.

| Picture | Size (px) | What it shows |
|---|---|---|
| `before-sheet.png` | 1224 x 1584 | The rent letter as opened |
| `after-sheet.png` | 1224 x 1584 | The saved, edited letter |
| `edited-letter-with-bar.png` | 2112 x 1908 | The viewer right after Done, at 150 %, window 1280 x 1100, scrolled so the sheet sits under the bar: the options bar ("Original font: Georgia", "Verified") above the letter with `$1,450` in its paragraph, every paragraph outlined (Edit text is still the tool). Cut below "Property Manager"; the sheet's empty foot is not in it |

`network-panel.png`: not in this folder at the start of the run, so there is
no hand-taken picture to add. The request-log reading above is the figure
this run has.

### The extension's window (the page's top since 21 December 2026)

A run of its own, on 2026-12-21: Local PDF Studio **1.7.0**, the build the
extension's `main` made on 17 December after its last source commit
(`199fdbc`; the one commit after it, `69dc007`, changes the policy text
only), loaded unpacked in agent-browser 0.34.0's own browser
(HeadlessChrome 152), light colour scheme, a fresh profile, viewport
1280 x 800 CSS px at device scale factor 2.

Seed: `promo/seed/rent-letter.pdf` (extension repo), 57,230 bytes, as for
edit-text.

Steps: home screen, **Skip tour**; open `rent-letter.pdf` with the home
screen's file input (it opened at 81 %); **Edit text**; click the paragraph
starting "The monthly rent"; in the editor select `1,495` and type `1,535`;
**Done**; wait for the toast to go; capture the whole window.

| Picture | Size (px) | What it shows |
|---|---|---|
| `window-edit-text.png` | 2560 x 1600 | The whole window: the toolbar with **Edit text** as the tool, its options bar reading "Original font: Georgia" and "Verified", the page list, and the letter with `$1,535` in the rent paragraph, every paragraph outlined. Not saved yet |

The five places the home page rings, with each control's box as the
extension laid it out (CSS px: left, top, width, height) and its name:

| Place | Box | The control |
|---|---|---|
| 1 | 12, 11.5, 32 x 32 | "Close File": back to the home screen, whose **Start a job** holds **Fill from a spreadsheet** |
| 2 | 554.6, 11.5, 32 x 32 | "Redact" |
| 3 | 758.6, 11.5, 32 x 32 | "Edit text", the tool in use |
| 4 | 1160, 11.5, 32 x 32 | "Document tools": its menu lists "Recognize text (OCR)…" and "Check before sharing…" among ten items |
| 5 | 1216, 728, 40 x 48 | "Open export options", the arrow beside **Save PDF**: "Compress images", whose size choice the compress page calls **Fit under** |

Figures read:

- The options bar after **Done**: "Edit text", "Auto" and the four
  alignments, "Original font: Georgia", "Verified", "Undo", "Restore
  original", "Find and replace"; toast "Changed the text". The Verified
  tooltip's words are in the extension's source
  (`TextEditOptions.tsx`): "Verified: nothing on the page changed outside
  the edited text".
- The paragraph re-wraps as the $1,450 run's did: "is" moves to the end of
  its second line.
- In the capture's stored pixels, each toolbar box holds 150 to 410 pixels
  more than 60 away from white in a channel, and the bar's gap beside
  "Close File" none; the Save menu's box is 86 % coral (6,578 of 7,680
  pixels). `tests/home-page.test.ts` reads the same.
- Then **Save PDF**: toast "Saved rent-letter.pdf". agent-browser's request
  log for the tab, cleared just before the save, held no request after it.
  Control: a fetch made from the same tab afterwards was logged. The log
  covers that tab only, not the extension's service worker.

## redact

Seed: `promo/seed/tenant-ref.pdf` (extension repo), 34,040 bytes, one Letter
page in Helvetica Neue: a fictional tenant reference from Dana Whitfield of
Harbor Lane Property Co. about Jordan Ellis, with three email addresses
ending in `.example` and three phone numbers in the 555-01xx range.

Steps: open `tenant-ref.pdf` at 100 %, window 1280 x 1500 (before sheet).
Window 1280 x 900; choose **Redact** (`button[aria-label="Redact"]`); in its
options bar click **Find personal data…**; wait 3.5 s (finder list); click
**Mark 6 for redaction**; Save PDF. Open the saved file from the home screen
at 100 % (after sheet); open the find bar (Cmd+F) and search for
`jordan.ellis@mail.example` (search strip).

| Picture | Size (px) | What it shows |
|---|---|---|
| `before-sheet.png` | 1224 x 1584 | The seed's page with its emails and phone numbers |
| `finder-list.png` | 1140 x 1072 | The Find personal data dialog: "6 found on 1 page · 6 selected", three email addresses and three phone numbers, each ticked with "Page 1", and "Mark 6 for redaction". Cut 6 px inside the dialog's own edge on every side (from the 1152 x 1084 capture, on 9 December 2026), so the dialog's border and rounded corners are not drawn inside the site's own frame |
| `finder-list-foot.png` | 628 x 132 | The foot of the same dialog, cut from the same 1152 x 1084 capture at x 518 to 1146 and y 946 to 1078: the buttons "Cancel" and "Mark 6 for redaction". Shown below 48em in place of the whole list, so the button's words are drawn at 12 px or more at 390 px |
| `saved-message.png` | 768 x 112 | The toast after Save PDF: "Saved tenant-ref.pdf · 6 areas redacted; nothing under them can be copied or searched". Taken at a second Save of the same marked document, because the toast of the first had gone (about 6 s) before it was captured; the two saved files differ by one byte (29,176 and 29,177), the text of the toast is the same |
| `after-sheet.png` | 1224 x 1584 | The saved file's page: six black boxes where the six items were; the rest of the letter as it was |
| `search-no-matches.png` | 900 x 116 | The find bar on the saved file: `jordan.ellis@mail.example`, "No matches" |

Cut from the pictures above with `sharp` (Astro's own image package, in
`node_modules`) on 11 December 2026, each edge read pixel by pixel before the
cut, so the site's frame is each picture's only edge. Each cut holds its region
of the capture as `sharp` reads it, converted to sRGB. `saved-message.png`
carries no colour profile, so its cut has the same stored values.
`search-no-matches.png` carries a Display P3 profile (556 bytes, red primary at
X 0.5151, Y 0.2412), so 2,739 of the cut's 185,592 channel values differ from
the stored ones, by up to 16, all in the red "No matches". Astro's build made the
same conversion when it drew the uncut capture.

| Picture | Size (px) | Cut from | What it shows |
|---|---|---|---|
| `search-no-matches-cut.png` | 836 x 74 | `search-no-matches.png` at x 30 to 865 and y 22 to 95 | The find bar's content: `jordan.ellis@mail.example`, "No matches" and the bar's icons. Every off-white pixel inside the bar lies at x 44 to 851 and y 44 to 73, so the cut leaves 14 px on each side and 22 px above and below. Inside the bar's 2 px border (x 16 to 17 and 882 to 883, y 16 to 17 and 98 to 99), so the drop shadow outside it is left out, and clear of its rounded corners, which reach 13 px into the bar (on y 18 its white inside runs x 31 to 868; on y 31 to 84, x 18 to 881). Its outer 3 rows and columns are pure white. The page's top picture |
| `saved-message-cut.png` | 744 x 92 | `saved-message.png` at x 12 to 755 and y 10 to 101 | The whole toast's content: every off-white pixel inside it lies at x 27 to 740 and y 23 to 89. Inside its 2 px border (x 0 to 1 and 766 to 767, y 0 to 1; the capture ends on the bottom border, row 111) and clear of its rounded corners, which reach 13 px into the toast (on y 2 its white inside runs x 15 to 752; on y 15 to 97, x 2 to 765). Its outer 3 rows and columns are pure white. The same columns as `remove-personal-info/saved-message-cut.png`. Step 3's picture |

Figures read:

- Finder dialog: title "Find personal data", subtitle "Email addresses,
  phone numbers, IBANs and card numbers"; "6 found on 1 page · 6 selected";
  EMAIL ADDRESSES `jordan.ellis@mail.example`, `office@harborlane.example`,
  `dana.whitfield@harborlane.example`; PHONE NUMBERS `(503) 555-0173`,
  `+1 503 555 0100`, `(503) 555-0142`; hint "Each box covers the text where
  Edit text finds it. Untick anything you want to keep."; button "Mark 6 for
  redaction".
- After Mark: the dialog closed; 6 black boxes on the page; toast "6 items
  marked for redaction. Save to remove what lies under them."
- Save toast: "Saved tenant-ref.pdf · 6 areas redacted; nothing under them
  can be copied or searched". Seed 34,040 bytes; saved file 29,176 bytes.
- Read from the saved file with pdf.js: each of the six items found 0 times
  (each once in the seed). "Jordan Ellis" found 2 times in both. The four
  Helvetica Neue subsets are the only fonts, before and after.
- In the extension's find bar on the saved file: `jordan.ellis@mail.example`
  "No matches"; `555-0173` "No matches"; `Jordan Ellis` "1 of 2".
- Network during Save: the request log of the tab, cleared just before, held
  one request, `GET chrome-extension://okkhcdhcfigngcjndfenppdhompkapoa/assets/redaction.worker-DdRInB58.js`
  (the extension loading its own worker file); nothing to any other host.


### The reference letter (the page's top from 16 to 20 December 2026)

Seed: `scripts/seeds/reference-letter.pdf` (this repository; printed by
`scripts/seeds/make-reference-letter.ts` from `scripts/seeds/reference-letter.html`
with headless Chrome 159), 44,351 bytes, one Letter page (612 x 792) in five
Helvetica Neue subsets: a fictional tenant reference from Dana Whitfield of
Harbor Lane Property Co. about Jordan Ellis, a full page of text with three
personal items, measured on the page before printing at 28.5 %, 60.6 % and
90.3 % of its height: `jordan.ellis@mail.example` in the first paragraph,
`(503) 555-0173` in the middle, `dana.whitfield@harborlane.example` in the
foot line.

Extension: version 1.6.1 as built in the extension repository's `dist` folder
on 15 December 2026 (its `main` branch at `95fad01` that day), copied and
loaded unpacked; agent-browser 0.34.0's Chrome 152; light colour scheme; a
fresh profile; device scale factor 2.
`95fad01` was released as 1.7.0, with no change to `src/` but the privacy address.

Steps: window 1280 x 1500; open `reference-letter.pdf` from the home screen;
set the zoom to 100 % (the page's canvas 612 x 792 CSS px, 1224 x 1584 px);
screenshot the canvas (before sheet). Choose **Redact**; in its options bar
click **Find personal data…**; wait 3.5 s; click **Mark 3 for redaction**;
clear the tab's request log; Save PDF (the file downloaded to the scratch
folder). Open the saved file from the home screen at 100 %; screenshot the
canvas (after sheet). Open the find bar and search for
`jordan.ellis@mail.example`; take the search field's focus away, so no caret
is drawn; screenshot the window (2560 x 3000 px).

| Picture | Size (px) | What it shows |
|---|---|---|
| `reference-before-sheet.png` | 1224 x 1584 | The seed's page, its three items in plain text |
| `reference-after-sheet.png` | 1224 x 1584 | The saved file's page: three black boxes where the three items were; the rest of the page as it was |
| `reference-search-no-matches.png` | 836 x 77 | The find bar's content on the saved file: `jordan.ellis@mail.example`, "No matches" and the bar's icons. Cut with `sharp` from the window screenshot at x 1682 to 2517 and y 219 to 295, inside the bar's 1 CSS px border and its 8 CSS px corners (the bar's box is x 834 to 1268 and y 108 to 150 CSS px); its ink lies at x 1696 to 2503 and y 241 to 273, so the cut leaves 14 px on each side and 22 px above and below, and its outer 3 rows and columns are pure white. The page's top figure under the sheets until 16 December 2026, when the owner took it out; kept |

Figures read:

- Finder dialog: "3 found on 1 page · 3 selected"; EMAIL ADDRESSES
  `jordan.ellis@mail.example`, `dana.whitfield@harborlane.example`; PHONE
  NUMBERS `(503) 555-0173`; each "Page 1"; button "Mark 3 for redaction".
- After Mark: the dialog closed; 3 black boxes on the page; toast "3 items
  marked for redaction. Save to remove what lies under them."
- Save toast: "Saved reference-letter.pdf · 3 areas redacted; nothing under
  them can be copied or searched". Seed 44,351 bytes; saved file 38,037 bytes.
- Read from both files with pdf.js (the extension's own copy, from a scratch
  script): each of the three items found once in the seed and 0 times in the
  saved file; "Jordan Ellis" 2 times in both; the same five Helvetica Neue
  subsets in both.
- In the extension's find bar on the saved file:
  `jordan.ellis@mail.example` "No matches"; `555-0173` "No matches";
  `dana.whitfield@harborlane.example` "No matches"; `Jordan Ellis` "1 of 2".
- Network during Save: the tab's request log, cleared just before, held one
  request, `GET chrome-extension://gnpgofbpofldndnhffgfgpodcchnkdjd/assets/redaction.worker-DdRInB58.js`
  (the extension loading its own worker file, under this copy's own ID);
  nothing to any other host.

## compress-visa-canada

Seed: `promo/seed/scan.pdf` (extension repo), 4,972,735 bytes, one landscape
Letter page (792 x 612 pt) holding one JPEG of 3168 x 2448 px: a fictional
diploma made to look scanned ("Harbor Lane Institute of Design", awarded to
Jordan Ellis, 2015; its source `scan.html` says the institute, the person and
the signatures are invented). Chosen over `scanned-letter.pdf` (2.4 MB) as the
document closer to a visa upload, and because it was made for "fit under
2 MB".

Steps: open `scan.pdf` at 100 %, window 1280 x 1500 (before sheet). Window
1280 x 900; open the Save menu (`button[aria-label="Open export options"]`);
tick **Compress images**; click **Fit under 300 KB**, then **10 MB**, then
**2 MB**, reading the estimate after each; zoom 50 % so the menu stands on the
empty pane, reopen the menu (Compress images and 2 MB still chosen) (menu
picture); Save PDF (saved message). Open the saved file at 100 % (after
sheet).

| Picture | Size (px) | What it shows |
|---|---|---|
| `before-sheet.jpg` | 1584 x 1224 | The seed's page. JPEG, see below |
| `save-menu-estimate.png` | 608 x 1086 | The Save menu over the Save PDF button: "Compress images" ticked, "Fit under" with 2 MB chosen, "About 1.4 MB, under 2 MB (now 5 MB)" |
| `saved-message.png` | 728 x 74 | The toast: "Saved scan.pdf (5 MB → 1.4 MB, under 2 MB)" |
| `save-menu-fit-under.png` | 560 x 466 | The top of the same menu, cut from `save-menu-estimate.png` at x 24 to 584 and y 30 to 496 with `sips` on 10 December 2026, so the site's frame is the only edge: inside the menu panel's own 2 px border (x 16 to 17 and 590 to 591, y 16 to 17) and clear of its rounded corners. From "EXPORT OPTIONS" to the estimate line "About 1.4 MB, under 2 MB (now 5 MB)"; Flatten, Export as and the Save PDF button are left out. At 390 px it is drawn at its full 280 px |
| `saved-toast.png` | 710 x 62 | The same toast, cut from `saved-message.png` at x 6 to 716 and y 6 to 68 with `sips` on 10 December 2026: inside its 2 px border on the left, top and bottom (x 0 to 1, y 0 to 1 and 72 to 73) and clear of its rounded right end, which reaches into the capture at x 717 to 727 in rows 2 to 12 and 61 to 71. The text and the close button are whole |
| `after-sheet.jpg` | 1584 x 1224 | The saved file's page |

The two sheets are stored as JPEG at quality 90 (one encode with `sips` from
the lossless 2x capture): as PNG the grainy scan weighed 3,785,697 and
3,109,848 bytes; as JPEG 694,743 and 693,220. At full size the two encodings
show no difference in the text.

Since 16 December 2026 the page's top shows `after-sheet.jpg` once, beside
a size gauge drawn by the site from the two byte counts below (bars at
4,972,735 and 1,496,134 of 5,000,000 bytes, the coral line at 2,000,000).
`before-sheet.jpg` and `saved-toast.png`, the top's pictures until then,
are kept.

Figures read:

- The three sizes offered under "Fit under": 300 KB, 2 MB, 10 MB.
- Estimates for this scan, as the menu wrote them: 300 KB "About 237.9 KB,
  under 300 KB (now 5 MB)"; 10 MB "Already under 10 MB (4.9 MB)"; 2 MB "About
  1.4 MB, under 2 MB (now 5 MB)".
- Save toast: "Saved scan.pdf (5 MB → 1.4 MB, under 2 MB)".
- On disk: seed 4,972,735 bytes; saved file 1,496,134 bytes, under the
  2,000,000 the 2 MB choice counts.
- The app counts 1,000,000 bytes to a MB with one decimal, rounding a size
  that fits down (its `formatFileSize`): so 1,496,134 bytes shows as "1.4 MB"
  and 4,972,735 as "5 MB" (nearest) or "4.9 MB" (down, in the "Already under"
  line).
- The saved file's picture is still 3168 x 2448 px, a JPEG (DCTDecode, RGB);
  its stream went from 4,971,592 to 1,494,774 bytes. Only its compression
  changed, not its pixel size.
- Network during Save: the request log of the tab held one request, `GET
  chrome-extension://okkhcdhcfigngcjndfenppdhompkapoa/assets/compress.worker-B2wQo6XI.js`
  (the extension's own worker file); nothing to any other host.

## clean-scan

Seed: `scripts/seeds/notice-scan.pdf` (this repository; made by
`scripts/seeds/make-notice-scan.ts` from `scripts/seeds/notice-scan.html`),
241,781 bytes, one Letter page holding one 1700 x 2200 JPEG (200 dots per
inch) and no text: a fictional Harbor Lane Property Co. notice about a boiler
service, on grey paper turned 2 degrees, with paper grain and a scanner's
shadow along the left edge. No seed in the extension's `promo/seed/` is a
crooked grey scan (`scanned-letter.pdf` is turned 0.35 degrees on beige
paper).

Steps: open `notice-scan.pdf` at 100 %, window 1280 x 1500 (before sheet).
Window 1280 x 900; **Document tools** → **Recognize text (OCR)…**; tick
**Straighten** and **Whiten paper** (Greyscale left unticked; Language left at
English) (tick boxes, dialog); **Recognize text on 1 page**; result after
about 3 s (result message); **Find in document**, search `boiler`, zoom 150 %
(search hit); Save PDF. Open the saved file at 100 % (after sheet).

| Picture | Size (px) | What it shows |
|---|---|---|
| `before-sheet.jpg` | 1224 x 1584 | The seed's page: grey, turned 2 degrees. JPEG, as compress-visa-canada's sheets (PNG was 1,223,241 bytes) |
| `clean-up-ticks.png` | 1104 x 136 | The dialog's Clean up row: Straighten and Whiten paper ticked, Greyscale not, and the line under them |
| `recognize-dialog.png` | 1152 x 838 | The whole Recognize text dialog with those ticks, before the run |
| `result-message.png` | 1152 x 606 | The dialog after the run: "Recognized text on 1 page · 136 words", "Cleaned 1 scanned page" |
| `search-hit.png` | 1488 x 512 | The cleaned page at 150 % with the three hits for `boiler` (the first, in "Boiler service", orange; the others yellow) |
| `after-sheet.jpg` | 1224 x 1584 | The saved file's page: straight and white; the scanner's shadow stays as a faint grey band at the left edge, now slanted |

Cut from the pictures above with `sharp` (Astro's own image package, in
`node_modules`) on 10 December 2026 for the page's steps, each edge read pixel
by pixel before the cut:

| Picture | Size (px) | Cut from | What it shows |
|---|---|---|---|
| `clean-up-ticks-phone.png` | 730 x 54 | `clean-up-ticks.png` at x 0 to 730 and y 8 to 62 | The Clean up row alone: its ink runs x 19 to 710 and y 22 to 48, and the line under it starts at y 66. Its outer 3 rows and columns are pure white. Shown below 48em in place of the whole capture (552 px at 1x, so about 63 % at 390 px); at 390 px it is drawn at 96 % or more at both root sizes |
| `result-cleaned.png` | 852 x 230 | `result-message.png` at x 150 to 1002 and y 172 to 402 | Inside the dialog's grey result box (its interior #f7f7f7 runs x 44 to 1107 and y 151 to 422, with corners about 13 px round): the tick, "Recognized text on 1 page · 136 words", "Search, select and copy it now. Save to keep the text layer in the file." and "Cleaned 1 scanned page". Its outer 3 rows and columns are all #f7f7f7, so the site's frame is its only edge. One cut for every width: at 390 px it is drawn at 82 % (20 px root) and 84 % (16 px root) |
| `search-hit-phone.png` | 768 x 240 | `search-hit.png` at x 0 to 768 and y 0 to 240 | The heading, "Boiler service on Thursday 12 November" with its orange hit, and the first body line as far as the word gap after "heats" (x 762 to 774), with the yellow `boiler`; the next line starts at y 248. Its edges are the cleaned page's paper (no channel under 241). Shown below 48em in place of the whole capture (744 px at 1x, about 47 % at 390 px); at 390 px it is drawn at 91 % or more |

Figures read:

- Dialog before the run: "Recognize text (OCR)", "Runs on this device.
  Nothing is uploaded.", "1 page has no text and will be recognized.";
  Language English (the list: English, French, German, Italian, Portuguese,
  Russian, Spanish); "Languages in other scripts, such as Chinese or Arabic,
  are not built in yet."; Clean up: Straighten, Whiten paper, Greyscale, all
  unticked at first; "Ticked, a plain colour or grey scan is redrawn as one
  cleaned picture; a page with notes or marks is not straightened. Restore
  original undoes it."; Pages: "Unchanged. An invisible text layer is added
  that you can search, select and copy." with nothing ticked, and "Scans are
  redrawn as ticked, with an invisible text layer you can search, select and
  copy." once a box is ticked; "Each page takes a few seconds. A sideways
  page reads best turned upright first."; button "Recognize text on 1 page".
- After the run (about 3 s): toast "Recognized text on 1 page and cleaned 1
  scan. Save to keep them."; dialog "Recognized text on 1 page · 136 words",
  "Search, select and copy it now. Save to keep the text layer in the file.",
  "Cleaned 1 scanned page"; buttons "Restore original", "Find in document",
  "Done".
- Find bar: `boiler` "1 of 3".
- Save toast: "Saved notice-scan.pdf". Seed 241,781 bytes; saved file 184,071
  bytes. The saved page holds one 1700 x 2200 JPEG (240,847 bytes in the seed,
  160,978 after cleaning) and a text layer in an embedded `NotoSans-Regular`
  subset.
- The text layer of the saved file, read with pdf.js: 15 lines, 136 words,
  the same words in the same order as the text of the seed's HTML (compared
  word by word by a script); `boiler` found 2 times and `Boiler` once.
- Network during Save: the tab's request log, cleared just before, held no
  request.
- Not read: the angle Straighten turned. The seed was turned by 2 degrees in
  its HTML; the extension does not show the angle it measured.

### The full-page notice (the page's top from 16 to 20 December 2026)

Seed: `scripts/seeds/notice-scan-full.pdf` (this repository; made by
`node scripts/seeds/make-notice-scan.ts notice-scan-full` from
`scripts/seeds/notice-scan-full.html`, with headless Chrome 159), 299,511
bytes, one Letter page holding one 1700 x 2200 JPEG (298,566 bytes) and no
text: the notice above as a full page of text, on the same grey paper turned
2 degrees with the same grain and shadow. The word `boiler` stands near its
top (the heading "Boiler service on Thursday 12 November"), in its middle and
near its foot. `make-notice-scan.ts` with no name still writes
`notice-scan.pdf`, byte for byte as before (compared with `cmp`).

Extension: version 1.6.1 as built in the extension repository's `dist` folder
on 15 December 2026, copied and loaded unpacked (the copy of the redact run);
agent-browser 0.34.0's Chrome 152; light colour scheme; a fresh profile;
device scale factor 2.
`95fad01` was released as 1.7.0, with no change to `src/` but the privacy address.

Steps: window 1280 x 1500; open `notice-scan-full.pdf` from the home screen;
zoom 100 % (canvas 1224 x 1584 px); screenshot the canvas (before sheet).
**Document tools** → **Recognize text (OCR)…**; tick **Straighten** and
**Whiten paper** (Greyscale unticked, Language English); **Recognize text on
1 page**; **Done**; clear the tab's request log; Save PDF. Open the saved
file from the home screen at 100 %; screenshot the canvas (after sheet);
**Find in document** with `boiler`; read the three hit boxes the viewer draws
over the page.

| Picture | Size (px) | What it shows |
|---|---|---|
| `full-before-sheet.jpg` | 1224 x 1584 | The seed's page: grey, turned 2 degrees, text from the letterhead to the signature |
| `full-after-sheet.jpg` | 1224 x 1584 | The saved file's page: level and white; the scanner's shadow stays as a faint grey band at the left edge |

Both sheets are JPEG at quality 90, one encode with `sips` from the lossless
2x capture (as PNG, 1,339,368 and 638,421 bytes; as JPEG, 415,229 and
261,942).

The page highlights `boiler` on the after sheet with coral washes drawn by
the site at the viewer's own hit boxes, read in CSS px of the 612 x 792 page
at 100 % and doubled for the sheet: x 145.4, y 444.2, 66.8 x 21 (the
heading's "Boiler", the hit the viewer shows in orange); x 354.8, y 939.6,
57.8 x 21; x 599.2, y 1131, 57.8 x 21 (in px of 1224 x 1584; 28 %, 59 % and
71 % of the height). Each box holds its word's ink (x 146 to 212, 357 to 412
and 602 to 657), checked pixel by pixel. The page's washes run from the
middle of the word gap before each word to the middle of the gap after it
(the gaps: none before the heading's "Boiler", 213 to 220 after it; 348 to
356 and 413 to 421; 592 to 601 and 658 to 665), and 3 px above and below the
viewer's boxes: x 142 to 216, 352 to 417 and 596 to 662.

Figures read:

- Dialog before the run: as above, but the Language list held nine
  languages in this build: English, French, German, Italian, Portuguese,
  Russian, Serbian (Cyrillic), Serbian (Latin), Spanish. The pages keep the
  seven of the README for version 1.6.1.
- After the run: toast "Recognized text on 1 page and cleaned 1 scan. Save
  to keep them."; dialog "Recognized text on 1 page · 237 words", "Cleaned 1
  scanned page". A second run from the seed, timed in the page from the
  button's click to that line: 2.8 s, the same 237 words.
- Save toast: "Saved notice-scan-full.pdf". Seed 299,511 bytes; saved file
  257,169 bytes. The saved page holds one 1700 x 2200 JPEG of 233,051 bytes
  (298,566 in the seed) and a text layer in an embedded `NotoSans-Regular`
  subset.
- The text layer of the saved file, read with pdf.js: 23 lines, 237 words,
  the same words in the same order as the text of the seed's HTML (compared
  word by word by a script); `boiler` 2 times and `Boiler` once.
- Find bar on the saved file: `boiler` "1 of 3".
- Network during Save: the tab's request log, cleared just before, held no
  request.

## fill-from-excel

Seeds: `scripts/seeds/key-receipt.pdf` (3,297 bytes) and
`scripts/seeds/tenants.csv` (this repository; both made by
`scripts/seeds/make-key-receipt.ts`). A fictional Harbor Lane Property Co.
key receipt with five fields (text: Tenant name, Apartment, Keys issued,
Date; check box: Parking fob, on value `Yes`), and a three-row UTF-8 CSV
whose column names are the field names:

```
Tenant name,Apartment,Keys issued,Date,Parking fob
Priya Nair,2A,2,1 December 2026,Yes
Tomas Brandt,3C,3,1 December 2026,
Mei Okafor,4B,2,1 December 2026,Yes
```

Five fields, not six: the scout notes in the extension's
`promo/inventory.md` record that the Fields list scrolls and cuts its last
row at six. No seed in `promo/seed/` is a fillable form with a CSV (the lease
and the W-9 have fields but no list; the job and membership forms have no
fields).

Steps: home screen; upload both files into the **Fill from a spreadsheet**
tile's input (`[data-job="csv-fill"] input[type=file]`); window 1280 x 900;
wait 3 s (matching screen). Click **Save to folder…** once (see Not
captured). To get the filled files: reload; in the page, remove
`window.showDirectoryPicker`, so the extension takes its own route for a
browser without a folder picker; open the dialog the same way (footer now
"This browser cannot save into a folder, so the files come as one ZIP.");
**Download as ZIP**; unzip. Both routes hand the same bytes from the same
fill (`runCsvFill` gives `fillRow`'s bytes to either target; only the
container differs, read in the extension's `batchTarget.ts`). Open each
filled file from the home screen at 100 %.

The sheets in this folder are read from the viewer's page canvas
(`canvas.toDataURL`), not from a screenshot of the window, because the
viewer lays its own typing layer over form fields: on screen each filled
value shows twice, nearly on top of itself, and the tick shows as the
viewer's own box. The canvas is the same pdf.js drawing at the same 2x scale
as every other sheet, without that layer. Tested on the blank form: the
screenshot and the canvas differ in 0.2 % of colour values, all at glyph
edges, and look the same.

| Picture | Size (px) | What it shows |
|---|---|---|
| `before-sheet.png` | 1224 x 1584 | The blank form |
| `matching-screen.png` | 1140 x 1494 | The Fill from a spreadsheet dialog as Chrome shows it: FORM `key-receipt.pdf` "5 fields"; SPREADSHEET `tenants.csv` "3 rows · 5 columns"; SEPARATOR Comma; FIELDS, each with its column already chosen; FILE NAMES "Form name and row number"; "Each row is saved as its own PDF; none is replaced."; **Save to folder…**. Cut 6 px inside the dialog's own edge on every side (from the 1152 x 1506 capture, on 9 December 2026), as `redact/finder-list.png`: the dialog's 2 px border and its rounded corner, which reaches 7 px along the diagonal, are not drawn inside the site's own frame |
| `matching-fields.png` | 874 x 526 | The FIELDS list of the same dialog, cut from the same 1152 x 1506 capture at x 64 to 938 and y 716 to 1242 (inside the list's own top and bottom borders at y 713 to 714 and 1243 to 1244): each field's name, "Text · page 1" or `Check box: "Yes" ticks it · page 1`, and its column box as far as the column's name (the box's right end and arrow are cut off). Shown below 48em in place of the whole dialog, so its words are drawn at 80 % or more of their size at 390 px |
| `save-to-folder.png` | 522 x 98 | The buttons "Cancel" and **Save to folder…** at the foot of the same dialog, cut from the same capture at x 604 to 1126 and y 1394 to 1492 |
| `after-sheet.png` | 1224 x 1584 | `key-receipt row 2.pdf`: Priya Nair, 2A, 2, 1 December 2026, Parking fob ticked |
| `filled-row-3.png` | 1224 x 1584 | `key-receipt row 3.pdf`: Tomas Brandt, 3C, 3, 1 December 2026, not ticked |
| `filled-row-4.png` | 1224 x 1584 | `key-receipt row 4.pdf`: Mei Okafor, 4B, 2, 1 December 2026, ticked |
| `filled-fields-row-2.png`, `filled-fields-row-3.png`, `filled-fields-row-4.png` | 200 x 424 each | The filled fields of `after-sheet.png`, `filled-row-3.png` and `filled-row-4.png`, each cut at x 397 to 597 and y 279 to 703: the left part of the four text boxes (their left border is at x 399, their right one at x 1079; the longest value, "1 December 2026", ends at x 575) and the check box (y 605 to 634), with blank paper below it. The 21 px of empty box after the date keep the coral mark, 4 % in from the right edge, clear of the value. The values’ capitals and figures are 16 px tall in these 2x pictures (y 536 to 551 for the date), and Helvetica’s capitals are 0.72 of its size, so the values are about 11 pt: a cut 100 CSS px wide at 1x draws them at 12 px or more once it is drawn 108 px wide or wider. Cut on 9 December 2026 for the page’s top figure, three in a row at 390 px; recut the same day from x 395 to 583, whose date ran under the mark |

Figures read:

- Matching screen: every field's row says what it takes: "Text · page 1"
  for the four text fields, `Check box: "Yes" ticks it · page 1` for Parking
  fob; each column box already reads the same-named column ("Tenant name",
  "Apartment", "Keys issued", "Date", "Parking fob"); file names "Form name
  and row number" (the other choices: "From column <name>" for each column).
- After **Save to folder…** in this headless browser: no picker, no
  message, no change for 8 s.
- ZIP route, footer before the run: "This browser cannot save into a
  folder, so the files come as one ZIP."; button **Download as ZIP**.
- ZIP route, after the run: "Saved 3 files to Filled forms.zip"; rows
  `key-receipt row 2.pdf`, `key-receipt row 3.pdf`, `key-receipt row 4.pdf`,
  each "from Row 2 · 3.3 KB → 3.9 KB" (Row 3, Row 4). Rows are numbered as
  in the spreadsheet, the column names being row 1.
- On disk: form 3,297 bytes; filled files 3,902, 3,910 and 3,901 bytes; the
  ZIP 12,089 bytes.
- Read from each filled file with pdf-lib and pdf.js: the values above, and
  every field still a form field (5 per file: 4 text, 1 check box), so the
  filled copies stay fillable.
- Network during the ZIP run: the tab loaded two of the extension's own
  files (`assets/jszip.min-BwCxh0rq.js`, `assets/_commonjs-dynamic-modules-TDtrdbi3.js`);
  nothing to any other host.

## remove-personal-info

Seed: `scripts/seeds/garden-proposal.pdf` (this repository; made by
`scripts/seeds/make-garden-proposal.ts`), 4,136 bytes, one Letter page: a
fictional proposal from Lindqvist Design Studio to Harbor Lane Property Co.
It carries, besides the page: six document properties (Title, Author "Dana
Whitfield", Subject, Keywords, Creator, Created); a line of text under a
black box ("Our cost on this job is $8,750, a margin of 26 percent."); a note
by Dana Whitfield ("Take the cost line out before this goes to the
client."); a filled form field `approved_by` ("Jordan Ellis"); an attached
file `cost-notes.txt`; and in the page text a contact email ending in
`.example` and a 555-01xx phone number. No seed in `promo/seed/` carries an
author, a note and text under a box together.

Steps: open `garden-proposal.pdf` at 100 %, window 1280 x 1500 (before
sheet). Window 1280 x 900; **Document tools** → **Properties and
metadata…** (properties before); Cancel. **Document tools** → **Check before
sharing…**; wait 4 s; tick **Note by Dana Whitfield** (the step "tick what
should go"; everything else left as the list arrived); window 1280 x 1200 so
the whole list shows without scrolling (check list); **Save clean copy**
(saved message). Open the clean copy from the home screen at 100 %, window
1280 x 1500 (after sheet); window 1280 x 900; **Document tools** →
**Properties and metadata…** (properties after).

The two sheets are read from the viewer's page canvas, as fill-from-excel's,
because the page has a filled form field.

| Picture | Size (px) | What it shows |
|---|---|---|
| `before-sheet.png` | 1224 x 1584 | The seed's page: the black box, the note's yellow icon beside it, the contact lines, the filled "Approved by" field |
| `properties-before.png` | 1152 x 1062 | The Document properties dialog on the seed: "6 fields are filled in and will be written to the saved file.", Author "Dana Whitfield", Created "Dec 4, 2026, 10:00 AM" |
| `check-list.png` | 1152 x 2140 | The Check before sharing dialog, whole list: "11 found · 8 to leave out", the box text, six properties and the note ticked; the form field, email and phone not; the two footer lines; **Save clean copy** |
| `saved-message.png` | 768 x 152 | The toast: "Saved garden-proposal-clean.pdf · 8 chosen items left out · 1 area redacted; nothing under them can be copied or searched" |
| `after-sheet.png` | 1224 x 1584 | The clean copy's page: the black box stays, the note's icon is gone; contact lines and field as before |
| `properties-after.png` | 1152 x 1094 | Document properties on the clean copy: "This document will be saved with no metadata at all — no Info dictionary and no XMP packet.", every field "Not set", Created and Modified "Not recorded" |

Cut from the pictures above with `sharp` (Astro's own image package, in
`node_modules`) on 10 December 2026 for the page, each edge read pixel by
pixel before the cut. A cut's width in CSS px is half its pixel width; at
390 px a picture is drawn 358 px wide (16 px root) or 350 px (20 px root).

| Picture | Size (px) | Cut from | What it shows |
|---|---|---|---|
| `check-list-head.png` | 888 x 448 | `check-list.png` at x 41 to 928 and y 250 to 697 | The top of the list: TEXT UNDER A BOX with the ticked "Under a box" row and its line, and DOCUMENT PROPERTIES with the ticked Title and Author rows. Inside the dialog's 2 px border (x 0 to 1 and 1150 to 1151); the rows' left border (x 50 to 51) is 9 px in, and the cut ends 8 px after the longest line (x 920), so the rows' "Page 1" and "Whole file" column (x 965 to 1074) is left out. Starts below "11 found · 8 to leave out", whose "Select all" (x 864 to 968) the cut would split. Its outer 3 rows and left columns are pure white; on its right edge only the rows' borders cross it (runs of 2 px). The page's top figure: drawn at 80.6 % (16 px root) and 78.8 % (20 px root) at 390 px; the group labels (from x 51) and the longest line (to x 920) leave no 875 px cut that keeps a margin |
| `check-list-rows.png` | 872 x 636 | `check-list.png` at x 41 to 912 and y 1172 to 1807 | The rest of the list: COMMENTS AND MARKS with the ticked "Note by Dana Whitfield", FILLED FORM FIELDS with `approved_by` "Jordan Ellis", and PERSONAL DATA with "Email address" and "Phone number", those three unticked. The cut ends 6 px after the note's line (x 906); its outer 3 rows and left columns are pure white, and only the rows' borders cross its right edge. A step picture: drawn at 82.1 % (16 px root) and 80.3 % (20 px root) at 390 px |
| `properties-author-before.png` | 546 x 178 | `properties-before.png` at x 576 to 1121 and y 259 to 436 | AUTHOR (from y 269), its box holding "Dana Whitfield", and the hint "The name most often left behind by accident" (to y 395). Its outer 3 rows and columns are pure white; KEYWORDS starts at y 437 |
| `properties-author-after.png` | 546 x 178 | `properties-after.png` at x 576 to 1121 and y 291 to 468 | The same field on the clean copy: AUTHOR, "Not set", the same hint (the banner above is one line taller, so the field sits 32 px lower). Its outer 3 rows and columns are pure white; KEYWORDS starts at y 469. The coral mark runs down the box and most of the hint (y 41 to 128 of the cut, 0.23 to 0.72), so that its label stays inside the picture at a 20 px root on the 262 px picture at 320 px |
| `saved-message-cut.png` | 744 x 132 | `saved-message.png` at x 12 to 755 and y 10 to 141 | The whole toast's content (ink x 27 to 740, y 24 to 129), inside its 2 px border (x 0 to 1 and 766 to 767, y 0 to 2 and 150 to 151) and clear of its rounded corners. Its outer 3 rows and columns are pure white |

Figures read:

- Document tools menu on the seed: "Check before sharing… 7" (the count
  beside it); on the clean copy the item shows no count.
- Properties on the seed: "Document properties", "Written into the file
  when you save", "6 fields are filled in and will be written to the saved
  file."; Title "Courtyard planting proposal", Author "Dana Whitfield",
  Subject "Courtyard planting, Building B", Keywords "courtyard, planting,
  Building B", Creator "Local PDF Studio website seed", Producer "Not set";
  Created "Dec 4, 2026, 10:00 AM" (the seed says 09:00 UTC; shown in the
  browser's time zone); Modified "Set to the moment you save"; buttons
  "Remove all", "Cancel", "Apply". Each field's hint, e.g. Author: "The name
  most often left behind by accident".
- Check before sharing, as it arrives: "Read on this page — nothing is
  uploaded"; "11 found · 7 to leave out"; groups and rows: TEXT UNDER A BOX
  "Under a box" (the $8,750 line, Page 1); DOCUMENT PROPERTIES Title, Author,
  Subject, Keywords, Creator, Created (each "Whole file"); COMMENTS AND MARKS
  "Note by Dana Whitfield" (Page 1); FILLED FORM FIELDS `approved_by` "Jordan
  Ellis" (Page 1); PERSONAL DATA "Email address", "Phone number" (Page 1).
  Ticked at first: the box text and the six properties (7). Not ticked at
  first: the note, the form field, the email and the phone. After ticking
  the note: "11 found · 8 to leave out". Buttons "Select all", "Clear",
  "Cancel", "Save clean copy".
- Footer lines: "Untick anything you want to keep. The open document stays
  as it is; the copy is saved beside it with “-clean” added to its name."
  and "Left out of every saved copy: 1 file in the attachment list."
- Save toast: "Saved garden-proposal-clean.pdf · 8 chosen items left out · 1
  area redacted; nothing under them can be copied or searched".
- On disk: seed 4,136 bytes; clean copy 2,125 bytes. The seed was the same
  file afterwards (same SHA-1 before and after).
- Read from the clean copy with pdf-lib and pdf.js: the Info dictionary is
  empty (no Title, Author, Subject, Keywords, Creator, CreationDate, and no
  ModDate written) and there is no XMP; no attached file (no `/Names`
  tree); no note (the page's only annotation is the form field's widget);
  the $8,750 line is gone from the page text; the black box is still drawn;
  `approved_by` still a form field holding "Jordan Ellis"; the email, the
  phone and the name "Dana Whitfield" in the contact lines still in the page
  text (their rows were not ticked).
- Check before sharing on the clean copy: "3 found · 0 to leave out":
  `approved_by` "Jordan Ellis", "Email address", "Phone number".
- The field's value is drawn again on save: in the after sheet "Jordan
  Ellis" starts a few pixels further left than in the before sheet.
- Network during Save clean copy: the tab's request log, cleared just
  before, held one request, `GET chrome-extension://okkhcdhcfigngcjndfenppdhompkapoa/assets/redaction.worker-DdRInB58.js`
  (the extension's own worker file); nothing to any other host.

### The full-page proposal (the page's top from 16 to 20 December 2026)

Seed: `scripts/seeds/garden-proposal-full.pdf` (this repository; made by
`node scripts/seeds/make-garden-proposal.ts full`), 5,293 bytes, one Letter
page: the proposal above as a full page of text, with sections on the
planting, the schedule and the first year's care, carrying the same six
properties, line under a black box, note, filled form field, attached file,
email address and phone number. The script with no argument still writes
`garden-proposal.pdf`, byte for byte as before (compared with `cmp`).

Extension: version 1.6.1 as built in the extension repository's `dist` folder
on 15 December 2026, copied and loaded unpacked (the copy of the redact run);
agent-browser 0.34.0's Chrome 152; light colour scheme; a fresh profile;
device scale factor 2.
`95fad01` was released as 1.7.0, with no change to `src/` but the privacy address.

Steps: window 1280 x 1500; open `garden-proposal-full.pdf` from the home
screen; zoom 100 %. **Document tools** → **Check before sharing…**; wait 4 s;
tick **Note by Dana Whitfield**; clear the tab's request log; **Save clean
copy**. Open the clean copy from the home screen at 100 %; **Document
tools** → **Check before sharing…**. Each sheet was read from the page's
canvas (its own pixels, with `toDataURL`) after a 6 s wait at 100 %: a
screenshot of the canvas's place on screen also takes the viewer's own box
for the form field, which draws `Jordan Ellis` a second time a few pixels
off.

| Picture | Size (px) | What it shows |
|---|---|---|
| `full-before-sheet.png` | 1224 x 1584 | The seed's page: a full page of text, the black box with the note's yellow icon beside it, the contact lines, the filled "Approved by" field near the foot |
| `full-after-sheet.png` | 1224 x 1584 | The clean copy's page: the black box stays, the note's icon is gone; contact lines and field as before |

The page's top draws, beside `full-before-sheet.png`, the rows of the list
below with their values as the list showed them, and the attached file its
foot names; the five properties after Author are one row there.

Figures read:

- Document tools menu on the seed: "Check before sharing… 7".
- Check before sharing, as it arrived: "Read on this page — nothing is
  uploaded"; "11 found · 7 to leave out"; TEXT UNDER A BOX "Under a box",
  "Our cost on this job is $8,750, a margin of 26 percent." (Page 1);
  DOCUMENT PROPERTIES Title "Courtyard planting proposal", Author "Dana
  Whitfield", Subject "Courtyard planting, Building B", Keywords "courtyard,
  planting, Building B", Creator "Local PDF Studio website seed", Created
  "Dec 4, 2026, 10:00 AM" (each "Whole file"); COMMENTS AND MARKS "Note by
  Dana Whitfield", "Take the cost line out before this goes to the client."
  (Page 1); FILLED FORM FIELDS `approved_by` "Jordan Ellis" (Page 1);
  PERSONAL DATA "Email address" `dana.whitfield@lindqvist-design.example`,
  "Phone number" "(212) 555-0142" (Page 1). Ticked at first: the box text and
  the six properties. After ticking the note: "11 found · 8 to leave out".
  Foot: "Left out of every saved copy: 1 file in the attachment list."
- Save toast: "Saved garden-proposal-full-clean.pdf · 8 chosen items left
  out · 1 area redacted; nothing under them can be copied or searched".
- On disk: seed 5,293 bytes; clean copy 2,464 bytes. The seed was the same
  file afterwards (the same SHA-1 as a fresh print of it).
- Read with pdf.js: the seed's Info dictionary holds Title, Author, Subject,
  Keywords, Creator and CreationDate, its annotations a note and the
  `approved_by` widget, its attachments `cost-notes.txt`. The clean copy's
  Info dictionary is empty and it has no XMP, no attachment and no note (its
  only annotation is the widget, still holding "Jordan Ellis"); the $8,750
  line is gone from its text; the email address, the phone number and the
  name in the contact lines are still in it.
- Check before sharing on the clean copy: "3 found · 0 to leave out":
  `approved_by` "Jordan Ellis", "Email address", "Phone number"; the menu
  item shows no count.
- Network during Save clean copy: the tab's request log, cleared just
  before, held one request, `GET chrome-extension://gnpgofbpofldndnhffgfgpodcchnkdjd/assets/redaction.worker-DdRInB58.js`
  (the extension's own worker file, under this copy's own ID); nothing to
  any other host.

### The courtyard proposal (the page's figures since 20 December 2026)

The page's top is the film since 20 December 2026. Its document is the
courtyard proposal, so What you get, why not and the answers give this run
on the same file. Seed: `scripts/seeds/courtyard-proposal.pdf` (made by
`node scripts/seeds/make-garden-proposal.ts film`), 4,530 bytes (SHA-1
`eb7d8c4b…75028`), one Letter page: the full-page proposal with no line under
a black box and no form field, carrying six properties, a note, an attached
file (`cost-notes.txt`, 78 bytes), an email address and a phone number.

Extension: version 1.7.0 as built in the extension repository's `dist`
folder (its manifest reads 1.7.0), loaded unpacked; agent-browser 0.34.0's
Chrome 152; light colour scheme; a fresh profile; device scale factor 2;
20 December 2026.

Steps: window 1280 x 1500; open `courtyard-proposal.pdf` from the home
screen; zoom 100 %. **Document tools** → **Properties and metadata…**; close
it. **Document tools** → **Check before sharing…**; tick **Note by Dana
Whitfield**; clear the tab's request log; **Save clean copy**. Open the clean
copy from the home screen at 100 % and screenshot the canvas; **Document
tools** → **Check before sharing…**, then **Properties and metadata…**.

| Picture | Size (px) | What it shows |
|---|---|---|
| `courtyard-after-sheet.png` | 1224 x 1584 | The clean copy's page: the text, the email address and the phone number as before, the note's yellow icon gone; the page's link preview shows it |

Figures read:

- Document tools menu on the seed: "Check before sharing… 7".
- Properties and metadata on the seed: "6 fields are filled in and will be
  written to the saved file."; Author "Dana Whitfield"; Created "Dec 4,
  2026, 10:00 AM".
- Check before sharing, as it arrived: "Read on this page — nothing is
  uploaded"; "9 found · 6 to leave out": DOCUMENT PROPERTIES Title, Author,
  Subject, Keywords, Creator and Created (each "Whole file", ticked);
  COMMENTS AND MARKS "Note by Dana Whitfield" (Page 1, unticked); PERSONAL
  DATA "Email address" and "Phone number" (Page 1, unticked). Foot: "Left
  out of every saved copy: 1 file in the attachment list." After ticking the
  note: "9 found · 7 to leave out".
- Save toast: "Saved courtyard-proposal-clean.pdf · 7 chosen items left
  out".
- On disk: seed 4,530 bytes; clean copy 3,412 bytes. The seed was the same
  file afterwards (the same SHA-1).
- Network during Save clean copy: the tab's request log, cleared just
  before, held no request. Control: two fetches made from the same tab
  afterwards were both logged.
- The clean copy: the Document tools menu shows no count; Check before
  sharing reads "2 found · 0 to leave out" (the email address and the phone
  number), with no attachment line at its foot; Properties and metadata
  shows every field empty (Author "Not set") and Created "Not recorded".
- Read with pdf.js 5.4.624: the seed holds six Info fields, one attachment
  and one note annotation. The clean copy has no Info fields (its trailer
  points to an empty Info dictionary, so the page says "no properties", not
  that the dictionary is gone), no XMP, no attachment and no annotation; its
  text still holds the email address, the phone number and the name in the
  contact lines.

## Films

The job pages' films, in `public/videos/` (each `<page id>.mp4`), were
recorded by the owner by hand from the recording script and cut on
20 December 2026: H.264, 1920 x 1046 px, 30 frames a second, one picture
track and no sound track, the movie box at the front. Lengths, as each
file's movie header reads them: fill-from-excel 19.167 s, redact 30.134 s,
edit-text 21.167 s, clean-scan 21.734 s, remove-personal-info 38.167 s,
compress-visa-canada 19.167 s.

Their posters, `src/assets/films/<page id>-poster.png`, are made by
`npm run posters` at 1520 x 828 px: words only on the desk colour, no
screenshot (the owner, 20 December 2026) and no painted Play button (the
owner, 21 December 2026). The words are centred in the top 278 of 414 px of
the poster's layout (its top 67 %), above Chrome's bar; the lowest word of
each poster ends between rows 454 and 506 of 828 (compress-visa-canada's
name takes two lines).

## Seen on the way

Not part of any page's plan; recorded because a page could be asked about it.

- Saving drops the document's language and raises the version. Read with
  pdf.js: `rent-letter.pdf` and `tenant-ref.pdf` are PDF 1.4 with Language
  "en"; their saved files are PDF 1.7 with no Language. Title and Producer
  are kept.
- The viewer draws a filled form field twice on screen (its typing layer
  over the field's own drawing); see fill-from-excel. Files the extension
  saves are not affected: pdf.js draws each value once from the saved file.

## Differs from the plan

- **redact, top figure.** The plan's strip shows "searching for the name in
  the saved file finds nothing". The finder boxes email addresses and phone
  numbers, not names, so after it the name is still in the file: searching
  `Jordan Ellis` in the saved file finds "1 of 2". The strip in this folder
  searches for a removed email address, `jordan.ellis@mail.example`: "No
  matches". A name is removed only by a box the person draws (or by Redact
  all matches in the find bar, which this run did not use).
- **edit-text, top figure.** The edited paragraph re-wraps: after the edit
  its second line runs about 12 pt past the right edge of the letter's other
  lines (540.6 pt against 528.7 pt). The status still reads "Verified", whose
  tooltip says nothing changed *outside* the edited text. The plan says the
  change is kept "only if nothing else on the page moves"; that holds for the
  page outside the paragraph, not for the line breaks inside it. In the
  full-page letter run of 16 December 2026 no line break moved, but the
  rent line ended 0.6 pt further right and the next line sat 0.4 pt lower
  (see that run).
- **remove-personal-info, attachments.** The plan lists attachments among
  what the check shows. They are not a row in the list: the dialog's footer
  says "Left out of every saved copy: 1 file in the attachment list.", so an
  attached file cannot be kept or chosen; it is always left out.
- **remove-personal-info, "tick what should go".** The list arrives with the
  text under a box and the six properties already ticked ("7 to leave out");
  the note, the filled form field, the email and the phone arrive unticked.
  The dialog's own words are "Untick anything you want to keep." To leave
  the note out this run ticked it; the email and phone stayed in the clean
  copy because their rows were not ticked.

## Not captured

- **fill-from-excel, "the folder of results".** The run behind **Save to
  folder…** opens Chrome's own folder picker. This headless browser shows
  no picker (a trusted click changed nothing for 8 s), and a script cannot
  answer a visible one on this computer (System Events: "osascript is not
  allowed assistive access"). So there is no folder, and no picture of the
  dialog's "Saved 3 files to <folder>" list as Chrome shows it. The ZIP
  route's list reads "Saved 3 files to Filled forms.zip"; it is not
  committed as a picture, because Chrome users see the folder route.
- **home, `network-panel.png`.** Not present at the start of the run, so
  nothing to add; DevTools' Network panel is not something this browser
  automation can photograph.
