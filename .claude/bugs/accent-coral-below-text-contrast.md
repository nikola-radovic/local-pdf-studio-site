# The coral accent fails text contrast in light mode: white button labels at 3.52, links at 3.37, card names on hover at 3.12

Severity: medium
Found: 16 December 2026, second pre-launch audit (access)
Rule: "Contrast figures are WCAG ratios, measured; small text needs 4.5, large text and meaningful borders 3." (DESIGN.md, Colour). WCAG 2.2 AA 1.4.3: 4.5:1 for text under 24 px (18.66 px bold).

The colour is the owner's logged choice (DECISIONS.md 2026-12-16: "The extension's primary colour is the site's one accent ... white on #ff385c measures 3.5 and a link 3.4 on paper, below the 4.5 small text needs, recorded in DESIGN.md"). DESIGN.md records the shortfall; it does not exempt it from its own 4.5 rule. The fix is the owner's call. This is one cause: #ff385c used as a text colour, and behind white text, on the light page.

## What was seen

Measured from computed colours in Chrome (agent-browser 0.34.0), every visible text node of all ten pages, 16 px root, light mode, at 1440 x 900 (store button) and 390 x 844 (Android user agent, phone state). Dark mode passes everywhere (lowest 4.89, a link on the dark desk).

| Pair | Ratio | Where |
|---|---|---|
| White #ffffff on #ff385c, 15 px bold | 3.52 | Header "Add to Chrome", all ten pages (the 404 page too) |
| White on #ff385c, 17 px bold | 3.52 | "Add to Chrome, free" at the top, beside the steps and in the end band of the six job pages; home top and band; About's band. "Send to my computer" in the phone state, same places. On ink too: the label is still white on coral |
| #ff385c on paper #fbfaf7, 14 px | 3.37 | Breadcrumb "Home" (six job pages); the store link under a phone-state button and its "Local PDF Studio" (six job pages, home); a linked limit's page name (Redact: "Remove personal information"; Remove personal information: "Redact a PDF") |
| #ff385c on paper, 16 to 18 px | 3.37 | Links in prose: Compress (six IRCC answer links), Fill ("Microsoft's steps", "Google's steps"), Redact ("Compare Adobe Acrobat plans"), Privacy (four Umami links and the policy's two links, copied text) |
| #ff385c on paper, 20 px | 3.37 | 404 page's lead link "Go to the home page" |
| #ff385c on white #ffffff, 14 px bold | 3.52 | Home top drawing, the bar's "Edit text" label (both modes: the drawing stays light) |
| #ff385c on desk #f3f1ec (hover and focus) | 3.12 | A link card's name turns coral: home job cards, Related cards on six job pages, About's three checks, the 404 page's job cards, the privacy page's address card |
| #ff385c on paper (hover) | 3.37 | Footer links and the breadcrumb on hover, every page |

Passing for comparison: hover fill #e00b41 under white 4.89; dark mode navy on #ff385c 5.32, on hover #ff5475 6.04; links on ink 5.32; the button fill against paper as a non-text part 3.37 (3:1 met).

Lighthouse 13.8.0 (mobile, light) and axe-core 4.12.1 (agent-browser `a11y`) report the same pairs as their only violation, `color-contrast`, on every page in light mode (axe: 2 to 20 nodes a page) and only on the home page in dark mode (the drawing).

## How to reproduce

1. `agent-browser set media light`, open http://localhost:4321/redact-pdf-without-adobe/ at 1440 x 900.
2. `agent-browser a11y` lists `color-contrast` for `.button-small`, `.button`, the breadcrumb link and the prose link.
3. Or compute: white on #ff385c is 1.05 / 0.2986 = 3.52 (relative luminance of #ff385c 0.2486).

## Evidence

Scripted walk (all text nodes, ancestor backgrounds composited, opacity applied), checked against Lighthouse's independent 3.51 and 3.36 and a hand computation. Tables in .claude/reports/prelaunch-audit-2/access.md, "Contrast".

## Where to look

- `src/styles/tokens.css`: `--coral`, `--link`, `--button-fill`, `--button-label`, `--sheet-accent`
- `src/styles/base.css`: `a`, `.button`, `.card-link:hover .card-target`
- `src/components/EditedLetter.astro` (the drawn bar's label), `JobRow.astro`, `JobLink.astro`, `Footer.astro`, `Breadcrumbs.astro`
- DESIGN.md, Colour; DECISIONS.md 2026-12-16

## Fixed on 16 December 2026

Commit: `fix(colour): Gave buttons a navy label and links an ink colour` on `fix/prelaunch-2` (the hash is in `git log`; the report names it).

What changed, by the owner's answer of 16 December 2026: `--button-label` is the navy `#0b1220` in both modes, `--button-fill-hover` is dark mode's `#ff5475` in both modes (navy on the old light hover `#e00b41` measured 3.83), `--link` is ink in light mode with the coral underline under a new name, `--link-line` (`var(--coral)`). The footer's and header's hover underline, the limit's linked name, the section bar on the privacy page and the cards' arrows take `--link-line`; a link card's name on hover keeps ink and gains the coral underline in light mode. Dark mode is unchanged (measured). No colour value was added to tokens.css; `#e00b41` left it.

Regression test: `tests/colour-contrast.test.ts` (new) resolves tokens.css in light, dark and both ink sections and wants 4.5 for each button label on its fill and hover fill and each link on paper and desk. Before: 4 failed (3.52 for the label, 3.37 for the link).

| Pair | Before | After |
|---|---|---|
| Button label on fill, light | white on #ff385c 3.52 | navy 5.32 |
| Button label on hover, light | white on #e00b41 4.89 | navy on #ff5475 6.04 |
| Link on paper, light | #ff385c 3.37 | ink 17.94 |
| Link card's name on hover (desk), light | #ff385c 3.12 | ink 16.59, coral underline |
| Footer and header link on hover, light | #ff385c 3.37 | ink 17.94, coral underline |
| Contrast walk, ten pages, 1440 x 900 and 390 x 844 (Android), light and dark | 2 to 19 failing text nodes a page | none outside the home drawing (tickets home-drawing-dimmed-text-alternative-omits-its-words, and the drawn "Edit text" label at 3.52, left for the owner) |

Width does not change a colour; the colours were read at 1440 and 390 px in both modes.
