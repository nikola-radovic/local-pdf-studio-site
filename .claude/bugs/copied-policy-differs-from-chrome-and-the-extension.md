# The copied privacy policy: two Chrome statements that no longer hold, and an address the extension's policy does not give

## What was seen

The privacy page copies the extension's PRIVACY.md word for word inside
`data-verbatim`, so its word rules do not read it. Read against today's pages,
the copy has four problems; three of them must be fixed in the extension's own
PRIVACY.md first and then copied again.

1. **"about 4 GB"** (section 3.2, Ask this document): "The first time you ask,
   **Chrome** may download its built-in model, about 4 GB, from Google." Chrome's
   Prompt API page, read on 10 December 2026, gives no size: "Gemini Nano's
   exact size may vary as the browser updates the model. To determine the
   current size, visit chrome://on-device-internals." It asks for at least
   22 GB of free space. No public page read today gives 4 GB.
2. **"read data on the sites you visit"** (section 3.1, Use Studio for all
   PDFs): Chrome's warning for access to all sites, in Chrome's list of
   permission warnings read on 10 December 2026, is "Read and change all your
   data on all websites." The policy leaves out "change", which is the part a
   reader would want to know before granting it.
3. **The published address.** The page says "Published at:
   https://localpdfstudio.com/privacy/" and, in section 9, "This policy is
   published at https://localpdfstudio.com/privacy/". The extension's current
   PRIVACY.md (lines 5 and 147, version 1.6.1) gives
   https://nikola-radovic.github.io/local-pdf-studio/, and nothing in the
   extension names localpdfstudio.com. The change is the owner's choice
   (DECISIONS.md, 2026-12-10, feature/privacy-page), but it holds only once the
   extension's own policy, and the store listing's privacy link, give this
   address. The store listing, read on 10 December 2026, still links the
   github.io address. About's "Could this change?" ("the new version is published at the
   same address, this site's privacy page") depends on the same step.
4. **"word for word"**: the privacy page's description ("The privacy policy of
   the Local PDF Studio Chrome extension, word for word") is true except at the
   two addresses of item 3. It becomes true when item 3 is done in the
   extension.

Found by the pre-launch audit, 10 December 2026.

## How to reproduce

1. `grep -n "about 4 GB\|read data on the sites you visit\|github.io" src/policy/PRIVACY.md`
   (lines 95, 64, 5 and 147).
2. Open https://developer.chrome.com/docs/ai/prompt-api and search for "GB".
3. Open https://developer.chrome.com/docs/extensions/reference/permissions-list
   and find the warning for all-sites host access.

## Evidence

The quotations above, read on 10 December 2026. `src/policy/source.ts` line 18
records the old address as `publishedAt`; `src/lib/policy.ts` lines 118 to 127
swap it on purpose.

## Rule it breaks

CLAUDE.md, "Rules for the words": every sentence about the product is checked
against the README or a real run, and anything said about another product is
read on its own page that day. Copied text is exempt from the word rules, not
from being true.

## Where to look

The extension's PRIVACY.md (outside this repository): fix items 1 and 2, give
the new address (item 3), and update the store listing's privacy link. Then
copy it again into `src/policy/PRIVACY.md`, update `src/policy/source.ts`, and
remove the address swap in `src/lib/policy.ts` if it is no longer needed. The
privacy page's test (`tests/privacy-page.test.ts`) pins the old address and
the "4 GB" figure, so it changes with the copy. DEPLOY.md has no step for the
store's privacy link yet.
