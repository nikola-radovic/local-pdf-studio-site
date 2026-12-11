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
