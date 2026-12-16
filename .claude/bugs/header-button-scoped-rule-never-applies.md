# The header button's own rule never reaches it

## What was seen

`src/components/Header.astro:96-99` sets `.header-button { flex: none;
white-space: nowrap; }` in the component's scoped `<style>`. Astro builds it as
`.header-button[data-astro-cid-nen7h5rs]{white-space:nowrap;flex:none}`, but the
header's button is the `<a>` that `StoreLink` renders (`Header.astro:44`), and
that element carries no `data-astro-cid-nen7h5rs` attribute: a class handed to
a child component does not take the parent's scope. So the header button can
shrink inside the flex row and its label can wrap.

Found on 11 December 2026 by the review of the phone-button-wraps-at-large-font
fix, and confirmed on that run's build. Today's label, "Add to Chrome", is one
line at 320 px at both roots (40 px at the 16 px root, 50 px at the 20 px root),
so nothing visibly breaks yet. With "Send to my computer" put into the header
button in the browser at 320 px, the button took two lines, 60 px, at the 20 px
root. DESIGN.md ("The header's small button is a store link in every state")
gives that figure as the reason the header keeps the store link, so the figure
depends on this defect.

## How to reproduce

1. `npm run build`.
2. `grep -o '\.header-button[^{]*{[^}]*}' dist/_astro/*.css`: the selector
   needs `[data-astro-cid-nen7h5rs]`.
3. `grep -o '<a[^>]*header-button[^>]*>' dist/index.html`: the element has
   `class="button button-small header-button"` and no `data-astro-cid-*`
   attribute.
4. In agent-browser, `getComputedStyle(document.querySelector('.header-button')).whiteSpace`
   reads `normal`, not `nowrap`, and `flex` reads `0 1 auto`, not `none`
   (measured on /, 11 December 2026).

## Where to look

`src/components/Header.astro` (the `<style>` block and the `StoreLink` call at
line 44) and `src/components/StoreLink.astro` (it passes `class` through).
`:global(.header-button)` inside Header's style, or a scoped wrapper element,
would reach it. Once the rule applies, measure the header at 320 px at both
roots in all three install states (the label must not push the logo or the row
past 320 px), and re-measure DESIGN.md's "(two lines, 60 px)" for the phone
label in the header: with `nowrap` that figure no longer holds as written.

## Fixed on 16 December 2026

Commit: `fix(header): Let the header button's rule reach its link` on
fix/prelaunch-2.

What changed: `src/components/Header.astro` writes the rule as
`.header-inner :global(.header-button)`, built as
`.header-inner[data-astro-cid-nen7h5rs] .header-button{white-space:nowrap;flex:none}`,
so it reaches StoreLink's `a` from the header's own scoped row.
`tests/home-page.test.ts` gained a test that a built rule matching the
header's store button sets `white-space: nowrap` and `flex: none`; it failed
before the change (no rule matched the element). DESIGN.md's figure for the
phone label in the header was measured again.

Figures (agent-browser 0.34.0, fresh builds, /):

- Before: `white-space` normal and the button free to shrink at every width
  from 320 to 1440 px, both roots. "Add to Chrome" was one line all the same:
  133.4 x 40 px at 16 px, 166.8 x 50 px at 20 px, at 320 px.
- After: `nowrap` and no shrinking at every width from 320 to 1440 px, both
  roots (light, store button) and at the 20 px root in the phone and Firefox
  states (dark); no element of the row past its content edge at any of
  them. "Add to Chrome" unchanged at 320 px: 133.4 x 40 px and 166.8 x 50 px.
- The phone label put into the header button at 320 px, 20 px root: before,
  two lines, 210 x 60 px, ending at 300 px; after, one line, 222.4 x 50 px,
  ending at 312.4 px, 12.4 px past the content edge (no sideways scroll,
  scroll width 320). At 16 px it is 178 x 40 px either way. The header keeps
  the store link in every state, so this label is never shown there.
