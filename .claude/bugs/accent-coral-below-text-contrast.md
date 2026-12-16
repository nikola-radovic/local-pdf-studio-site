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
