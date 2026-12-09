# Publishing checklist

The owner's manual steps to put the site live at https://localpdfstudio.com.
Agents never run these; they stop at a local commit. Work top to bottom: some
steps wait on DNS, which can take hours.

`<user>` below is your GitHub username.

## 1. The domain and its mail

- [ ] Before buying, check that the registrar offers email forwarding on the
      domain (most include it).
- [ ] Buy `localpdfstudio.com`.
- [ ] Remove any parking or default records the registrar created.
- [ ] Create one forwarding address on the domain (for example
      `hello@localpdfstudio.com`) that forwards to the contact address in
      `src/config/site.ts` (`maker.email`). SaaSHub asks for an address on the
      domain.
- [ ] Send a test message to it and see it arrive.
- [ ] If the footer should show the domain address instead, change
      `maker.email` in `src/config/site.ts` in a run of its own.

## 2. Verify the domain in your GitHub account

Do this first, so nobody else can claim the domain for their Pages site.

- [ ] GitHub, your profile **Settings > Pages > Add a domain**, enter
      `localpdfstudio.com`, **Add domain**.
- [ ] At the registrar, add the TXT record GitHub shows:
      name `_github-pages-challenge-<user>`, value as given.
- [ ] Check it has propagated:
      `dig _github-pages-challenge-<user>.localpdfstudio.com +nostats +nocomments +nocmd TXT`
- [ ] Back in GitHub, **Verify**. Leave the TXT record in place.

## 3. DNS records for the site

No wildcard records (`*.localpdfstudio.com`): they open the door to a domain
takeover even after verification.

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

- [ ] Add the records.
- [ ] Check them: `dig localpdfstudio.com +noall +answer -t A` lists the four
      addresses; `dig www.localpdfstudio.com +noall +answer` shows the CNAME.

Values from GitHub's "Managing a custom domain for your GitHub Pages site",
read 9 December 2026. Read that page again on the day you add them.

## 4. The repository and its Pages settings

- [ ] Create the public repository for the site and push `main`.
- [ ] Repository **Settings > Pages > Build and deployment > Source**:
      **GitHub Actions**. The workflow in `.github/workflows/deploy.yml`
      publishes every push to `main`; the first run can be started by hand from
      the Actions tab.
- [ ] **Settings > Pages > Custom domain**: `localpdfstudio.com`, **Save**.
      Wait for the DNS check to pass. (With a workflow, GitHub ignores a
      `CNAME` file, so the repository has none.)
- [ ] Tick **Enforce HTTPS** once it is offered (it can take up to 24 hours).
- [ ] With records for both the bare domain and `www`, GitHub redirects
      `www.localpdfstudio.com` to `localpdfstudio.com` by itself. Check it:
      `curl -sI https://www.localpdfstudio.com/` answers with a redirect to
      `https://localpdfstudio.com/`.
- [ ] Check `http://localpdfstudio.com/` redirects to HTTPS.

## 5. After the first publish

- [ ] https://localpdfstudio.com/ shows the home page.
- [ ] https://localpdfstudio.com/no-such-page/ shows the not-found page.
- [ ] https://localpdfstudio.com/robots.txt and
      https://localpdfstudio.com/sitemap.xml open, and the sitemap lists only
      live pages.
- [ ] Paste the home address into a link-preview checker (or a draft post) and
      see the 1200 x 630 picture.

## 6. Google Search Console

- [ ] Add a **Domain** property for `localpdfstudio.com`.
- [ ] Verify it with the DNS TXT record Search Console gives
      (`google-site-verification=...`). Leave the record in place.
- [ ] **Sitemaps**: submit `https://localpdfstudio.com/sitemap.xml`.
- [ ] Use the same Google account as the Chrome Web Store developer account:
      the store's **Official URL** list (Store listing in the developer
      dashboard) offers the domains verified there. Pick `localpdfstudio.com`.

## 7. Bing Webmaster Tools

- [ ] Sign in and **import the site from Google Search Console** (or add it and
      verify by DNS).
- [ ] Submit `https://localpdfstudio.com/sitemap.xml` if the import did not.

## 8. The page counter (Umami Cloud)

The site writes no counter script until it has a website ID.

- [ ] Create the Umami Cloud account.
- [ ] Add a website: name `Local PDF Studio`, domain `localpdfstudio.com`.
- [ ] Copy its **Website ID**.
- [ ] Put it into `src/config/site.ts` as `counter.websiteId`, in a run of its
      own (`npx vitest run` must stay green), and publish.
- [ ] Open the live site, then the Umami dashboard: the visit shows up.
      Visits from `localhost` are not counted (`data-domains`).
- [ ] Click a store button and check the `store-click` event arrives with its
      `page` and `position`.
- [ ] Update the privacy page's "This website" section to name what the
      counter records, if it is live by then.
