# Two Redact pictures show their panel's own rounded edge inside the site's frame

## What was seen

CLAUDE.md's "Screenshot corners" row asks for one edge only: the site's
hairline frame, with no panel border or rounded corner inside it. Two pictures
on /redact-pdf-without-adobe/ break it, at 1440 px with the 16 px root:

| Picture | What is inside the frame |
|---|---|
| `src/assets/captures/redact/search-no-matches.png` (900 x 116) | The find bar's own rounded corners, its light border and its drop shadow, on all four corners. |
| `src/assets/captures/redact/saved-message.png` (768 x 112) | The toast's own rounded corners and border. |

The same toast on other pages was recut inside its border and clear of its
corners: `compress-visa-canada/saved-toast.png` and
`remove-personal-info/saved-message-cut.png` (MANIFEST.md records each cut).
Every other step picture on the seven pages shows only the frame at its corners.

Found by the pre-launch audit, 10 December 2026.

## How to reproduce

1. Open `src/assets/captures/redact/search-no-matches.png` and
   `src/assets/captures/redact/saved-message.png` at 200 %: each corner shows
   a rounded panel edge.
2. Or `npm run build && npm run preview`, open
   http://localhost:4321/redact-pdf-without-adobe/ at 1440 px, and zoom 2x on
   the corners of the find-bar and saved-message pictures.

## Evidence

The two capture files themselves. Corner tiles of every step picture at
1440 px, enlarged 2x, were compared on 10 December 2026: only these two show an
inner edge.

## Rule it breaks

CLAUDE.md, "Measure before a page is done", Screenshot corners: one edge, the
site's hairline frame, with no panel border or rounded corner inside it.

## Where to look

MANIFEST.md, the compress and remove-personal-info entries for the recut
toasts (the cut coordinates and how they were found). Cut both Redact pictures
the same way with `sips`, record the cuts in MANIFEST.md, and update the
pictures' width and height in `src/pages/redact-pdf-without-adobe/index.astro`
if the page states them.
