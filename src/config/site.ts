/**
 * The values that change. Every page, the tests and the preview script read
 * them from here; nothing else in the repository repeats them.
 */

const domain = 'localpdfstudio.com';

/** Plain address of the Chrome Web Store listing. Only the footer links to it untagged. */
const storeUrl =
  'https://chromewebstore.google.com/detail/local-pdf-studio-offline/ocfegjfhboadmbpompimnbbpegjgoded';

export const site = {
  name: 'Local PDF Studio',
  domain,
  /** Origin of the live site, HTTPS only, no `www`. */
  url: `https://${domain}`,

  store: {
    url: storeUrl,
    /** Query every store button carries; `utm_campaign` is the page's campaign tag. */
    utm: { source: 'website', medium: 'site' },
  },

  /** The extension version the pages were checked against, and the day they were checked (YYYY-MM-DD). */
  extension: {
    version: '1.7.0',
    checkedOn: '2026-12-19',
  },

  maker: {
    name: 'Nikola Radović',
    email: 'hello@localpdfstudio.com',
  },

  /**
   * Umami Cloud page counter. While `websiteId` is empty, no counter script is
   * written into any page. `hosts` are the only hosts besides this site that a
   * page may request: the script is served from the first, and it posts its
   * counts to the second.
   */
  counter: {
    websiteId: '110cc8f6-4800-4f0d-930b-2c3fd7026b46',
    scriptUrl: 'https://cloud.umami.is/script.js',
    hosts: ['cloud.umami.is', 'gateway.umami.is'],
  },
} as const;

/** The store listing address with a page's campaign tag. */
export function taggedStoreUrl(campaign: string): string {
  const query = new URLSearchParams({
    utm_source: site.store.utm.source,
    utm_medium: site.store.utm.medium,
    utm_campaign: campaign,
  });
  return `${site.store.url}?${query.toString()}`;
}

/** The one sentence that defines the product, the same way on every page. */
export const definition =
  'Local PDF Studio is a free Chrome extension that edits, fills, signs, redacts and compresses PDFs on your own computer, with no upload and no account.';
