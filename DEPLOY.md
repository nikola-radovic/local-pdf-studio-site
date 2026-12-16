# Publishing checklist

The owner's manual steps to put the site live at https://localpdfstudio.com.
Agents never run these; they stop at a local commit. Work top to bottom: the
order matters, and some steps wait on DNS, which can take hours.

`<user>` below is your GitHub username. Commands go in the Terminal app on
your Mac (`dig` and `curl` come with macOS).

**How long it takes.** About an hour of your own work, spread over a day:
DNS changes and the HTTPS certificate can each take up to 24 hours. Steps 1 to
5 put the site live; steps 6 to 8 can wait for another day.

**Words used below.**

- *Registrar*: the company you buy the domain from. It usually also runs the
  domain's *DNS*, the public list that tells browsers which computer serves
  `localpdfstudio.com`. Each line in that list is a *record*.
- *Apex* or *bare domain*: `localpdfstudio.com` with nothing in front. In a DNS
  panel its name is written `@` (some panels want the name field left empty
  instead).
- *TTL*: how long others may cache a record. Leave the registrar's default.

## 0. Before you start

- [ ] `main` holds everything that should go live. Every push to `main`
      publishes, so merge finished branches first and leave unfinished ones
      out.
- [ ] On `main`, run `npm run typecheck`, `npm run lint` and `npx vitest run`.
      The publishing workflow only builds the site; it does not run the tests,
      so this is the last check before the world sees it.

## 1. The domain and its mail

- [ ] Before buying, check that the registrar offers email forwarding on the
      domain (most include it) and lets you edit DNS records (A, AAAA, CNAME,
      TXT).
- [ ] Buy `localpdfstudio.com`. Turn down extras such as a website builder,
      hosting or a paid mailbox: none is needed.
- [ ] Open the domain's DNS page and remove any parking or default records the
      registrar created: usually an A record at `@` and a CNAME or A record at
      `www` pointing to a "this domain is parked" page. Leave any MX or TXT
      records that belong to email forwarding.
- [ ] Create one forwarding address on the domain (for example
      `hello@localpdfstudio.com`) that forwards to the contact address in
      `src/config/site.ts` (`maker.email`). SaaSHub asks for an address on the
      domain. The registrar adds the mail records (MX, and often a TXT) for
      you; do not delete them later.
- [ ] Send a test message to it from another address and see it arrive (look
      in spam too).
- [ ] If the footer should show the domain address instead, change
      `maker.email` in `src/config/site.ts` in a run of its own.

## 2. Verify the domain in your GitHub account

Do this before any record points at GitHub, so nobody else can claim the
domain for their own Pages site in between.

- [ ] On GitHub, click your profile picture (top right), **Settings**. In the
      sidebar, under "Code, planning, and automation", **Pages**. Then
      **Add a domain**, enter `localpdfstudio.com`, **Add domain**. This is
      your profile's settings, not the repository's.
- [ ] GitHub shows a TXT record. At the registrar, add it: type `TXT`, name
      `_github-pages-challenge-<user>` (the panel adds `.localpdfstudio.com`
      by itself; if it shows the full name, do not add it twice), value as
      given.
- [ ] Check it has arrived:
      `dig _github-pages-challenge-<user>.localpdfstudio.com +nostats +nocomments +nocmd TXT`.
      It works when the answer has a line ending in `TXT "<the value>"`. No
      such line yet: wait 15 minutes and try again (it can take up to 24
      hours).
- [ ] Back in GitHub, **Verify**. If you left the page, open the domain's
      `...` menu and **Continue verifying**. Leave the TXT record in place for
      good: removing it un-verifies the domain.

## 3. The repository and its Pages settings

GitHub says to name the custom domain in the repository before the DNS records
point at it.

- [ ] The repository is on GitHub and **Public** (repository **Settings >
      General**, at the bottom: "Danger Zone", **Change visibility**). The
      repository is meant to be public; nothing private goes in it.
- [ ] Push `main`: `git push origin main`.
- [ ] Repository **Settings > Pages > Build and deployment > Source**:
      **GitHub Actions**. The workflow in `.github/workflows/deploy.yml`
      publishes every push to `main`.
- [ ] Start the first run by hand: the **Actions** tab, **Deploy to GitHub
      Pages** in the list on the left, **Run workflow**, branch `main`, **Run
      workflow**. It takes a few minutes; both jobs (`build` and `deploy`)
      should end with a green tick. A red cross: click the run, then the red
      job, and read the last lines of the failing step.
- [ ] Until the custom domain works, GitHub shows the site at
      `https://<user>.github.io/<repository>/`, where it looks broken (no
      styles, dead links). That is expected: the site is built for the bare
      domain's root, not a folder.
- [ ] **Settings > Pages > Custom domain**: `localpdfstudio.com`, **Save**.
      GitHub reports "DNS check unsuccessful" until step 4 is done; that is
      expected. (With a workflow, GitHub ignores a `CNAME` file, so the
      repository has none.)

## 4. DNS records for the site

At the registrar's DNS page, add these records. No wildcard records
(`*.localpdfstudio.com`): they open the door to a domain takeover even after
verification. No other A, AAAA or CNAME records at `@` or `www`: a leftover
parking record stops the HTTPS certificate.

| Type | Name | Value |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| AAAA (optional, IPv6) | `@` | `2606:50c0:8000::153` |
| AAAA (optional) | `@` | `2606:50c0:8001::153` |
| AAAA (optional) | `@` | `2606:50c0:8002::153` |
| AAAA (optional) | `@` | `2606:50c0:8003::153` |
| CNAME | `www` | `<user>.github.io` (no repository name) |

The four A records are four separate lines with the same name. Some panels want
a full stop after a CNAME value (`<user>.github.io.`); the panel's help says
which. If the DNS panel has a proxy or "CDN" switch for a record (Cloudflare's
orange cloud), set these records to "DNS only": the certificate GitHub
requests needs the records to point straight at GitHub.

- [ ] Add the records.
- [ ] Check them. `dig localpdfstudio.com +noall +answer -t A` lists four lines,
      one per address above. `dig www.localpdfstudio.com +noall +answer`
      shows `www.localpdfstudio.com. ... CNAME <user>.github.io.` followed by
      GitHub's addresses. An empty answer means the records have not arrived:
      try again later.
- [ ] Back in the repository's **Settings > Pages**, the DNS check passes (a
      green tick next to the domain). It rechecks on its own; to hurry it,
      **Remove** the domain, type it again and **Save**.

Values from GitHub's "Managing a custom domain for your GitHub Pages site",
read 16 December 2026. Read that page again on the day you add them.

## 5. HTTPS and the first look

- [ ] **Settings > Pages**: tick **Enforce HTTPS** once it is offered. The
      certificate can take up to an hour after the DNS check passes, and GitHub
      says the box itself can take up to 24 hours to appear. Still greyed out after that: **Remove** the custom
      domain, type it again and **Save**, which requests a new certificate.
- [ ] `curl -sI https://www.localpdfstudio.com/` answers with a redirect: a
      `301` on the first line and `location: https://localpdfstudio.com/`.
      GitHub makes this redirect by itself, because both the bare domain and
      `www` have records.
- [ ] `curl -sI http://localpdfstudio.com/` (plain `http`) redirects to the
      `https` address.
- [ ] https://localpdfstudio.com/ shows the home page, with its styles. If it
      shows an old or broken page, open it in a private window: the browser
      may have kept the parked page.
- [ ] https://localpdfstudio.com/no-such-page/ shows the not-found page.
- [ ] https://localpdfstudio.com/robots.txt and
      https://localpdfstudio.com/sitemap.xml open, and the sitemap lists only
      live pages.
- [ ] Click each store button on one page: it opens the store listing.
- [ ] Paste the home address into a link-preview checker (or a draft post) and
      see the 1200 x 630 picture.

## 6. Google Search Console

- [ ] At https://search.google.com/search-console, the property menu (top
      left), **+ Add property**, then the **Domain** type, and type
      `localpdfstudio.com` (no `https://`, no `www`).
- [ ] Verify it with the DNS TXT record Search Console gives
      (`google-site-verification=...`): at the registrar, a TXT record with
      name `@` (or empty) and that text as the value. Then **Verify**. If it
      fails, choose **Verify later** and try again in a few hours; Google
      allows up to two or three days. Leave the record in place.
- [ ] **Sitemaps** (left menu): in "Add a new sitemap", enter
      `https://localpdfstudio.com/sitemap.xml`, **Submit**. Pages start to
      show in the reports after a few days.
- [ ] Link the site to the store: in the Chrome Web Store developer dashboard,
      the extension's **Store listing** tab, the **Official URL** list offers
      only sites verified in Search Console. Pick `localpdfstudio.com`. Do the
      Search Console steps with the same Google account as the developer
      account; if the domain is missing from the list, **Add a new site** in
      that list opens Search Console for it.

## 7. Bing Webmaster Tools

- [ ] Sign in at https://www.bing.com/webmasters and **import the site from
      Google Search Console** (or add it and verify by DNS).
- [ ] Submit `https://localpdfstudio.com/sitemap.xml` if the import did not.

## 8. The page counter (Umami Cloud)

The site writes no counter script until it has a website ID.

- [ ] Create the Umami Cloud account.
- [ ] **Websites**, **Add website**: name `Local PDF Studio`, domain
      `localpdfstudio.com`, **Save**.
- [ ] Copy its **Website ID**: on the website's **Edit** page, under
      "Tracking code", it is the value of `data-website-id` (a long code of
      letters, digits and dashes). Copy only the ID; the site writes the script
      itself.
- [ ] Put it into `src/config/site.ts` as `counter.websiteId`, in a run of its
      own (`npx vitest run` must stay green), and publish.
- [ ] Open the live site, then the Umami dashboard: the visit shows up.
      Visits from `localhost` are not counted (`data-domains`).
- [ ] Click a store button and check the `store-click` event arrives with its
      `page` and `position`.
- [ ] Update the privacy page's "This website" section to name what the
      counter records, if it is live by then.

## Publishing a change later

- [ ] Finish the change on its branch, merge it into `main`, run the three
      checks from step 0, then `git push origin main`.
- [ ] Watch the run in the **Actions** tab; the site updates a few minutes after
      the push, once both jobs have a green tick. A page that still looks old is usually the browser's
      cache: reload it, or open it in a private window.

## If something goes wrong

- **A run failed.** Nothing changed on the live site: GitHub keeps the last
  good version until a run succeeds. Read the failing step's log, fix it on a
  branch, and push again.
- **A bad version went live.** Undo it on `main` (`git revert <commit>`, then
  `git push origin main`), or, within 30 days of it, re-run an earlier good run:
  **Actions**, that run, **Re-run all jobs**.
- **The domain stopped working.** Check that the TXT records from steps 2 and 6
  and the records from step 4 are still there; a registrar's renewal or
  "reset" can remove them. Keep the domain on automatic renewal.
- **GitHub says the domain is taken.** Someone else's Pages site names it.
  Finish step 2 (verification), then save the
  domain again in step 3.

GitHub's own help pages for these steps: "Verifying your custom domain for
GitHub Pages", "Securing your GitHub Pages site with HTTPS" and "Troubleshooting
custom domains and GitHub Pages", all under https://docs.github.com/en/pages.
