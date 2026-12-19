/**
 * The values that change. Every page, the tests and the preview script read
 * them from here; nothing else in the repository repeats them.
 */

const domain = 'localpdfstudio.com';

/** Plain address of the Chrome Web Store listing. Only the footer links to it untagged. */
const storeUrl =
  'https://chromewebstore.google.com/detail/local-pdf-studio-offline/ocfegjfhboadmbpompimnbbpegjgoded';

/** One of Google's pages on the store's badges, and the day it was read (YYYY-MM-DD). */
export interface BadgeSource {
  url: string;
  /** The page's own title. */
  title: string;
  readOn: string;
}

/** The badge the store's listing shows beside this site's address, as read on the listing. */
export interface StoreBadge {
  /** The badge's label on the listing, word for word: its two sentences, without its "Learn more." */
  words: string;
  /** The day the listing was read (YYYY-MM-DD). */
  readOn: string;
  /** Google's help, the page the label's "Learn more" opens. */
  help: BadgeSource;
  /** Google's guide for publishers, and the words of it About quotes. */
  guide: BadgeSource & { says: string };
}

/**
 * The badge the listing shows under the extension's name, beside this site's
 * address. `words` are its label, which the listing gives as the badge link's
 * label and as its tooltip; the listing names the badge nowhere. The help page
 * and the guide each name two badges, Editors' Choice and Established
 * Publisher, and say a badge cannot be paid for; neither ties the listing's
 * words to a name, so the pages say "a badge". The home page and About quote
 * `words` in "Who makes it" (`StoreBadge`); About also quotes `guide.says`.
 * The help page is not linked: it is kept to be read again with the other two.
 *
 * When the listing drops the badge, set this to null: nothing of it shows on
 * any page.
 */
const badge: StoreBadge | null = {
  words: 'Created by the owner of the listed website. The publisher has a good record with no history of violations.',
  readOn: '2026-12-19',
  help: {
    url: 'https://support.google.com/chrome_webstore/answer/1050673',
    title: 'Tips for using the Chrome Web Store',
    readOn: '2026-12-19',
  },
  guide: {
    url: 'https://developer.chrome.com/docs/webstore/discovery#badges',
    title: 'Discovery on the Chrome Web Store',
    readOn: '2026-12-19',
    says: 'developers cannot pay to receive Chrome Web Store badges',
  },
};

export const site = {
  name: 'Local PDF Studio',
  domain,
  /** Origin of the live site, HTTPS only, no `www`. */
  url: `https://${domain}`,

  store: {
    url: storeUrl,
    /** Query every store button carries; `utm_campaign` is the page's campaign tag. */
    utm: { source: 'website', medium: 'site' },
    /** Typed wide, so the pages type-check with the badge set and with it null. */
    badge: badge as StoreBadge | null,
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
