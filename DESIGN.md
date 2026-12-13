# Design

The look of localpdfstudio.com. Every value here is a custom property in
`src/styles/tokens.css`; change both together.

## The idea: the page is the hero

The product works on documents, so the site shows documents. Every job is shown
on a real sheet of paper: before on the left, after on the right, with one thin
coral bracket and a short label marking what changed. Headlines are set in a
serif, like the documents themselves. The background is warm paper, not a dark
glow. There are no illustrations and no decoration; if something is on the
page, it is the product or the result.

The store pictures stay as they are (dark frame, white headline). The site
shares their two anchors: the navy as ink and the coral as the one accent.

## Colour

One accent, used sparingly. Contrast figures are WCAG ratios, measured; small
text needs 4.5, large text and meaningful borders 3.

| Name | Token | Light | Used for | Contrast |
|---|---|---|---|---|
| Paper | `--paper` | `#fbfaf7` | Page background | |
| Desk | `--desk` | `#f3f1ec` | Bands behind document figures | |
| Sheet | `--sheet` | `#ffffff` | Document sheets and screenshots | |
| Ink | `--ink` | `#0b1220` | Headings and body text (the navy of the store pictures) | 17.9 on paper |
| Ink, soft | `--ink-soft` | `#4a5265` | Secondary text, captions | 7.5 on paper, 6.9 on desk |
| Rule | `--rule` | `#e3dfd6` | Hairlines, decoration only | |
| Rule, strong | `--rule-strong` | `#8a8577` | Borders that carry meaning | 3.5 on paper |
| Coral | `--coral` | `#ff385c` | Marks only: the bracket on figures, the focus ring, the logo | 3.4 on paper, so never text |
| Coral, deep | `--coral-deep` | `#c8093a` | Button fill with a white label, and links | 5.9 under white; 5.7 on paper |

White text on the product's coral measures 3.5, below what small text needs,
which is why the button uses the deeper red. Its hover colour is `#a3072f`
(8.0 under white).

**Dark mode** follows the visitor's system setting; there is no switch.

| Name | Dark | Contrast |
|---|---|---|
| Paper | `#0b1220` | |
| Desk | `#141b2b` | |
| Ink | `#eef0f4` | 16.4 on paper |
| Ink, soft | `#a5adbd` | 8.3 on paper, 7.6 on desk |
| Links | `#ff6b86` | 6.9 on paper |
| Button | coral `#ff385c` with a navy `#0b1220` label; hover `#ff6b86` | 5.3; hover 6.9 |
| Step numbers | `#ff6b86` (deep coral is only 3.2 on navy) | 6.9 on paper |
| Rule | `#283246` | hairlines, decoration only |
| Rule, strong | `#7a8396` | 4.9 on paper, 4.5 on desk |

Document sheets stay white in both modes, as paper does. The dark Rule, Rule
strong, step-number and hover values were set with the foundation; the plan
left them open.

## Typography

Two open-licence fonts, served from this domain. Nothing is fetched from Google.

- **Headlines: Newsreader**, weight 500. A serif made for reading on screens,
  drawn finer at large sizes. It ties the page to the documents it is about and
  away from the usual tool-site look.
- **Text and buttons: Atkinson Hyperlegible Next.** Drawn by the Braille
  Institute so that look-alike characters (0 and O, 1 and l) are easy to tell
  apart, which suits pages full of file sizes, account numbers and form fields.
- **File names, sizes, keys:** the system's monospace font (no download).

| Role | Font | Size | Weight | Line height | Token |
|---|---|---|---|---|---|
| Page headline (H1) | Newsreader | 36 to 56 px, fluid | 500 | 1.08 | `--text-h1` |
| Section headline (H2) | Newsreader | 26 to 34 px, fluid | 500 | 1.15 | `--text-h2` |
| Step and question headings (H3) | Atkinson | 19 px | 700 | 1.3 | `--text-h3` |
| Lead paragraph | Atkinson | 20 px | 400 | 1.5 | `--text-lead`, `.lead` |
| Body | Atkinson | 17 px | 400 | 1.6 | `--text-body` |
| Captions, notes | Atkinson | 14 px | 400 | 1.45 | `--text-caption`, `.caption` |
| Labels ("Before", "After", "In short") | Atkinson | 13 px capitals, spaced | 700 | | `--text-label`, `.label` |
| Step numbers | Newsreader | 40 px, deep coral | 500 | | `--text-step`, `.step-number` |
| Job name in the home page's job row | Newsreader | 24 px | 500 | 1.2 | `--text-job` |

Sizes are set in rem, relative to the reader's browser setting; the pixel
figures are at the default 16 px. Fluid sizes grow from the 320 px width to the
1440 px width. Lines of body text hold 60 to 70 characters: the 480 px text
column (`--measure`) holds 61 to 62 of 17 px Atkinson, measured at both root
sizes.

- Headings (H1 to H3) wrap balanced, so no line ends on one short word.
- A figure and its unit never part: they are joined by a no-break space
  (`34,040&nbsp;bytes`), dates (`time`) do not wrap, and a short code
  address (`chrome-extension://`) is kept on one line (`.nowrap`).
- The extension's control names (**Find personal data…**, **Mark 6 for
  redaction**) are set in bold, as the extension's own buttons read, through
  `Control` or `Words`. They and the product's name (`ProductName`) carry
  `translate="no"`, so a translated page still names the buttons the
  extension shows: its menus are in English only. Code and keyboard text (a
  file name, a value to type, the extension's menu paths) carries it too; a
  menu path of Chrome's own does not, as Chrome shows its settings in the
  language it is set to.

Each font file is cut down to the characters English needs: Google Fonts'
"latin" set plus the letters of the maker's name (ć, č, đ, š, ž). Newsreader
keeps its optical-size axis from 24 to 72 at weight 500, so large headlines get
the finer display drawing; Atkinson keeps weights 400 to 700 in one variable
file. The two files total **67,180 bytes (67.2 KB)** against a target of
110 KB; the test suite measures them on every run. Neither font carries arrows
(→) or other symbols outside that set, and the suite fails a page whose text
uses one. `scripts/subset-fonts.py` re-cuts them; their licences are in
`public/fonts/`.

## Layout

- Width up to 1152 px, twelve columns, 24 px gutters (16 px on phones). Text
  columns stop at 480 px (`--measure`, 30rem); so do figure captions, the "In
  short" list, the limits list and the job row's sentence.
- Left-aligned throughout. The top of a page splits 5 columns of text, 7 of
  figure. On phones the order is headline, lead, button, figure; on a job page
  the product's definition sentence sits under the button as a caption, before
  the figure.
- From 75em (1200 px) a step with a picture puts it beside its text (5 columns
  of text, 6 of picture), and the home page's feature list runs in two
  columns. Below that both stack, so no text column falls under 60 characters
  a line.
- Space between sections: 112 px on desktop, 72 px on phones, with a hairline,
  not a coloured band. The footer's hairline counts as one for the space above
  it: the last section's own space is the whole gap above it. Below it the
  footer keeps its own 3rem (48 px at the default font size) to its first
  heading. Only figure bands use the desk colour.
- Corners: 2 px on sheets (paper), 8 px on screenshots and buttons. One shadow,
  only under sheets.
- Buttons are 48 px tall at the default font size (the header's small button,
  40 px), and the label stays on one line at Chrome's Large font size too: the
  phone's label is "Send to my computer" because "Send this page to my
  computer" took two lines there below 392 px. Below 22.5em (360 px) their side padding narrows to 16 px. No movement
  except a 150 ms colour change on hover and focus. The demo video plays on
  click.

"Phones" means below 48em (768 px at the default font size). Layout sizes are
in rem too, so they keep their proportions at Chrome's Large font size.

## Pictures

- Every picture is the real extension or its real output, made with the
  fictional seed documents (never a real person's file), at double resolution,
  cropped tight to the thing being described.
- A capture of a panel is cut inside the panel's own edge, so the site's
  hairline frame is the only edge: the panel's border and rounded corners
  inside the frame read as a double edge.
- The first figure at a page's top carries the coral bracket and its short
  label on what changed, as the sheets do (`Screenshot`'s `mark`). The label
  sits on a scrap of white sheet paper, so it reads where it falls over the
  document's text.
- A step picture must show its control's words at 80 % or more of their size
  in the extension on a 390 px phone. One that cannot (a tall list) gets a
  phone crop: a tighter cut of the same capture, around the control the step
  names, which replaces it below 48em (`Step`'s `screenshot.phone`).
- The five store screenshots are not reused as they are: their headline is part
  of the picture, and words inside a picture do little for search.
- Before and after sit side by side, not behind a slider.
- Each picture has a written description (alt text), fixed dimensions so the
  page does not jump, modern formats with a fallback, and loads late when it is
  below the first screen.
- Each page gets a 1200 x 630 link-preview picture (paper background, the
  headline, the after sheet), so links posted on Reddit, Product Hunt and
  Hacker News show a preview. `npm run previews` makes them into `public/og/`;
  until a page has its after-sheet picture (`previewSheet` in the registry),
  its preview shows the headline alone.

## What the site will not have

These are rules. A change that breaks one is wrong, however good it looks.

1. No gradient text.
2. No glows.
3. No glass cards.
4. No emoji.
5. No three columns of icons.
6. No stock illustrations.
7. No logo wall.
8. No "trusted by" counts and no testimonials (there are two ratings).
9. No carousels.
10. No effects on scroll.
11. No pop-ups.
12. No cookie banner (the site sets no cookies, so it needs none).
13. No chat bubble.
14. No "seamless", "effortless", "powerful" or "unlock" in the text, and no
    "really" outside a question heading (where it is the searcher's own
    word). The test suite fails a page that uses one. Text copied word for
    word from another document (the extension's privacy policy) is marked
    `data-verbatim` and is exempt from this and every other word rule.
15. Sentences say what happens and give the figure ("a 2.4 MB scan is saved at
    1.2 MB"), never an adjective in its place.

## Parts used on every page

Header, footer, install button, document sheet, before-and-after pair, "In
short" answer box, numbered step, limits list, question list, job row (home
page), final install band, and "Send to my computer".

**The install button.** Label: "Add to Chrome, free". Under it: "Chrome on a
computer. No account." On a phone the main button becomes "Send to my computer"
(the phone's own share sheet, or copy the link), with the store link as plain
text below. In Firefox or Safari the note reads "Needs Chrome on a
computer."

**The final install band.** Heading: "Free, and your PDFs stay on your
computer." It holds in every install state, so on a phone it does not ask for
what the button under it says to do later, on a computer. The extension's
version and the day the pages were checked appear once, in the footer.

The install button's state is chosen before the page paints, from the
browser's identification string (`src/lib/install-state.ts`): a phone first,
then Firefox or Safari, and the store button for everything else. With scripts
off the store button shows. In Firefox or Safari the button stays and only the
note under it changes. The header's small button is a store link in every
state: the phone label does not fit beside the logo at 320 px at Chrome's Large
font size (two lines, 60 px).

Built so far: the header, the footer, and the job page's parts in
`src/components/`: the install button (`InstallButton`, with "Send to my
computer"), the document sheet with its coral bracket (`DocumentSheet`), the
before-and-after pair (`BeforeAfter`), the cropped screenshot (`Screenshot`),
the "In short" box (`InShort`), the numbered step (`Step`), the limits list
(`LimitsList`), the question list (`Question`), the final install band
(`InstallBand`) and the breadcrumbs. `src/layouts/JobPageLayout.astro` puts
them in the template's order. The job row (`JobRow`) came with the home page:
the job's name in the serif as the link (the whole row takes the click), one
sentence on the result, and the after sheet small right after it, with a
hairline above each row like a table of contents (the next section's hairline
closes the list). The coral mark (`Mark`) is shared by sheets and screenshots.
`Control` sets a control name in a page's own text, `Words` does it for text
from the registry or `site.ts` (`src/lib/words.ts` keeps the list of control
names), and `ProductName` writes the product's name.
