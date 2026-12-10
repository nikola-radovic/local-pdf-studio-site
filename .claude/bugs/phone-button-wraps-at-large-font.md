# The phone install button wraps to two lines at Chrome's Large font size

## What was seen

On a phone (an Android Chrome user agent) with Chrome's Large font size (a
20 px root), the button "Send this page to my computer" is two lines and 88 px
tall at every width from 320 to 391 px, at all three positions (top, steps,
end). CLAUDE.md's "Measure before a page is done" asks for one line and 60 px at
320 px. From 392 px it is one line and 60 px.

Seen on 10 December 2026 by the browser pass of the clean-up-scanned-pdf run on
/clean-up-scanned-pdf/, and the same on /redact-pdf-without-adobe/ and
/compress-pdf-for-canada-visa/. At the 16 px root it is one line, 48 px.

## How to reproduce

1. `npm run build`, then serve `dist/` (`npm run preview`).
2. A fresh Chrome profile whose `Default/Preferences` sets
   `webkit.webprefs.default_font_size` to 20, opened with
   `agent-browser --profile <dir> --user-agent "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.0.0 Mobile Safari/537.36"`.
3. `set viewport 320 568`, open any job page, and read the visible
   `[data-install-button="top"] .button`: its height is 88 px, and its label
   takes two lines.

## Evidence

The label is 312 px wide at the 20 px root against 280 px of room (DECISIONS.md,
"Suggested, not built", where it is already noted as the owner's call because a
shorter label changes DESIGN.md's).

## Where to look

`src/components/InstallButton.astro` (the label) and `.button` in
`src/styles/base.css` (its side padding narrows below 22.5em). DESIGN.md, "The
install button", sets the label; a change to it is the owner's decision.

## Reproduced on 10 December 2026 (pre-launch audit)

Still there. With the Android Chrome user agent and the 20 px root, on
/redact-pdf-without-adobe/ every visible "Send this page to my computer"
button (top, steps, end) is 88 px tall from 320 to 391 px and 60 px from
392 px. The width sweep found the same two-line label at every position on
all six job pages and on About's end band, and one line at the 16 px root at
every width.
