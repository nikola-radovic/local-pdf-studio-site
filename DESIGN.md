# Design

The look of localpdfstudio.com. Every value here is a custom property in
`src/styles/tokens.css`; change both together.

## The idea: the page is the hero

The product works on documents, so the site shows documents. Every job is shown
on a real sheet of paper: before on the left, after on the right, with one thin
coral bracket and a short label marking what changed. Headlines are set in a
serif, like the documents themselves. The background is warm paper, not a dark
glow. There are no illustrations and no decoration: what is on the page is the
product, its result, or a small icon beside the words it stands for.

The store pictures stay as they are (dark frame, white headline). The site
shares their two anchors: the navy as ink and the coral as the one accent.

## Colour

One accent, used sparingly. Contrast figures are WCAG ratios, measured; small
text needs 4.5, large text and meaningful borders 3.

| Name | Token | Light | Used for | Contrast |
|---|---|---|---|---|
| Paper | `--paper` | `#fbfaf7` | Page background | |
| Desk | `--desk` | `#f3f1ec` | Cards that are links, icon tiles | |
| Sheet | `--sheet` | `#ffffff` | Document sheets and screenshots | |
| Ink | `--ink` | `#0b1220` | Headings and body text (the navy of the store pictures) | 17.9 on paper |
| Ink, soft | `--ink-soft` | `#4a5265` | Secondary text, captions | 7.5 on paper, 6.9 on desk |
| Rule | `--rule` | `#e3dfd6` | Hairlines, decoration only | |
| Rule, strong | `--rule-strong` | `#8a8577` | Borders that carry meaning | 3.5 on paper |
| Coral | `--coral` | `#ff385c` | The one accent, the extension's primary colour: button fill (navy label), a link's underline (`--link-line`), the bracket on figures, the focus ring, the logo; never small text on the page | 3.4 on paper, 3.1 on desk; 5.3 under navy |

The owner chose the extension's own primary colour for every accent on 16
December 2026, so the site and the extension share one coral. As text it
measures below the 4.5 that small text needs (3.4 on paper, 3.5 under white),
so on 16 December 2026 the owner kept it as the button fill and the line
under a link, not as text: in light mode a button takes the navy label dark
mode has (`#0b1220`, 5.3), and a link is ink (`--link`) with a coral
underline. The button's hover colour is dark mode's lighter coral `#ff5475`,
the extension's dark hover, in both modes (6.0 under navy): navy on the
extension's light hover `#e00b41` measures 3.8. The outlined button's hover
fill is the extension's secondary hover grey, `#f2f2f2`. The logo keeps the deeper red `#c8093a` in its
two faint pen strokes: they are part of the mark.

**Dark mode** follows the visitor's system setting; there is no switch.

| Name | Dark | Contrast |
|---|---|---|
| Paper | `#0b1220` | |
| Desk | `#141b2b` | |
| Ink | `#eef0f4` | 16.4 on paper |
| Ink, soft | `#a5adbd` | 8.3 on paper, 7.6 on desk |
| Links | coral `#ff385c`, the extension's dark primary too | 5.3 on paper, 4.9 on desk |
| Button | coral `#ff385c` with a navy `#0b1220` label; hover `#ff5475`, the extension's | 5.3; hover 6.0 |
| Outlined button's hover | `#273244`, the extension's dark secondary hover | ink on it 11.3 |
| Rule | `#283246` | hairlines, decoration only |
| Rule, strong | `#7a8396` | 4.9 on paper, 4.5 on desk |

Document sheets stay white in both modes, as paper does. The dark Rule, Rule
strong, step-number and hover values were set with the foundation; the plan
left them open.

**Ink sections.** Two sections stand on the ink colour: "Why it stays on your
computer" on the home page, and the last install row wherever a page has one.
They are drawn with dark mode's own values, by new names for the same values
(`--dark-*`), so no colour is added. In dark mode an ink section takes the
dark desk, one step lighter than the page. The install button keeps its fill
there: coral on navy measures 5.3, on the dark desk 4.9. Card outlines on ink measure 1.5 and 1.3: decoration only, as
every hairline is.

The home page's drawn letter stays light in both modes, as a sheet does, and
takes light values by name (`--sheet-*`). Its dimmed paragraphs are the
light Ink, soft on white, 7.8, and the edited paragraph full ink, 18.7: the
dimmed words read as text, since the text alternative names the bar, the
letter's sender and addressee and the new rent, not every word (the owner,
16 December 2026).
The fill page's drawn key receipts are sheets too: white in both modes, in
`--sheet-ink`, each named by its own text alternative.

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
| Section headline (H2) | Newsreader | 28 to 40 px, fluid | 500 | 1.12 | `--text-h2` |
| Step and question headings (H3) | Atkinson | 19 px | 700 | 1.3 | `--text-h3` |
| Lead paragraph | Atkinson | 20 px | 400 | 1.5 | `--text-lead`, `.lead` |
| Body | Atkinson | 17 px | 400 | 1.6 | `--text-body` |
| Prose beside its heading | Atkinson | 18 px | 400 | 1.6 | `--text-reading`, `.reading` |
| Text in a card or a narrow column | Atkinson | 16 px | 400 | 1.55 | `--text-narrow`, `.narrow-text` |
| Captions, notes | Atkinson | 14 px | 400 | 1.45 | `--text-caption`, `.caption` |
| Labels ("Before", "After", the footer's headings) | Atkinson | 13 px capitals, spaced | 700 | | `--text-label`, `.label` |
| Step numbers | Atkinson Hyperlegible Next | 16 px, ink, in a 40 px desk circle | 700 | | `.step-number` |
| Job name in the home page's job card | Newsreader | 24 px | 500 | 1.2 | `--text-job` |

Sizes are set in rem, relative to the reader's browser setting; the pixel
figures are at the default 16 px. Fluid sizes grow from the 320 px width to the
1440 px width. Lines of body text hold 60 to 70 characters: the 480 px text
column (`--measure`) holds 61 to 62 of 17 px Atkinson, measured at both root
sizes. Prose beside its heading holds 60 to 70 too, in its 512 px column
(`--measure-reading`). Text in a card or a narrow column holds 35 to 50, in a
336 px column at most (`--measure-narrow`).

- Headings (H1 to H3) wrap balanced, so no line ends on one short word.
- A figure and its unit never part: they are joined by a no-break space
  (`34,040&nbsp;bytes`), dates (`time`) do not wrap, and a short code
  address (`chrome-extension`) is kept on one line (`.nowrap`). Short means
  what the line holds at 320 px with Chrome's Large font: 17 code characters
  in a step, 18 in a card, 19 in other text and 28 in a caption (measured
  16 December 2026).
- The extension's control names (**Find personal data…**, **Mark 6 for
  redaction**) are set in bold, as the extension's own buttons read, through
  `Control` or `Words`. They and the product's name (`ProductName`) carry
  `translate="no"`, so a translated page still names the buttons the
  extension shows: its menus are in English only. Code and keyboard text (a
  file name, a value to type, the extension's menu paths) carries it too; a
  menu path of Chrome's own does not, as Chrome shows its settings in the
  language it is set to. The extension's other words a page quotes (a
  dialog's message, a row's label, a setting's name in the copied policy)
  carry it too, inside the page's quotation marks (`Message`).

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
  columns stop at 480 px (`--measure`, 30rem), prose beside a heading at
  512 px and text in a card or a narrow column at 336 px. A figure's caption
  runs the figure's full width instead, its left edge on the figure's.
- Left-aligned throughout. **The section pattern**, on every page: the heading
  at the page's left edge, and the section's content under it across the
  whole container, in 2, 3 or 4 columns (`.section-head`, `.cols-*`). No
  section is narrower than the page. A section that opens with prose sets it
  beside its heading, at 18 px (`.reading`): from 60em the heading takes 4 of
  the 12 columns and the prose starts at column 5; from 75em, where the
  container stops growing, the heading takes 6 and the prose starts at column
  7, the line a two-column grid's second column starts on. The heading's first
  line is level with the prose's first line. Below 60em every section stacks:
  heading, then content. The privacy page sets the policy and This website
  in one column under its headline, each section's heading above its text,
  at the column's whole width (the owner's choice: from 768 to 1440 px its
  lines measure up to 127 characters, at both roots). Beside it, "On this
  page" lists the policy's numbered sections and This website
  (`OnThisPage`): from 60em a narrow column, the first 3 of the 12 columns,
  that stays in view while the page scrolls, the text from column 5; below,
  a bar that stays at the top of the screen and opens into the list over the
  text. The section being read is marked in ink with a coral bar.
  Its links work with scripts off; a small script of the site's own marks the
  section and closes the bar when a link is chosen. The policy's three dates
  open the column as cards: two stating cards and the address's link card,
  which is the link as a whole, its address in ink (the owner's choice); one
  column on the narrowest screens, two from 30em with the address on a row of
  its own, three from 75em. The policy's opening paragraph follows as a lead.
  The home page's "Why it stays on your computer" and About's "How to check
  that nothing is uploaded" stack their heads at every width: the heading on
  a row of its own, the description under it, then the three checks across
  the row (`.section-head-stacked`). Home's description takes
  the container's whole width, the owner's choice: exempt from 60 to 70
  characters a line (up to 144 at 1440 px). About's "What the extension
  can contact" stacks its head too, its text at the container's whole width
  (the owner's choice): the policy's section 3 opening, word for word, in
  four paragraphs with its main points in bold, as its lead-in says.
- A stating card's text (the checks, What you get, Limits) takes the card's
  whole width, also the owner's choice (15 December 2026), with no line
  limit: measured from 768 to 1440 px, up to 79 characters at the default
  font size and 103 at Chrome's Large on the job and home cards, and up to
  159 on About's checks. A job page's "In short" cards take their card's
  whole width too (the owner's choice, 16 December 2026), with no line limit:
  the second audit measured every 16 px from 768 to 1440 px, a capacity of
  26 characters four across (1200 to 1440 px, default font size), and
  longest lines of up to 73 at the default font size and 94 at Chrome's
  Large.
- A job page's steps sit under their heading, as the owner's screenshot of
  16 December 2026 drew them: each number in a grey circle (desk, 40 px) on
  the page's left edge, a hairline joining each circle to the next, the
  heading level with the circle and the text under it at the container's
  whole width (the owner's choice: from 768 to 1440 px its lines measure up
  to 152 characters, at both roots). From 48em the install button starts on
  the steps' text line. Steps are text only. "In short" above them is one
  outlined card a step, its number in the same grey circle, with an arrow
  between each card and the next, centred on the cards' height: four across
  from 75em, two from 48em (an arrow between the two of a row), one on
  phones (a downward arrow). "What you get" is stating cards (`InfoCard`),
  three to a row from 75em and two from 48em (four facts go two to a row):
  an icon, a short title, the text in soft ink with its key phrase in full
  ink. Limits take the same parts as ruled rows, not cards (the owner's
  choice of 16 December 2026): a hairline above each, the icon at the left,
  the title beside it, and from 60em the text to the title's right from
  column 5, the line every section's text starts on; below, the text under
  the title. Every limit carries the same `info` icon, as every "What it does
  not do" card carries `x`; a limit that points to another job page is a row
  that is the link, the page's name under its text drawn as a link. Questions run in two ruled columns from 75em, read down the
  first, then the second: a hairline above each item. Lists that are not
  numbered steps are ruled, not bulleted.
- The top of a page: the headline across up to 10 columns; under it the lead,
  the button and (on a job page) the definition sentence in the first 4 of the
  12 columns from 60em, and the figure in the other 8. A page with no figure (About, privacy, 404)
  keeps its lead under the headline at the text column's width. From 60em
  About draws its three checks as fanned cards beside the headline and lead
  (columns 8 to 12, the headline in 7): a picture of the page, hidden from
  screen readers, with no coral mark since no document changes in it, and
  not drawn below 60em, where the headline takes the width. On phones the
  order is headline, lead, button, figure. Pages without breadcrumbs (home,
  About, privacy, 404) start their top 4rem below the header from 48em.
- Figures stand on the page itself, with no band behind them: a screenshot's
  hairline, corners and shadow, and a sheet's white paper and shadow, give
  each its edge. The top's figure takes the content side, from column 5 to the
  page's right margin.
- The home page's "What else it does" runs in two columns from 75em, read
  down the first, then the second: each row an icon tile and one sentence,
  with no link, at most 70 characters a line in its 480 px column.
- Space between sections: 112 px on desktop, 72 px on phones, with a hairline
  or an ink section's painted edge. The section after an ink section takes no
  hairline, and neither does the footer after a page's last ink row: the
  painted edge is the section's edge, and the space stays the same. The
  footer's hairline counts as one for the space above it: the last section's
  own space is the whole gap above it. Below it the footer keeps its own 3rem
  (48 px at the default font size) to its first heading. No figure stands on
  a band: the desk colour fills cards that are links and icon tiles.
- **Cards: two kinds and no third.** A card that is a link is filled with the
  desk colour, with 16 px corners and no border, and the whole card is the
  link (`.card-link`). A card that states something has a hairline outline and
  12 px corners (`.card`). Inside an ink section every card is outlined. Hover
  and focus change a colour and move nothing: the card's name takes a link's
  look (in light mode the coral underline, in dark mode and on ink the coral),
  its arrow turns coral, and the focus ring goes round the whole card.
- **The home page's three checks** are cards that link (outlined, on ink): an
  icon with an arrow at the right, a title, and one or two short sentences in
  soft ink with the phrase that matters in full ink (`.key`), so each reads at
  a glance. Each links the page its words rest on, named at the card's foot:
  the privacy policy's section 3 and section 1, and Chrome's guide to opening
  its developer tools with the day it was read. The names line up across a
  row. About's checks are drawn alike, cards that link (filled, on paper),
  with their fuller text: check 1 links What the extension can contact,
  check 2 Chrome's guide, check 3 the policy's section 6, whose list it
  quotes. Check 3 takes the whole row: its title, its sentence under it, then
  the quoted permissions in two columns from 48em and three from 75em. No
  link sits inside a card's text.
- **Icons**: Lucide's line drawings (ISC licence, kept whole in
  `src/components/icons/`), drawn inline at 20 px in the text's colour, in a
  40 px tile where they lead a card or a row. Each is hidden from screen
  readers and never the only carrier of a meaning. They stand beside the words
  they stand for: the job cards, the three checks, "What else it does", "What
  it does not do", the related links and the 404 page's jobs. They are never
  on headings, the header, the footer or buttons. An icon replaces a number
  only in a set (the three checks on the home page and About); steps and "In
  short" keep their numbers.
- Corners: 2 px on sheets (paper); 8 px on screenshots, buttons and icon
  tiles; 12 px on a card that states something; 16 px on a card that is a
  link. One shadow (`--shadow-sheet`), under sheets and under screenshots,
  which stand on the page as the extension's panels stand over a page, and
  under About's fanned check cards, which stand over each other. A faded
  screenshot has none.
- Buttons are 48 px tall at the default font size (the header's small button,
  40 px), and the label stays on one line at Chrome's Large font size too: the
  phone's label is "Send to my computer" because "Send this page to my
  computer" took two lines there below 392 px. Below 22.5em (360 px) their
  side padding narrows to 16 px. One fill in light mode and one in dark mode,
  everywhere, the header's included; on an ink section the button keeps its
  fill. A section's link to another page of this site is not set in its
  text: it is one outlined button under the text (`.section-more`,
  `.button-quiet`), a hairline frame and an ink label, filled on hover. Home's
  Who makes it has "Learn more" (to About); About's Who makes it, What the
  extension can contact and Could this change? each have one to the policy
  section they rest on. The maker's address is given as text there; the
  footer links it. Links to another site that source a claim (Adobe, Chrome,
  IRCC, Umami) stay in the sentence, with the day they were read. No movement
  except a 150 ms colour change on hover and focus. The demo video plays on
  click.

"Phones" means below 48em (768 px at the default font size). Layout sizes are
in rem too, so they keep their proportions at Chrome's Large font size.

## Pictures

- Every picture is the real extension or its real output, made with the
  fictional seed documents (never a real person's file), at double resolution,
  cropped tight to the thing being described.
- One picture is drawn instead: the home page's top, the lease renewal letter
  under the Edit text bar (`EditedLetter`), in HTML. The bar's labels and the
  letter are copied word for word from the seed letter and the extension's
  bar, so the drawing is marked `data-verbatim` and `translate="no"`, and its
  text alternative is the description the picture it replaced had. The letter
  is set in Georgia with ordinary fallbacks and no font file. Every paragraph
  has the dashed outline Edit text draws; all but the rent paragraph are
  dimmed. The rent reads only the new figure, $1,450, as the extension leaves
  it: the extension replaces the words and shows no struck-through text, so
  the drawing shows none (the owner, 16 December 2026). The new rent carries
  the coral underline, at the size and weight of the words around it. Nothing animates. Every top figure is built
  so a picture of another size can take its place with no layout change.
- A capture of a panel is cut inside the panel's own edge, so the site's
  hairline frame is the only edge: the panel's border and rounded corners
  inside the frame read as a double edge.
- A capture cut through a page or a line fades out at its cut edge, frame
  included, into the page (`Screenshot`'s `fade`). No picture uses it now: the
  home page's letter and the phone crops that faded left with the drawn
  picture and the step pictures. The fade
  is a mask on the picture's own opacity, so it draws no colour; each one
  stops short of every word the picture's description or caption names. A
  capture of a whole panel (a dialog, a message, a bar) never fades: its
  edges hold its buttons.
- The first figure at a page's top carries the coral bracket and its short
  label on what changed, as the sheets do (`Screenshot`'s `mark`). The label
  sits on a scrap of white sheet paper, so it reads where it falls over the
  document's text. On the home page's drawing the mark is the new rent's
  coral underline, its label ("Edited") read by screen readers and not shown.
  On the fill page the mark is a coral arrow from the list to each receipt,
  and on the redact, Edit text and clean-scan pages a coral arrow between
  the before and after sheets (`BeforeAfter`'s `arrow`), centred on their height,
  from 48em; on phones the sheets stack and no arrow is drawn. Their
  labels are read by screen readers only, at every width, so nothing is
  written on those pictures. On the Edit text page the retyped rent also carries a
  highlighter's coral wash on both sheets (`highlights`), multiplied into the
  white paper so the figure stays black, with no border: drawn at a third of
  its size, a word gap is about 2.5 px and a border would cross the next word.
  The clean-scan page uses the same wash on its after sheet, on the three
  places the extension's find bar found a word, at the boxes it drew.
  On the remove-personal-info page most of what goes is not on the page, so
  the proposal's page is shown once beside a list drawn in HTML of what the
  file carried, in the extension's order: each row its item, its value (struck
  through when left out) and its state, Left out or Kept. The coral arrow
  between the list's heads, In the file and In the clean copy, is the mark.
  On the compress page the page does not visibly change, so the saved sheet
  is shown once beside a size gauge drawn in HTML: a bar for each size, the
  saved one in ink, the original in a light grey, and the 2 MB limit as a
  coral dashed line through both, its figure in bold ink under it (coral text
  at 14 px is too faint on the paper).
- Steps carry no picture. `Step`'s `screenshot` option and its phone crop are
  kept, unused: a picture shown there must draw its control's words at 80 % or
  more of their size in the extension on a 390 px phone.
- The five store screenshots are not reused as they are: their headline is part
  of the picture, and words inside a picture do little for search.
- Before and after sit side by side from 48em, not behind a slider. On phones
  they stack, Before above After, each the page's width, so their text can be
  read (the owner, 16 December 2026).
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
5. No icon without its words: an icon stands only beside the words it stands
   for, never alone, never on a heading, a button, the header or the footer.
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
short" list, numbered step, the three checks, limits list, question list, job
card (home page), small job link card (Related, the 404 page), icon, the drawn
letter (home page), final install row, and "Send to my computer".

How each is drawn: the header's store button is filled, as every install
button is. The "In short" list is linked cards, its numbers in grey
circles. The limits list is ruled rows. The question list runs in two ruled columns from 75em: a hairline
above each item, none around the list. The footer's links are in ink, and take a link's look on hover and focus
(underlined in coral in light mode, coral in dark mode).

**The install button.** Label: "Add to Chrome, free". Under it: "Chrome on a
computer. No account." On a phone the main button becomes "Send to my computer"
(the phone's own share sheet, or copy the link), with the store link as plain
text below. In Firefox or Safari the note reads "Needs Chrome on a
computer."

**The final install row.** It stands on ink: the offer at headline size at
the left, the button at the right. Heading: "Free, and your PDFs stay on your
computer." It holds in every install state, so on a phone it does not ask for
what the button under it says to do later, on a computer. The extension's
version and the day the pages were checked appear once, in the footer.

The install button's state is chosen before the page paints, from the
browser's identification string (`src/lib/install-state.ts`): a phone first,
then Firefox or Safari, and the store button for everything else. With scripts
off the store button shows. In Firefox or Safari the button stays and only the
note under it changes. The header's small button is a store link in every
state: the phone label does not fit beside the logo at 320 px at Chrome's Large
font size (kept on one line, it is 222.4 px wide and ends 12.4 px past the
header's content edge; measured 16 December 2026).

Built so far: the header, the footer, and the job page's parts in
`src/components/`: the install button (`InstallButton`, with "Send to my
computer"), the document sheet with its coral bracket (`DocumentSheet`), the
before-and-after pair (`BeforeAfter`), the cropped screenshot (`Screenshot`),
the "In short" list (`InShort`), the numbered step (`Step`), the limits list
(`LimitsList`), the question list (`Question`), the final install row
(`InstallBand`) and the breadcrumbs. `src/layouts/JobPageLayout.astro` puts
them in the template's order. The job card (`JobRow`, a name kept from the job
row it was) came with the home page: a card that is a link, the job's icon in
its tile with an arrow at the right, the job's name in the serif as the link,
and one sentence on the result. The small job link card (`JobLink`) holds the
icon, the name and the arrow, for Related and the 404 page (`JobList`). The
three checks (`Check`) are cards that state something, an icon in place of a
number; given a `link`, a check is a card that links, as on the home page
and About. A stating card for a fact or a limit (`InfoCard`) is drawn the
same way, with no number; `CardSource` writes a linked card's foot. `Icon` draws a Lucide icon by name (`src/lib/icons.ts`), and
`EditedLetter` draws the home page's top. The coral mark (`Mark`) is shared by
sheets and screenshots.
`Control` sets a control name in a page's own text, `Words` does it for text
from the registry or `site.ts` (`src/lib/words.ts` keeps the list of control
names), and `ProductName` writes the product's name.
