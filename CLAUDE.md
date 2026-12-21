# Local PDF Studio: website

The marketing website of Local PDF Studio, a free Chrome extension that edits
PDFs on the user's own computer. Static pages on GitHub Pages at
https://localpdfstudio.com. This repository is public: nothing private goes in
it, and no file here names a path outside it.

## Branching

Every run branches from `main`. If what it depends on is not on `main`, stop
and say so.

## Stack and versions

| Part | Version | Notes |
|---|---|---|
| Node | 24 (at least 22.23.4) | Runs `scripts/*.ts` directly by stripping types |
| Astro | 7.4.14 | Static output, `trailingSlash: 'always'`, `build.format: 'directory'` |
| TypeScript | 6.0.3 | Strict (`astro/tsconfigs/strict`), erasable syntax only; kept below 6.1 for typescript-eslint |
| @astrojs/check | 0.9.12 | Type-checks `.astro` files |
| Vitest | 5.1.2 | The test runner |
| happy-dom | 21.0.4 | Parses the built HTML in the tests; nothing else |
| ESLint | 10.16.0 | With typescript-eslint 8.75.0 and eslint-plugin-astro 3.2.3 |
| CSS | plain | Design tokens as custom properties. No Tailwind, no React, no UI library |
| Hosting | GitHub Pages | `.github/workflows/deploy.yml`, from Astro's guide (withastro/action v6) |
| Page counter | Umami Cloud | Off until `counter.websiteId` is set in `src/config/site.ts` |

Adding a runtime dependency, a font, an image-rendering package in the build,
or a request to any host besides this site and the counter is a decision for
the user, not for a run.

## Commands

| Command | What it does |
|---|---|
| `npm install` | Install |
| `npm run dev` | Dev server at **http://localhost:4321/**. Started without a terminal (by an agent), Astro 7 runs it in the background: `npx astro dev status`, `npx astro dev logs`, `npx astro dev stop` |
| `npm run build` | Build into `dist/` |
| `npm run preview` | Serve `dist/` at http://localhost:4321/ |
| `npm run typecheck` | `astro check` and `tsc --noEmit` |
| `npm run lint` | ESLint over every `.ts`, `.js` and `.astro` file |
| `npx vitest run` (or `npm test`) | Builds the site in a global setup, then runs every check |
| `npm run previews` | Makes the 1200 x 630 link-preview picture of each live page into `public/og/` (needs Chrome) |
| `npm run previews -- <id> ...` | Only the named pages, live or planned |
| `npm run posters` | Makes the poster of each job page's film into `src/assets/films/` (needs Chrome) |
| `npm run posters -- <id> ...` | Only the named pages |

The commit hook runs `typecheck` and `lint` by those names; the /feature and
/fix gates run `npx vitest run`. All three must pass before a commit.

`scripts/subset-fonts.py` re-cuts the fonts (Python with fonttools; its header
says how). It is not part of the build; its output is committed.

## Folder layout

```
src/
  config/site.ts       The values that change: domain, store address and its tag,
                       the store's badge (`store.badge`: the listing's words
                       and Google's two pages, each with the day read; the
                       listing can drop the badge, and then the value must
                       follow: null takes it off every page), extension
                       version and checked date, maker, Umami website ID
  config/pages.ts      The page registry: every page, planned or live
  lib/                 Registry helpers, the counter, date formatting,
                       words.ts (the extension's control names, for Words),
                       icons.ts (the icon names), on-this-page.ts (which
                       section the privacy page's list marks) and films.ts
                       (a film's built poster)
  layouts/BaseLayout.astro   Head (title, description, canonical, link-preview
                       tags, `structured-data` slot, install state, counter),
                       header, footer
  layouts/JobPageLayout.astro  The job page template: section 5's blocks in
                       order, the job's film at the top, breadcrumbs, and
                       article and video structured data
  components/          Header, Footer, StoreLink, JobList, RelatedPages, JsonLd,
                       Logo, the home page's JobRow (a job card) and
                       ExtensionWindow (its top picture: the extension's
                       window, its places ringed), Check (one of the
                       three checks), OnThisPage (the privacy page's list of
                       sections), InfoCard (a fact or limit card) and
                       CardSource (a linked card's foot), JobLink (a small
                       job card), Icon, StoreBadge (the store's badge in Who
                       makes it), the
                       job page's parts (InstallButton, ToolVideo (the
                       job's film), Screenshot, InShort, Step, LimitsList,
                       Question, InstallBand, Breadcrumbs, InstallStateScript),
                       the coral Mark, and the words' parts (Control, Words,
                       ProductName, Message)
  components/icons/    icons.json (the Lucide drawings the site uses) and
                       Lucide's LICENSE
  pages/               index.astro, 404.astro, sitemap.xml.ts, robots.txt.ts
  styles/              tokens.css (DESIGN.md's values), base.css, fonts.css (generated)
  assets/captures/     Real pictures of the extension, one folder per campaign tag;
                       MANIFEST.md records the seed, steps and figures of each
  assets/films/        The films' posters (`npm run posters`, committed)
public/
  fonts/               The two WOFF2 files and their OFL licences
  og/                  Link-preview pictures, one per live page (committed)
  videos/              The job pages' films, `<page id>.mp4` (committed)
  favicon.svg, favicon.ico
scripts/               make-previews.ts, make-posters.ts, subset-fonts.py
  lib/                 headless-picture.ts (Chrome's screenshot, for both)
  seeds/               Fictional seed documents for the captures, each with the
                       script that makes it (`node scripts/seeds/<script>.ts`)
tests/
  global-setup.ts      Builds the site before the suites run
  site.test.ts         Every rule against the real build
  rules-bite.test.ts   Every rule against fixture pages that break it
  fixtures/broken-pages.ts   The fixture pages: the build, broken one way each
  registry.test.ts, config.test.ts
  lib/site-rules.ts    The rules; lib/expectations.ts builds them from the registry
  lib/mp4.ts           Reads a film's tracks and length, for the `video` rule
  lib/png.ts           Reads a poster's pixels, for the posters' test
DESIGN.md              The look, and what the site will not have
DEPLOY.md              The owner's publishing checklist
DECISIONS.md           One line per decision a run made
```

## How to add a page

1. Branch from `main`.
2. Find the page in `src/config/pages.ts`. Its address, title, description,
   headline, campaign tag and related pages are already there; change them only
   by hand-written intent (title at most 60 characters, description at most
   155, the address never once live).
3. Write the page at `src/pages/<address>/index.astro` (for `/about/`:
   `src/pages/about/index.astro`). Render it in `BaseLayout` with
   `getPage('<id>')`. One H1: the registry's headline. Structured data goes
   through `<JsonLd slot="structured-data" data={...} />`. A job page renders
   in `JobPageLayout` instead, filling its named slots
   (`src/pages/redact-pdf-without-adobe/index.astro` is the example); it writes
   the H1, the install buttons, the film, the breadcrumbs and the structured
   data itself, and needs the page's `published` day and its `film` in the
   registry: the film as `public/videos/<id>.mp4`, its length, size, day and
   description, and its poster's "Where" line. Its `figure` slot holds the
   film caption's first sentence, what the film shows.
4. Set its `status` to `'live'` in the same change. The header, footer, job
   lists, related links, 404 page and sitemap pick it up from there. A built
   page that is still `'planned'`, or a live page that is not built, fails the
   suite. A job page also writes its `jobRow`, its card in the home page's job
   list: one sentence on the result, traced like the page's own, and its
   `icon`, the extension's own icon for that tool (a name in
   `src/components/icons/icons.json`; the card and the related links show it).
   `sheetAlt` is still required, though no page shows it. The build fails on a
   live job page without a `jobRow`.
5. Store buttons use `StoreLink` with the page's `campaign` and a `position`
   (`top`, `steps`, `end`); never write a store address by hand.
6. Run `npm run previews -- <id>` and commit the picture in `public/og/`. When
   the page's after-sheet picture exists, set `previewSheet` and run it again.
   For a job page, run `npm run posters -- <id>` and commit its poster.
7. The About page must carry an element with `id="how-to-check"`: the footer
   links to it.
8. Run `npm run typecheck`, `npm run lint` and `npx vitest run`, then check
   the page at the supported widths and measure it against "Measure before a
   page is done".

## Rules for the words

- **Every sentence about the product is checked against the extension's README
  or a real run.** A page promises nothing the extension does not do.
- **Other products are named only where the search names them** (Adobe Acrobat,
  Excel, IRCC). Anything said about another product is read on its own page
  that day and dated, or left out. On 30 November sixteen "obvious" claims
  about other vendors turned out false, changed or unconfirmable.
- **Opening a file is never called "upload".** It is "open" or "choose".
- **"Free", never "free forever".** The Pro question is still open.
- **Plain words.** "OCR" appears once, in brackets, where people search for it.
  An acronym is spelled out at its first use, before it in brackets or after
  it ("IBANs (international bank account numbers)"); the ones the pages use
  are `ACRONYMS` in `tests/lib/expectations.ts`, and a page that brings a new
  one adds it there. A file-format name (PDF, PNG, JPEG, WebP, ZIP) is not
  spelled out: it is the name people see on their files. It goes into
  `EXEMPT_ACRONYMS` in the same file, with the units and the other names
  kept as they are, each with its reason; a word with two capitals in a
  page's text, on neither list, fails the suite. No developer's words for what the extension does
  ("worker", "API", "WebAssembly", "client-side", "endpoint", "payload"):
  "the extension loading one of its own files".
- **One sentence defines the product the same way everywhere:** "Local PDF
  Studio is a free Chrome extension that edits, fills, signs, redacts and
  compresses PDFs on your own computer, with no upload and no account." It is
  `definition` in `src/config/site.ts`; use that, never a copy. On a job page
  it sits under the top button as a caption, not in the lead.
- **A job page's lead** is its result sentence, plus a privacy line only while
  the top button still ends above the fold at 320 x 568: at most 30 words.
- No "seamless", "effortless", "powerful" or "unlock" (DESIGN.md), and no
  "really" except in a question heading, where it is the searcher's word.
  Sentences say what happens and give the figure.
- **No contractions** ("does not", "it is", "there is none"), decided once for
  every page.
- **Sentences up to 35 words, and no ten words in a row twice on a page.** A
  later block points back ("Save reads the file back and checks it (step 4).")
  instead of repeating.
- **Figures.** A figure and its unit are joined by a no-break space
  (`34,040&nbsp;bytes`); a range gives the unit on both figures ("from
  34,040&nbsp;bytes to 29,176&nbsp;bytes"); a count of zero is written in
  words ("none of the six"), never "0 times".
- **The extension's control names** (Find personal data…, Mark 6 for
  redaction, Redact all matches) are bold and kept from page translation:
  `<Control>` in a page's own text, `<Words text={...} />` for text from the
  registry or `site.ts` (it finds the names in `CONTROL_NAMES`,
  `src/lib/words.ts`, and `**Redact**` marks a short one by hand). The
  product's name is written with `<ProductName />`. A new control name goes
  into `CONTROL_NAMES`, so the suite catches it unmarked.
- **Code and keyboard text is kept from page translation too:** a `<code>`
  or `<kbd>` (a file name, an address, a value the reader types, a menu path
  of the extension's) carries `translate="no"`, so a translated
  page still shows what to type and find; `src/lib/policy.ts` marks the
  policy's. A menu path of Chrome's own is left to translation, as Chrome
  shows its settings in the language it is set to: `TRANSLATED_CODE` in
  `tests/lib/expectations.ts`.
- **The extension's quoted words are kept too:** a message or label it shows
  on screen that a page quotes (“Not set”, “Cleaned 1&nbsp;scanned page”)
  goes inside `<Message>`, within the page's quotation marks, and is on
  `EXTENSION_MESSAGES` (`src/lib/words.ts`), so the suite catches it unkept.
  In the copied policy, `src/lib/policy.ts` keeps each name from that list and
  from `CONTROL_NAMES`; no word changes. The document's own text (a name in
  the seed letter) and Chrome's own names stay open.
- **Copied text is exempt.** Text copied word for word from another document
  (the privacy page copies the extension's policy) goes inside an element with
  `data-verbatim`. None of the word rules above reads it, nor do the suite's
  `banned-word` (in the text), `contraction`, `plain-words`, `control-name`,
  `repeated-words`, `sentence-length` and `figures`. The page's own title,
  description and picture descriptions are still checked.

## Search rules for every page

- One job and one main search per page. Title up to 60 characters and
  description up to 155 (the usual lengths before Google cuts them), each
  written by hand. One H1.
- The page is finished HTML: readable with scripts off.
- Each page names its own address as the canonical one. `www` redirects to the
  bare domain. HTTPS only.
- `sitemap.xml` and a `robots.txt` that allows every crawler, OpenAI's search
  crawler included: OpenAI names crawl access as the one thing a site owner
  controls.
- Structured data: the home page describes the software (name, free, runs in
  Chrome). Job pages carry breadcrumbs and an article entry with author and
  date. No rating markup until the store shows a meaningful number, and then
  only with the same figure visible on the page.
- **No FAQ or how-to markup.** Google stopped showing how-to results in 2023
  and FAQ results on 7 May 2026. The questions stay as plain headings and
  paragraphs.
- Before a page is written, look at the live Google results for its search in
  a logged-out window.

## Tracking on every page

- Every button to the store carries
  `?utm_source=website&utm_medium=site&utm_campaign=PAGE`, where `PAGE` is the
  page's campaign tag in the registry. `StoreLink` writes it.
- Every click on a store button is counted by the page counter, with the page
  and the position (top, steps, end, header, badge). `StoreLink` adds Umami's
  `data-umami-event="store-click"` attributes; the footer's link counts as
  `footer`. `badge` is the text link to the listing in the badge's quote
  (home and About, Who makes it).
- The footer has one plain store link with no tag. The store's `robots.txt`
  blocks tagged addresses for crawlers, so this is the one link a search engine
  can follow to the listing.

## Supported widths

Every width from 320 to 1440 px, and Chrome's Large font size (a 20 px root).
Sweep the widths, do not sample them, and measure text built from data at its
longest value. "Phones" is below 48em.

## Measure before a page is done

The suite reads the built HTML; these need a browser. Measure each in
agent-browser on every page the change touches, and write the figures in the
run's report. "Both roots" means the default 16 px and Chrome's Large (a fresh
profile with `webkit.webprefs.default_font_size` 20). Install states: the
store button (a computer's Chrome), the phone (an Android Chrome user agent),
and Firefox or Safari (their user agent). Widths are swept in steps of 40 px
or less, plus one pixel either side of each breakpoint in the CSS.

| What | Width | Root | Install state | Limit |
|---|---|---|---|---|
| Body lines: the column's capacity (a probe paragraph of body text, wrapped like the column, median full line) and the longest line of each paragraph, list item and answer | every width from 768 to 1440 px | both | store button | capacity 60 to 70 characters; no line over 70, except the home page's lead and its "Why it stays on your computer" description, About's "What the extension can contact" text, the privacy page's policy and This website, and a job page's steps, full width by the owner's choice. The same for prose beside its heading (`.reading`, 18 px), check cards, answers and limits. Text in a job card or a narrow column (`.narrow-text`, 16 px): 35 to 50 characters. A stating card's text (`.card-text`: the checks, What you get), a Limits row's text and a job page's "In short" cards (`.in-short-text`) take their whole width, by the owner's choice, and have no limit. The home page's "What else it does" rows: under 70 |
| Captions under figures | every width from 768 to 1440 px | both | store button | no wider than the figure above it, and starting on its left edge |
| Buttons: lines of the label, and height | 320 px | both | all three | one line; 48 px (header 40 px) at 16 px, 60 px (header 50 px) at 20 px |
| Space between sections: last content to the next edge, and that edge to the next content. An edge is a hairline, or an ink section's painted top or bottom edge; the section after an ink section has no hairline, so the ink's bottom edge is its edge, and the space stays the same. The footer's hairline counts for the space above it only: below it is the footer's own top padding | every width | both | store button | 112 px from 48em, 72 px below (140 and 90 px at the 20 px root). From the footer's hairline to the top of its first heading's box: 48 px at every width (60 px at the 20 px root) |
| Step pictures (none now: steps are text only; for a step picture given again): drawn width over the capture's 1x width (half its pixel width) | 390 px | both | phone | at least 80 %. The extension's button labels are about 15 px, so 80 % keeps them at 12 px, the smallest text Lighthouse's legibility check passes; below that, give the step a phone crop |
| The top button's bottom edge | 320 x 568 | 16 px | all three | above 568 px. At the 20 px root a headline and lead alone fill the screen, so no limit there |
| Unit breaks: a line break between a figure and its unit, inside a date, or inside a code address | 320, 390 and 1440 px | both | store button | none |
| Screenshot corners, enlarged 2x | 1440 px | 16 px | store button | one edge: the site's hairline frame, with no panel border or rounded corner inside it; a faded cut edge has no frame |

## What the test suite checks

`npx vitest run` builds the site, then fails when a page (every live page, and
the 404 page where the rule applies) breaks one of these. Each rule has fixture
pages in `tests/fixtures/broken-pages.ts` that prove it fails.

| Rule | Fails when |
|---|---|
| `one-h1` | more or fewer than one H1 |
| `title` | not exactly one title, over 60 characters, or differing from the registry |
| `description` | not exactly one, over 155 characters, or differing from the registry |
| `canonical` | the canonical address is not the page's own (the 404 page: has one, or is not noindex) |
| `store-link` | a store link lacks the page's campaign tag; the footer's one plain link is the exception, and must be there |
| `internal-link` | a link or file reference on this site leads to nothing built, to a missing `#id`, or to an address without its trailing slash |
| `picture` | an `img` lacks a description (alt) or a fixed width and height |
| `structured-data` | JSON-LD does not parse, or declares FAQ, how-to or rating types |
| `external-request` | the page requests any host besides this site and the counter (`cloud.umami.is`, `gateway.umami.is`): scripts, styles, fonts, pictures, frames, forms, CSS `url()` |
| `sitemap` | `sitemap.xml` differs from the list of live pages |
| `robots` | `robots.txt` disallows anything or does not name the sitemap |
| `built-pages` | a built page is not live in the registry, or a live page is not built |
| `script-budget` | over 10 KB of script on a page, gzip-compressed (the counter counts at its measured 4.2 KB) |
| `banned-word` | a banned word in the text, title, descriptions or picture descriptions, or "really" outside a question heading |
| `contraction` | a contraction in the text ("don't", "it's"); possessives pass |
| `plain-words` | an acronym from `ACRONYMS` used before it is spelled out, a word with two capitals in neither `ACRONYMS` nor `EXEMPT_ACRONYMS`, or a developer's word ("worker", "API", "endpoint") |
| `control-name` | the product's name outside a `translate="no"` element, or a control name from `CONTROL_NAMES` that is not in `<strong translate="no">` |
| `code-text` | a `code`, `kbd`, `samp` or `pre` element outside a `translate="no"` element, copied text included, unless its whole text is on `TRANSLATED_CODE` |
| `extension-message` | words on `EXTENSION_MESSAGES` outside a `translate="no"` element, copied text included, or a name on `CONTROL_NAMES` in copied text outside one |
| `repeated-words` | ten words in a row appear twice in the main text |
| `sentence-length` | a sentence in the main text runs over 35 words |
| `figures` | a range without its unit on the second figure, a figure and unit joined by an ordinary space, or a count of zero written as "0 times" |
| `lead-length` | a job page's lead is missing or over 30 words |
| `top-mark` | the first figure at a page's top has no coral mark, or the mark has no label |
| `video` | a film has no poster, no fixed width and height or no controls, may download before Play (`preload` other than `none`), plays by itself or loops, is not one MP4 file, has a sound track, or is not in a figure whose caption links to a part of the page (its text version) |
| `link-preview` | link-preview tags differ from the page, or its picture is not a 1200 x 630 PNG |
| `font-budget` | the font files total over 110 KB |
| `font-coverage` | the text uses a character the fonts do not carry |

Requests a script makes while running are not seen by the static check; the
counter's own call to `gateway.umami.is` is the one known.
