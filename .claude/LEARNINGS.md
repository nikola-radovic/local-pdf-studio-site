# Learnings: Local PDF Studio website

Lessons from runs on this repository, read before a /feature, /fix or /build here.
One line each: `YYYY-MM-DD [seen:N] <instruction> — <why>`. At most 40 lines, each at
most 800 characters. The repository is public: no path outside it, nothing from the
private website plan.

## Resolved Errors

2026-12-09 [seen:1] In an `.astro` file, keep an inline element (`<code>`, `<a>`, `<strong>`, `<em>`, `<kbd>`) on the same line as the words on either side of it, or write `{' '}` where a line must break: Astro's default `compressHTML` drops the whitespace at a line break next to an inline element and glues the word to it. The suite cannot see this, and a review that reads only the source missed it: read the built text, or grep `dist/**/*.html` for a letter or punctuation mark touching `<code`, `<a `, `<strong`, `<em`, `<kbd`, `</a>` or `</code>`. — redact-page (2026-12-09): the browser read "a search forjordan.ellis@mail.example"; a scratch build glued `code`, `a` and `strong` on both sides, and `compressHTML: false` kept the break.

2026-12-09 [seen:1] A long unbreakable token on a page (an email, a file name, an address in `<code>`) must wrap: `main :where(h1, h2, h3, p, li, figcaption, code, kbd, samp)` in `src/styles/base.css` sets `overflow-wrap: anywhere`. `break-word` is not enough: only `anywhere` lowers a grid item's smallest width, and a grid item has `min-width: auto`, so one token widens the whole column and the page scrolls sideways. Add any new text element (`td`, `dd`, `blockquote`, `summary`) to that list, and sweep the longest token at 320 to 360 px with a 20 px root. — redact-page (2026-12-09): a 25-character email in the Questions block made the document 346 px wide in a 320 px window; review round 1 blocked on it.

2026-12-09 [seen:1] When an answer restates a check or a list from the extension's README or the captures manifest, copy the list's own items and conditions; never compress it to "nothing", "every", "all", "only" or "never". Before review, grep the page's text for nothing|every|only|all|never|always|any|none and set each hit beside its source line. — redact-page (2026-12-09): "checks that nothing is left under a box" blocked review round 1: the README's check is "no letter body, image detail, shape or annotation may be left under a box", and a line that only crosses a box's edge stays in the file.

2026-12-09 [seen:1] Adobe's pages refuse curl (403) and both automation browsers ("Access Denied"): read an Adobe page with WebFetch, link it and date the sentence on the page, say in the report that it was read that way (WebFetch passes the page through a model), and ask the owner to look once by hand. — redact-page (2026-12-09): the one Adobe sentence on the Redact page was read three times this way, with the same text each time.

## Reused Patterns

2026-12-09 [seen:1] In `tests/fixtures/broken-pages.ts`, take the example of a page that is not built or is planned from the registry (`PLANNED`, the first planned page) or from `NO_SUCH_PAGE`, never from a named page: the day that page goes live, its fixture stops breaking its rule, and in a /feature run the locked file costs an `unlock-test`. — redact-page (2026-12-09): three fixtures named the Redact page, and `/#jobs` as a missing element; going live broke them.

2026-12-09 [seen:1] To sweep every width from 320 to 1440 px at step 1 in one page load per state, resize a same-origin iframe and measure inside it: `scrollWidth` against `innerWidth`, elements past either edge, clipped overflow, overlap between text elements, button heights and line counts. Prove each detector fires at a width that must fail (160 to 200 px) before trusting a clean result, run the sweep again in each install state, and for the 20 px root open a fresh Chrome profile with `webkit.webprefs.default_font_size` set to 20. — redact-page (2026-12-09): it found "Send this page to my computer" wrapping at 320 to 321 px (16 px root) and 320 to 401 px (20 px root); the scripts were scratch files and are not kept.

## User Preferences
