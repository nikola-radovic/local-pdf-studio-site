# Three contrast figures in DESIGN.md and tokens.css differ from what the browser measures

Severity: low
Found: 16 December 2026, second pre-launch audit (access)
Rule: "Contrast figures are WCAG ratios, measured" (DESIGN.md, Colour; tokens.css header: "Contrast ratios are WCAG figures measured against the background named.")

## What was seen

Computed colours read in Chrome at 1440 x 900 (hover states by agent-browser `hover`, 400 ms after the 150 ms transition), ratios by the WCAG formula. Every pair passes its target; the stated figures are wrong.

| Stated | Where | Measured |
|---|---|---|
| Coral "3.2 on desk" | DESIGN.md Colour table, tokens.css `--coral` comment | #ff385c on #f3f1ec: 3.12 (3.1) |
| Outlined button's dark hover: "ink on it 12.0" | DESIGN.md dark table; tokens.css `--dark-button-quiet-hover` comment ("dark ink on it 12.0") | #eef0f4 on #273244: 11.32 |
| "the extension's secondary hover; ink on it 16.9" | tokens.css `--button-quiet-hover` comment | #0b1220 on #f2f2f2: 16.72 (16.7) |

The other stated figures agree within rounding: ink 17.94 and 16.41, soft ink 7.49, 6.93, 8.30 and 7.62, Rule strong 3.53, 4.92 and 4.51, coral on paper 3.37, white on coral 3.52, white on #e00b41 4.89, navy on coral 5.32 and on #ff5475 6.04, coral on dark desk 4.89, card outlines on ink 1.46 and 1.34.

## How to reproduce

`node -e` with the WCAG relative-luminance formula on the pairs above, or hover the About page's "Read the privacy policy" button in dark mode and read its computed background (rgb(39, 50, 68)) and colour (rgb(238, 240, 244)).

## Evidence

.claude/reports/prelaunch-audit-2/access.md, "Contrast".

## Where to look

- DESIGN.md, Colour (both tables)
- `src/styles/tokens.css` comments on `--coral`, `--button-quiet-hover`, `--dark-button-quiet-hover`
