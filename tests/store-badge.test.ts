/**
 * The Chrome Web Store's badge in "Who makes it", on the home page and About
 * (feature store-badge). The listing shows a badge beside this site's address;
 * the two sections quote its words, link the listing (a counted store link,
 * position `badge`) and give the day it was read. About adds the publisher
 * guide's "cannot pay" and what the badge is not about.
 *
 * Everything shown comes from one value, `site.store.badge` in
 * src/config/site.ts. With it null, nothing of it shows anywhere, so taking the
 * badge off the site is that one value: the checks on the build follow it
 * (the quote while it is set, nothing while it is null), and both states are
 * rendered through Astro's container with the config changed one way, as the
 * counter's on and off checks are.
 *
 * The listing's words, the help page and the guide were read on 19 December
 * 2026 (DECISIONS.md, that day's store-badge/words line): no Google page tied the words to a badge name,
 * so the pages say "a badge".
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { site, taggedStoreUrl, type StoreBadge } from '../src/config/site.ts';
import { storeClickAttributes } from '../src/lib/counter.ts';
import { formatDay } from '../src/lib/dates.ts';
import { getPage } from '../src/lib/registry.ts';
import { parseHtml } from './lib/html.ts';
import { DIST } from './lib/paths.ts';

type SiteModule = typeof import('../src/config/site.ts');

/** The badge's label on the listing, read on 19 December 2026: its two sentences, without "Learn more." */
const WORDS = 'Created by the owner of the listed website. The publisher has a good record with no history of violations.';
/** Google's publisher guide, "Item badges", read the same day: its "cannot", not the help page's contraction. */
const GUIDE_SAYS = 'developers cannot pay to receive Chrome Web Store badges';
const HELP_URL = 'https://support.google.com/chrome_webstore/answer/1050673';
const GUIDE_URL = 'https://developer.chrome.com/docs/webstore/discovery#badges';
const LINK_TEXT = 'the extension’s Chrome Web Store listing';
const GUIDE_LINK_TEXT = 'Google’s guide for publishers';
const NOT_ABOUT =
  'The badge is about who publishes the extension, not about what the extension does with a file: that is what the three checks below show.';

/** What the pages may never call the badge or the extension, and the badge names no Google page ties to its words. */
const NEVER = /\b(verified|approved|certified|trusted|safe)\b/iu;
const NAMES = /Established Publisher|Editors|Featured/iu;

/** The quote paragraph's text, built from a badge. */
const quoteText = (badge: StoreBadge): string =>
  `On ${LINK_TEXT}, read on ${formatDay(badge.readOn)}, a badge under its name and beside this site’s address reads: “${badge.words}”`;
/** About's second paragraph: the guide's sentence, then what the badge is not about. */
const guideText = (badge: StoreBadge): string =>
  `${GUIDE_LINK_TEXT}, read on ${formatDay(badge.guide.readOn)}, says that “${badge.guide.says}”. ${NOT_ABOUT}`;

/**
 * A badge for the rendered "on" state. Its words, days, quote and guide address are all unlike the
 * config's, so a page that wrote any of them by hand, instead of reading `store.badge`, shows.
 */
const FIXTURE: StoreBadge = {
  words: 'Words set in this test for the rendered state. They stand in for the label.',
  readOn: '2026-12-17',
  help: { url: 'https://support.google.com/chrome_webstore/answer/1', title: 'A help page set in this test', readOn: '2026-12-16' },
  guide: {
    url: 'https://developer.chrome.com/docs/webstore/fixture#badges',
    title: 'A guide set in this test',
    readOn: '2026-12-15',
    says: 'words of a guide set in this test',
  },
};

const EMPTY = '<!DOCTYPE html><html><body></body></html>';
const built = (path: string): Document => {
  const file = join(DIST, path);
  return parseHtml(existsSync(file) ? readFileSync(file, 'utf8') : EMPTY);
};

function htmlFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return htmlFiles(full);
    return name.endsWith('.html') ? [full] : [];
  });
}

const text = (el: Element | null | undefined): string => (el?.textContent ?? '').replace(/\s+/gu, ' ').trim();
const who = (doc: Document): Element | null => doc.querySelector('main section[data-block="who-makes-it"]');
/** The section's text column: its paragraphs, in order. */
const column = (doc: Document): Element[] => Array.from(who(doc)?.querySelector('.reading')?.children ?? []);

/** The quote paragraph, as a page with the badge must show it. */
function expectQuote(doc: Document, campaign: string, badge: StoreBadge): void {
  const quote = who(doc)?.querySelector('p[data-part="store-badge"]') ?? null;
  expect(quote, 'a paragraph quoting the badge in "Who makes it" (p[data-part="store-badge"])').not.toBeNull();
  expect(text(quote), 'the listing’s two sentences, quoted, with the listing named, the day read and where the words stand').toBe(
    quoteText(badge),
  );
  const copied = quote?.querySelector('[data-verbatim]') ?? null;
  expect(text(copied), 'the words, inside the page’s quotation marks, marked as copied text').toBe(`“${badge.words}”`);
  expect(copied?.closest('[translate="no"]') ?? null, 'Google’s words stay open to page translation').toBeNull();
  expect(copied?.querySelector('[translate="no"]') ?? null, 'no part of the quote is kept from translation').toBeNull();

  const links = Array.from(quote?.querySelectorAll('a') ?? []);
  expect(links.length, 'one link: the listing').toBe(1);
  const link = links[0];
  expect(text(link), 'the link says where it goes').toBe(LINK_TEXT);
  expect(link?.getAttribute('href'), 'a store link with the page’s campaign tag').toBe(taggedStoreUrl(campaign));
  expect(link?.getAttribute('data-umami-event'), 'counted as a store click').toBe('store-click');
  expect(link?.getAttribute('data-umami-event-page'), 'counted with the page').toBe(campaign);
  expect(link?.getAttribute('data-umami-event-position'), 'counted at the new position').toBe('badge');

  const day = quote?.querySelector(`time[datetime="${badge.readOn}"]`) ?? null;
  expect(text(day), 'the day the listing was read').toBe(formatDay(badge.readOn));
}

/** Nothing of the badge in a page: no quote, no badge link, no guide, no day in "Who makes it". */
function expectNoBadge(doc: Document, page: string): void {
  const section = who(doc);
  expect(section, `${page}: "Who makes it" is still there`).not.toBeNull();
  expect(doc.querySelectorAll('[data-part^="store-badge"]').length, `${page}: no badge paragraph`).toBe(0);
  expect(doc.querySelectorAll('a[data-umami-event-position="badge"]').length, `${page}: no badge link`).toBe(0);
  expect(doc.querySelectorAll(`a[href^="${GUIDE_URL.split('#')[0]}"]`).length, `${page}: no link to the guide`).toBe(0);
  expect(section?.querySelectorAll('time').length, `${page}: no day in "Who makes it"`).toBe(0);
  expect(text(section), `${page}: "Who makes it" says nothing of a badge`).not.toMatch(/badge/iu);
  expect(text(doc.body), `${page}: the listing’s words appear nowhere`).not.toContain('Created by the owner');
}

/** The words and pictures neither section may carry. */
function expectPlainSection(doc: Document, page: string): void {
  const section = who(doc);
  expect(text(section), `${page}: nothing calls the badge or the extension verified, approved, certified, trusted or safe`).not.toMatch(
    NEVER,
  );
  expect(text(section), `${page}: no badge name, as no Google page ties the words to one`).not.toMatch(NAMES);
  expect(section?.querySelectorAll('img, svg, picture').length, `${page}: no picture, icon or logo in "Who makes it"`).toBe(0);
  // Rating types are the suite's structured-data rule's; a bare "rating" would match the home page's "operatingSystem".
  for (const script of Array.from(doc.querySelectorAll('script[type="application/ld+json"]'))) {
    expect(script.textContent ?? '', `${page}: structured data says nothing of the badge`).not.toMatch(
      /badge|Created by the owner|violations/iu,
    );
  }
}

const HOME = getPage('home');
const ABOUT = getPage('about');

describe('store.badge in the site config', () => {
  it('holds the listing’s words and the day read, and Google’s help and publisher guide with their days', () => {
    const badge = site.store.badge;
    if (badge === null) {
      // Off: the build shows nothing of it (the checks below), and there is nothing else to hold.
      expect(badge).toBeNull();
      return;
    }
    expect(badge.words, 'the label’s two sentences, word for word').toBe(WORDS);
    expect(badge.readOn, 'the day the listing was read (YYYY-MM-DD)').toMatch(/^\d{4}-\d{2}-\d{2}$/u);
    expect(badge.help.url, 'the help page the label’s "Learn more" opens').toBe(HELP_URL);
    expect(badge.help.title).toBe('Tips for using the Chrome Web Store');
    expect(badge.help.readOn).toMatch(/^\d{4}-\d{2}-\d{2}$/u);
    expect(badge.guide.url, 'the publisher guide’s "Item badges" section').toBe(GUIDE_URL);
    expect(badge.guide.title).toBe('Discovery on the Chrome Web Store');
    expect(badge.guide.readOn).toMatch(/^\d{4}-\d{2}-\d{2}$/u);
    expect(badge.guide.says, 'the guide’s own words, with its "cannot"').toBe(GUIDE_SAYS);
    for (const day of [badge.readOn, badge.help.readOn, badge.guide.readOn]) {
      expect(() => formatDay(day), `${day} is a calendar day`).not.toThrow();
    }
  });

  it('counts a click on the badge’s link at its own position', () => {
    expect(storeClickAttributes('about', 'badge')).toEqual({
      'data-umami-event': 'store-click',
      'data-umami-event-page': 'about',
      'data-umami-event-position': 'badge',
    });
  });
});

describe('the badge in this build, as store.badge sets it', () => {
  const about = built('about/index.html');
  const home = built('index.html');

  it('About: the quote after the maker’s paragraph, then the guide’s sentence and what the badge is not about', () => {
    const badge = site.store.badge;
    expectPlainSection(about, 'About');
    if (badge === null) {
      expectNoBadge(about, 'About');
      return;
    }
    expectQuote(about, ABOUT.campaign, badge);
    const parts = column(about);
    expect(text(parts[0]), 'first, the maker’s paragraph').toMatch(new RegExp(`^${site.name} is made by ${site.maker.name}\\.`, 'u'));
    expect(parts[1]?.getAttribute('data-part'), 'then the quote, after the first paragraph').toBe('store-badge');
    expect(parts[2]?.getAttribute('data-part'), 'then the guide’s sentence').toBe('store-badge-limits');
    expect(text(parts[3]), 'then the developer’s paragraph, as before').toMatch(/^The developer does not collect/u);

    const limits = parts[2] ?? null;
    expect(text(limits), 'the guide’s words, linked and dated, then what the badge is not about').toBe(guideText(badge));
    const guide = limits?.querySelector('a') ?? null;
    expect(guide?.getAttribute('href'), 'the guide is linked').toBe(badge.guide.url);
    expect(text(guide)).toBe(GUIDE_LINK_TEXT);
    expect(limits?.querySelectorAll('a').length, 'one link: the guide').toBe(1);
    expect(text(limits?.querySelector(`time[datetime="${badge.guide.readOn}"]`)), 'the day the guide was read').toBe(
      formatDay(badge.guide.readOn),
    );
    const copied = limits?.querySelector('[data-verbatim]') ?? null;
    expect(text(copied), 'the guide’s words, quoted').toBe(`“${badge.guide.says}”`);
    expect(copied?.closest('[translate="no"]') ?? null, 'open to page translation').toBeNull();
  });

  it('home: the quote after the maker’s paragraph and before Learn more, and no guide sentence', () => {
    const badge = site.store.badge;
    expectPlainSection(home, 'home');
    if (badge === null) {
      expectNoBadge(home, 'home');
      return;
    }
    expectQuote(home, HOME.campaign, badge);
    const parts = column(home);
    expect(text(parts[0]), 'first, the maker’s paragraph').toMatch(new RegExp(`^${site.name} is made by ${site.maker.name},`, 'u'));
    expect(parts[1]?.getAttribute('data-part'), 'then the quote').toBe('store-badge');
    expect(parts[2]?.classList.contains('section-more'), 'then Learn more').toBe(true);
    expect(parts.length, 'nothing else').toBe(3);
    expect(home.querySelector('[data-part="store-badge-limits"]'), 'the guide’s sentence is on About only').toBeNull();
    expect(text(who(home)), 'no "cannot pay" on the home page').not.toContain('cannot pay');
  });

  it('shows nothing of the badge on any other page: the job pages, the privacy page and the 404 page', () => {
    const others = htmlFiles(DIST).filter((file) => ![join(DIST, 'index.html'), join(DIST, 'about', 'index.html')].includes(file));
    expect(others.length, 'the other built pages').toBeGreaterThan(5);
    for (const file of others) {
      const doc = parseHtml(readFileSync(file, 'utf8'));
      const page = file.slice(DIST.length);
      expect(doc.querySelectorAll('a[data-umami-event-position="badge"]').length, `${page}: no badge link`).toBe(0);
      expect(doc.querySelectorAll('[data-part^="store-badge"]').length, `${page}: no badge paragraph`).toBe(0);
      expect(text(doc.body), `${page}: not the listing’s words`).not.toContain('Created by the owner');
    }
  });
});

describe('both states of store.badge, rendered', () => {
  afterEach(() => {
    vi.doUnmock('../src/config/site.ts');
    vi.resetModules();
  });

  async function render(page: 'home' | 'about', badge: StoreBadge | null): Promise<Document> {
    vi.resetModules();
    const real = await vi.importActual<SiteModule>('../src/config/site.ts');
    vi.doMock('../src/config/site.ts', () => ({
      ...real,
      site: { ...real.site, store: { ...real.site.store, badge } },
    }));
    const { default: Page } =
      page === 'home' ? await import('../src/pages/index.astro') : await import('../src/pages/about/index.astro');
    const container = await AstroContainer.create();
    return parseHtml(await container.renderToString(Page));
  }

  it('with a badge, both pages quote it from the config, About with the guide’s sentence', async () => {
    const home = await render('home', FIXTURE);
    expectQuote(home, HOME.campaign, FIXTURE);
    expectPlainSection(home, 'home');
    expect(home.querySelector('[data-part="store-badge-limits"]'), 'home: no guide sentence').toBeNull();

    const about = await render('about', FIXTURE);
    expectQuote(about, ABOUT.campaign, FIXTURE);
    expectPlainSection(about, 'About');
    const limits = about.querySelector('[data-part="store-badge-limits"]');
    expect(text(limits), 'About: the guide’s sentence, its words and day from the config').toBe(guideText(FIXTURE));
    expect(limits?.querySelector('a')?.getAttribute('href'), 'About: the guide’s address from the config').toBe(FIXTURE.guide.url);
    expect(text(home.body) + text(about.body), 'no page writes the listing’s own words by hand').not.toContain(WORDS);
    expect(text(about.body), 'no page writes the guide’s own words by hand').not.toContain(GUIDE_SAYS);
  });

  it('with store.badge null, neither page shows any of it, and each section holds what it held before', async () => {
    const home = await render('home', null);
    expectNoBadge(home, 'home');
    expect(column(home).length, 'home: the maker’s paragraph and Learn more').toBe(2);
    expect(column(home)[1]?.classList.contains('section-more')).toBe(true);

    const about = await render('about', null);
    expectNoBadge(about, 'About');
    const parts = column(about);
    expect(parts.length, 'About: the maker’s paragraph, the developer’s and the button').toBe(3);
    expect(text(parts[1])).toMatch(/^The developer does not collect/u);
    expect(parts[2]?.classList.contains('section-more')).toBe(true);
  });
});
