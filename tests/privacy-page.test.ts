/**
 * The privacy page (/privacy/): the extension's privacy policy word for word,
 * from the copy in src/policy/PRIVACY.md and its source record, plus one
 * section of the site's own, "This website". Global setup has built dist/;
 * these checks read the built HTML.
 *
 * The copy gives this page's own address where it says where it is published
 * (the "Published at:" line and section 9's sentence), so the page shows it as
 * it is. The only other difference: each section anchor of the old published
 * page is on the same heading here. Markup may change (the menu paths in
 * `kbd`, the table's scroll box, a figure kept with its unit); words may not.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { site } from '../src/config/site.ts';
import { policySource } from '../src/policy/source.ts';
import { getPage } from '../src/lib/registry.ts';
import { TRANSLATED_CODE } from './lib/expectations.ts';
import { parseHtml } from './lib/html.ts';
import { DIST, ROOT } from './lib/paths.ts';

type SiteModule = typeof import('../src/config/site.ts');

const PAGE = getPage('privacy');
const FILE = join(DIST, 'privacy', 'index.html');
const RAW = existsSync(FILE) ? readFileSync(FILE, 'utf8') : '';
const doc = parseHtml(RAW || '<!DOCTYPE html><html><body></body></html>');
const SOURCE_FILE = join(ROOT, 'src/policy/PRIVACY.md');
const SOURCE = readFileSync(SOURCE_FILE, 'utf8');

/** The address the copy gives as where the policy is published: this page's own. */
const NEW_ADDRESS = 'https://localpdfstudio.com/privacy/';
/** The old published page's address, which the copy gave until the extension's 1.7.0. */
const OLD_ADDRESS = 'https://nikola-radovic.github.io/local-pdf-studio/';

/**
 * src/lib/policy.ts keeps a code address of up to this many characters on one line. A longer one is
 * left to break: no 320 px line at the 20 px root holds it (tests/job-page.test.ts, unbreakable code).
 */
const SHORT_ADDRESS = 20;

/** The day Umami's documentation was read for "This website". */
const UMAMI_READ_ON = '2026-12-10';

/**
 * Every section anchor of the old published page (the extension's
 * docs/index.html at the recorded commit): its id, its heading level and its
 * heading's words.
 */
const OLD_ANCHORS: readonly [id: string, tag: 'h2' | 'h3', heading: string][] = [
  ['summary', 'h2', 'Summary'],
  ['collection', 'h2', '1. Data We Collect'],
  ['storage', 'h2', '2. Data Stored on Your Device'],
  ['installed-fonts', 'h3', '2.1 Optional: “Use my installed fonts”'],
  ['batch-recipes', 'h3', '2.2 Batch recipes'],
  ['fill-from-spreadsheet', 'h3', '2.3 Fill from a spreadsheet'],
  ['network', 'h2', '3. Outbound Network Connections'],
  ['all-pdfs', 'h3', '3.1 Optional: “Use Studio for all PDFs”'],
  ['context-menu', 'h3', '3.2 Right-click menu'],
  ['translate', 'h3', '3.3 Translate'],
  ['ask', 'h3', '3.4 Ask this document'],
  ['read-aloud', 'h3', '3.5 Read aloud'],
  ['sharing', 'h2', '4. Data Sharing'],
  ['limited-use', 'h2', '5. Limited Use'],
  ['permissions', 'h2', '6. Chrome Permissions'],
  ['children', 'h2', '7. Children’s Privacy'],
  ['security', 'h2', '8. Security'],
  ['changes', 'h2', '9. Changes to This Policy'],
  ['contact', 'h2', '10. Contact'],
];

/** The policy's five menu paths, in document order: each set as keyboard text, where the arrow has a font. */
const MENU_PATHS = [
  'Settings → Editor',
  'Settings → Browser',
  'Settings → Editor → “Offer to translate”',
  'Settings → Editor',
  'Chrome settings → AI → On-device AI',
];

/** Typographic quotes read as straight ones: the processor curls the copy's quotes, which is not a change of word. */
const straight = (text: string): string => text.replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
const words = (text: string): string[] => straight(text).split(/\s+/u).filter(Boolean);
const collapse = (text: string | null | undefined): string => (text ?? '').replace(/\s+/gu, ' ').trim();

/** The copy's text, one block at a time (heading, paragraph, list item, table cell), its Markdown taken away. */
function markdownBlocks(markdown: string): string[] {
  const blocks: string[] = [];
  let paragraph: string[] = [];
  const flush = (): void => {
    if (paragraph.length > 0) blocks.push(paragraph.join(' '));
    paragraph = [];
  };
  for (const raw of markdown.split('\n')) {
    const line = raw.trim();
    if (line === '') {
      flush();
    } else if (/^#{1,6} /u.test(line)) {
      flush();
      blocks.push(line.replace(/^#{1,6} /u, ''));
    } else if (line.startsWith('|')) {
      flush();
      if (!/^\|[\s|:-]+\|$/u.test(line))
        blocks.push(
          ...line
            .slice(1, -1)
            .split('|')
            .map((cell) => cell.trim()),
        );
    } else if (/^[-*] /u.test(line)) {
      flush();
      blocks.push(line.slice(2));
    } else {
      paragraph.push(line);
    }
  }
  flush();
  return blocks.map((block) =>
    block
      .replace(/\*\*/gu, '')
      .replace(/`/gu, '')
      .replace(/<((?:https?|mailto):[^>]+)>/gu, '$1')
      .replace(/\[([^\]]+)\]\([^)]+\)/gu, '$1'),
  );
}

const BLOCK = 'h1, h2, h3, h4, p, li, th, td';

/** Elements that hold text and no other such element, in document order. */
function leafBlocks(root: Element): Element[] {
  return Array.from(root.querySelectorAll(BLOCK)).filter((element) => !element.querySelector(BLOCK));
}

/** Every text node under an element, with the element that holds it. */
function textNodes(root: Node): { text: string; parent: Element }[] {
  const found: { text: string; parent: Element }[] = [];
  const walk = (node: Node): void => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === 3 && child.parentElement)
        found.push({
          text: child.textContent ?? '',
          parent: child.parentElement,
        });
      else if (child.nodeType === 1) walk(child);
    }
  };
  walk(root);
  return found;
}

function firstDifference(a: readonly string[], b: readonly string[]): number {
  for (let index = 0; index < Math.max(a.length, b.length); index += 1) {
    if (a[index] !== b[index]) return index;
  }
  return -1;
}

const main = (): Element | null => doc.querySelector('main');
const copy = (): Element | null => doc.querySelector('main [data-verbatim]');
const ownSection = (): Element | null => doc.querySelector('main h2#this-website')?.closest('section') ?? null;

describe('privacy page: the copied source', () => {
  it('keeps a byte-for-byte copy of the extension’s PRIVACY.md, with the commit it came from', () => {
    const digest = createHash('sha256').update(readFileSync(SOURCE_FILE)).digest('hex');
    expect(digest, 'src/policy/PRIVACY.md is the file source.ts records, unedited').toBe(policySource.sha256);
    expect(policySource.commit, 'the extension commit, in full').toMatch(/^[0-9a-f]{40}$/u);
    expect(policySource.file).toBe('PRIVACY.md');
    expect(SOURCE, 'the record’s "Last updated" day is the copy’s own').toContain(
      `**Last updated:** ${policySource.lastUpdated}`,
    );
    expect(SOURCE, 'the record’s published address is the one the copy names').toContain(
      `**Published at:** <${policySource.publishedAt}>`,
    );
    expect(policySource.publishedAt, 'the copy gives the website’s own address').toBe(NEW_ADDRESS);
    expect(SOURCE, 'section 9 gives it too').toContain(`This policy is published at <${NEW_ADDRESS}>.`);
    expect(SOURCE.includes(OLD_ADDRESS), 'the copy names the old address nowhere').toBe(false);
  });
});

describe('privacy page: the two Chrome statements (copied-policy-differs-from-chrome-and-the-extension)', () => {
  // Chrome's Prompt API page, read on 19 December 2026: "At least 22 GB of free space on the volume that
  // contains your Chrome profile", and the model's "exact size may vary as the browser updates the model.
  // To determine the current size, visit chrome://on-device-internals". It gives no model size.
  it('gives no size for Chrome’s model, and the free space Chrome asks for', () => {
    const text = straight(collapse(copy()?.textContent));
    expect(text, 'no figure Chrome’s page does not give').not.toMatch(/about 4\s+GB/u);
    expect(text).toContain('Its exact size may vary as Chrome updates the model; to determine the current size, visit chrome://on-device-internals.');
    expect(text).toContain('Chrome requires at least 22 GB of free space on the volume that contains your Chrome profile.');
  });

  // Chrome's warning for access to every site, "change" included (the ticket's item 2).
  it('quotes Chrome’s warning for every site in full', () => {
    const text = straight(collapse(copy()?.textContent));
    expect(text).not.toContain('read data on the sites you visit');
    expect(text).toContain('Chrome asks you to grant the Extension permission to "Read and change all your data on all websites" (<all_urls>).');
  });
});

describe('privacy page: built and named', () => {
  it('is built at /privacy/', () => {
    expect(existsSync(FILE), 'dist/privacy/index.html: the page is built').toBe(true);
  });

  it('carries the title, description and headline written for it in the registry', () => {
    expect(PAGE.status, 'the page is live').toBe('live');
    expect(PAGE.headline, 'the headline is the policy’s own title').toBe('Privacy Policy for Local PDF Studio');
    expect(SOURCE.split('\n')[0], 'PRIVACY.md’s title line').toBe(`# ${PAGE.headline}`);
    expect(PAGE.title).toBe('Local PDF Studio Privacy Policy: Extension and Website');
    expect(PAGE.description).toBe(
      'The privacy policy of the Local PDF Studio Chrome extension, word for word, and what this website’s page counter records. The site sets no cookies.',
    );
    expect([...PAGE.title].length).toBeLessThanOrEqual(60);
    expect([...PAGE.description].length).toBeLessThanOrEqual(155);
    const h1 = doc.querySelectorAll('h1');
    expect(h1.length, 'one H1').toBe(1);
    expect(collapse(h1[0]?.textContent), 'the H1 is the registry headline').toBe(PAGE.headline);
    expect(
      h1[0]?.closest('[data-verbatim]') ?? null,
      'the H1 is written by the page, outside the copied block',
    ).toBeNull();
  });
});

describe('privacy page: the policy word for word', () => {
  it('shows every word of PRIVACY.md in order, its published address included', () => {
    const block = copy();
    expect(block, 'the policy sits in one element marked data-verbatim').not.toBeNull();
    const source = words(markdownBlocks(SOURCE).join(' '));
    const shown = words(
      [
        collapse(doc.querySelector('h1')?.textContent),
        ...(block ? leafBlocks(block).map((el) => el.textContent ?? '') : []),
      ].join(' '),
    );
    const at = firstDifference(shown, source);
    expect(
      at,
      at === -1
        ? ''
        : `the page departs from PRIVACY.md at word ${at}: page "${shown.slice(Math.max(0, at - 6), at + 8).join(' ')}", source "${source.slice(Math.max(0, at - 6), at + 8).join(' ')}"`,
    ).toBe(-1);
  });

  it('adds nothing to main but the H1, the copy, the "This website" section and the list of sections', () => {
    const root = main();
    expect(root).not.toBeNull();
    const section = ownSection();
    // "On this page" repeats the section headings in their own words (tests/on-this-page.test.ts).
    const onThisPage = (el: Element): boolean => el.closest('nav[aria-labelledby="on-this-page"]') !== null;
    const extra = root
      ? leafBlocks(root).filter(
          (el) =>
            el.tagName !== 'H1' &&
            !el.closest('[data-verbatim]') &&
            !(section && section.contains(el)) &&
            !onThisPage(el),
        )
      : [];
    expect(
      extra.map((el) => collapse(el.textContent)),
      'text in main outside the policy and its one new section',
    ).toEqual([]);
    const stray = (root ? textNodes(root) : []).filter(
      ({ text, parent }) => text.trim() !== '' && !parent.closest(BLOCK) && !parent.closest('script') && !onThisPage(parent),
    );
    expect(
      stray.map(({ text }) => collapse(text)),
      'text in main outside any heading, paragraph, list item or table cell, which the word check cannot see',
    ).toEqual([]);
  });

  it('keeps each code span of PRIVACY.md character for character, straight quotes included', () => {
    const block = copy();
    expect(block).not.toBeNull();
    const source = [...SOURCE.matchAll(/`([^`]+)`/gu)].map((match) => match[1]);
    const shown = block ? Array.from(block.querySelectorAll('code')).map((el) => el.textContent ?? '') : [];
    expect(source.length, 'PRIVACY.md has code spans').toBeGreaterThan(0);
    expect(shown, 'the code spans, in order, unchanged').toEqual(source);
  });

  it('names https://localpdfstudio.com/privacy/ where the policy says where it is published, and never the old address', () => {
    const block = copy();
    const links = block ? Array.from(block.querySelectorAll(`a[href="${NEW_ADDRESS}"]`)) : [];
    expect(links.length, 'the "Published at:" line and section 9’s sentence').toBe(2);
    for (const link of links) expect(collapse(link.textContent)).toBe(NEW_ADDRESS);
    const dates = block?.querySelector('.policy-dates');
    expect(collapse(dates?.textContent), 'the dates under the title').toMatch(
      /Published at: https:\/\/localpdfstudio\.com\/privacy\/$/u,
    );
    const changes = doc.querySelector('#changes')?.nextElementSibling;
    expect(collapse(changes?.textContent), 'section 9').toContain(`This policy is published at ${NEW_ADDRESS}.`);
    expect(RAW.includes('nikola-radovic.github.io'), 'the old address appears nowhere on the page').toBe(false);
  });

  it('shows the policy’s dates, its "Last updated" day among them', () => {
    const dates = collapse(copy()?.querySelector('.policy-dates')?.textContent);
    expect(dates).toContain('Effective date: 2026-04-19');
    expect(dates).toContain(`Last updated: ${policySource.lastUpdated}`);
  });

  it('sets the three dates as cards, the address’s card a link as a whole', () => {
    const cards = Array.from(copy()?.querySelectorAll('.policy-dates > li.card') ?? []);
    expect(
      cards.map((card) => collapse(card.textContent)),
      'one card a line, in the copy’s order',
    ).toEqual(['Effective date: 2026-04-19', `Last updated: ${policySource.lastUpdated}`, `Published at: ${NEW_ADDRESS}`]);
    expect(cards.map((card) => card.classList.contains('card-link'))).toEqual([false, false, true]);
    const links = cards[2]?.querySelectorAll('a') ?? [];
    expect(links.length, 'one link in the address’s card').toBe(1);
    expect(links[0]?.classList.contains('card-target'), 'it stretches over the card').toBe(true);
    expect(links[0]?.getAttribute('href')).toBe(NEW_ADDRESS);
    const lead = copy()?.querySelector('.policy-dates + p');
    expect(collapse(lead?.textContent), 'the policy’s opening paragraph follows the dates').toMatch(/^Local PDF Studio/u);
  });

  it('keeps every section anchor of the old page, on the heading with the same words', () => {
    for (const [id, tag, heading] of OLD_ANCHORS) {
      const found = doc.querySelectorAll(`[id="${id}"]`);
      expect(found.length, `#${id} exists once on /privacy/, so an old link lands on its section`).toBe(1);
      const element = found[0];
      expect(element?.tagName.toLowerCase(), `#${id} is the section's heading`).toBe(tag);
      expect(straight(collapse(element?.textContent)), `#${id}'s heading`).toBe(straight(heading));
      expect(element?.closest('[data-verbatim]') ?? null, `#${id} is inside the copied policy`).not.toBeNull();
    }
  });
});

describe('privacy page: markup that keeps the words', () => {
  it('sets each menu path in keyboard text, so its arrows are drawn in a font that has them', () => {
    const block = copy();
    expect(block).not.toBeNull();
    const kbd = block ? Array.from(block.querySelectorAll('kbd')).map((el) => collapse(el.textContent)) : [];
    expect(kbd, 'the five menu paths, whole').toEqual(MENU_PATHS);
    const loose = (block ? textNodes(block) : []).filter(
      ({ text, parent }) => text.includes('→') && !parent.closest('kbd'),
    );
    expect(
      loose.map(({ text }) => collapse(text)),
      'an arrow outside a menu path',
    ).toEqual([]);
  });

  it('keeps the policy’s code and the extension’s menu paths from page translation, and leaves Chrome’s own path to it', () => {
    const block = copy();
    expect(block).not.toBeNull();
    const chromeOwn: readonly string[] = TRANSLATED_CODE.map(({ text }) => text);
    const elements = block ? Array.from(block.querySelectorAll('code, kbd')) : [];
    expect(elements.length, 'the copy’s code and keyboard text').toBeGreaterThan(0);
    const wrong: string[] = [];
    for (const element of elements) {
      const text = collapse(element.textContent);
      const open = element.closest('[translate]')?.getAttribute('translate') !== 'no';
      const own = chromeOwn.includes(text);
      if (open && !own) {
        wrong.push(
          `<${element.localName}>${text} is open to page translation: a translated page would rename a code name, ` +
            'or a menu path of the extension, whose menus are in English only',
        );
      }
      if (!open && own) {
        wrong.push(
          `<${element.localName}>${text} is kept from page translation, but it is Chrome’s own menu path, ` +
            'which Chrome shows in the language Chrome is set to',
        );
      }
    }
    expect(wrong).toEqual([]);
    const chromePaths = elements.filter((element) => element.localName === 'kbd' && chromeOwn.includes(collapse(element.textContent)));
    expect(chromePaths.length, 'Chrome’s own menu path, in keyboard text').toBe(1);
  });

  it('puts the table in a scroll box a keyboard can reach, so it never widens the page', () => {
    const table = copy()?.querySelector('table');
    expect(table, 'section 2’s table').toBeTruthy();
    const region = table?.closest('[role="region"]');
    expect(region, 'a scroll region around the table').toBeTruthy();
    expect(region?.getAttribute('tabindex')).toBe('0');
    expect(collapse(region?.getAttribute('aria-label')).length, 'the region has a name').toBeGreaterThan(0);
    expect(table?.getAttribute('aria-label'), 'the table has the same name as its scroll box').toBe(
      region?.getAttribute('aria-label'),
    );
  });

  it('keeps each figure with its unit, and each short chrome:// address, on one line', () => {
    const block = copy();
    expect(block).not.toBeNull();
    const text = collapse(block?.textContent);
    const figures = [...text.matchAll(/\b\d+ (?:GB|MB|KB|hours?)\b/gu)].map((match) => match[0]);
    expect(figures, 'the copy’s figures with a unit, in document order (sections 3.2 and 3.4)').toEqual([
      '24 hours',
      '22 GB',
    ]);
    const kept = block ? Array.from(block.querySelectorAll('.nowrap')).map((el) => collapse(el.textContent)) : [];
    for (const figure of figures) expect(kept, `"${figure}" is one unbreakable unit`).toContain(figure);
    const addresses = block
      ? Array.from(block.querySelectorAll('code')).filter((el) => /^chrome:\/\//u.test(el.textContent ?? ''))
      : [];
    const short = addresses.filter((code) => [...(code.textContent ?? '')].length <= SHORT_ADDRESS);
    expect(short.length, 'the chrome://extensions addresses').toBeGreaterThan(0);
    for (const code of short)
      expect(code.classList.contains('nowrap'), `${code.textContent} stays on one line`).toBe(true);
    const long = addresses.filter((code) => !short.includes(code));
    expect(long.map((code) => code.textContent), 'the one address longer than a line holds (section 3.4)').toEqual([
      'chrome://on-device-internals',
    ]);
    for (const code of long)
      expect(code.classList.contains('nowrap'), `${code.textContent} is left to break: kept whole it would run past a 320 px line`).toBe(false);
  });
});

describe('privacy page: "This website"', () => {
  const sectionText = (): string => {
    const section = ownSection();
    return section
      ? leafBlocks(section)
          .map((el) => collapse(el.textContent))
          .join(' ')
      : '';
  };

  it('is its own section after the policy, outside the copied block', () => {
    const heading = doc.querySelector('main h2#this-website');
    expect(collapse(heading?.textContent), 'a section headed "This website"').toBe('This website');
    expect(heading?.closest('[data-verbatim]') ?? null, 'the site’s own words, held to the word rules').toBeNull();
    const block = copy();
    expect(Boolean(block && heading && block.compareDocumentPosition(heading) & 4), 'it follows the policy').toBe(true);
    expect(ownSection(), 'inside a section element of its own').not.toBeNull();
  });

  it('says what the page counter records, linking Umami’s own documentation with the day it was read', () => {
    const section = ownSection();
    expect(
      section?.querySelector('a[href^="https://docs.umami.is/docs/"]'),
      'a link to Umami’s documentation',
    ).toBeTruthy();
    expect(section?.querySelector(`time[datetime="${UMAMI_READ_ON}"]`), 'the day it was read').toBeTruthy();
    const text = sectionText();
    for (const [what, pattern] of [
      ['the page’s address', /address of the page/iu],
      ['its title', /\btitle\b/iu],
      ['the page you came from', /came from/iu],
      ['the browser', /\bbrowser\b/iu],
      ['the operating system', /operating system/iu],
      ['the kind of device', /\bdevice\b/iu],
      ['the screen size', /\bscreen\b/iu],
      ['the language', /\blanguage\b/iu],
      ['an approximate location', /\bcountry\b/iu],
      [
        'clicks on the store links and buttons, the footer’s plain link among them',
        /click on a link or button to the Chrome Web Store/u,
      ],
      ['where on the page the link or button sits', /where on the page/iu],
      ['the internet address, used and not kept with the counts', /internet address/iu],
      ['Umami’s own caveat on the anonymous code', /not a guarantee of absolute anonymity/u],
    ] as const) {
      expect(text, `names ${what}`).toMatch(pattern);
    }
    const cited = section ? Array.from(section.querySelectorAll('a')).map((el) => el.getAttribute('href') ?? '') : [];
    for (const [claim, href] of [
      ['what a page view records', 'https://docs.umami.is/docs/metric-definitions'],
      ['the anonymous code', 'https://docs.umami.is/docs/metric-definitions#visitor-identification'],
      ['what a click records', 'https://docs.umami.is/docs/track-events'],
      ['speed measurements only when turned on', 'https://docs.umami.is/docs/tracker-configuration'],
      ['no cookie', 'https://docs.umami.is/docs/faq'],
    ] as const) {
      expect(cited, `cites the Umami page for ${claim}`).toContain(href);
    }
  });

  it('says the counter sets no cookie, the fonts come from this site, and the extension is unchanged by it', () => {
    const text = sectionText();
    expect(text).toMatch(/sets no cookies?/iu);
    expect(text).toMatch(/fonts? (?:are|is) served from this (?:website|site)/iu);
    expect(text).toContain('Nothing on this website changes what the extension does');
  });

  // The built page follows `counter.websiteId` in src/config/site.ts: the off check runs while it is empty, the on check once it is set.
  it.runIf(site.counter.websiteId.trim() === '')('says, while the counter is off, that no page loads it', () => {
    const text = sectionText();
    expect(text).toMatch(/not switched on/iu);
    expect(text).toMatch(/no page[^.]* loads/iu);
  });

  it.runIf(site.counter.websiteId.trim() !== '')('drops the "not switched on" sentence in this build, where the counter is on', () => {
    const text = sectionText();
    expect(text, 'the section, built').not.toBe('');
    expect(text).not.toMatch(/not switched on/iu);
  });
});

describe('privacy page with the counter on', () => {
  afterEach(() => {
    vi.doUnmock('../src/config/site.ts');
    vi.resetModules();
  });

  it('drops the "not switched on" sentence and names the counter’s two hosts', async () => {
    vi.resetModules();
    const real = await vi.importActual<SiteModule>('../src/config/site.ts');
    vi.doMock('../src/config/site.ts', () => ({
      ...real,
      site: {
        ...real.site,
        counter: {
          ...real.site.counter,
          websiteId: '00000000-0000-4000-8000-000000000000',
        },
      },
    }));
    const modules = import.meta.glob('../src/pages/privacy/index.astro');
    const load = modules['../src/pages/privacy/index.astro'];
    expect(load, 'src/pages/privacy/index.astro exists').toBeTruthy();
    if (!load) return;
    const { default: Page } = (await load()) as {
      default: Parameters<AstroContainer['renderToString']>[0];
    };
    const container = await AstroContainer.create();
    const rendered = parseHtml(await container.renderToString(Page));
    const section = rendered.querySelector('main h2#this-website')?.closest('section');
    const text = section
      ? leafBlocks(section)
          .map((el) => collapse(el.textContent))
          .join(' ')
      : '';
    expect(text, 'the section, rendered').not.toBe('');
    expect(text).not.toMatch(/not switched on/iu);
    for (const host of real.site.counter.hosts) expect(text, `names ${host}`).toContain(host);
  });

  it('keeps the counter’s two hosts from page translation', async () => {
    vi.resetModules();
    const real = await vi.importActual<SiteModule>('../src/config/site.ts');
    vi.doMock('../src/config/site.ts', () => ({
      ...real,
      site: {
        ...real.site,
        counter: {
          ...real.site.counter,
          websiteId: '00000000-0000-4000-8000-000000000000',
        },
      },
    }));
    const modules = import.meta.glob('../src/pages/privacy/index.astro');
    const load = modules['../src/pages/privacy/index.astro'];
    expect(load, 'src/pages/privacy/index.astro exists').toBeTruthy();
    if (!load) return;
    const { default: Page } = (await load()) as {
      default: Parameters<AstroContainer['renderToString']>[0];
    };
    const container = await AstroContainer.create();
    const rendered = parseHtml(await container.renderToString(Page));
    const section = rendered.querySelector('main h2#this-website')?.closest('section');
    const codes = Array.from(section?.querySelectorAll('code') ?? []);
    expect(
      codes.map((code) => collapse(code.textContent)),
      'the counter’s two hosts, each in code',
    ).toEqual([...real.site.counter.hosts]);
    for (const code of codes) {
      expect(
        code.closest('[translate]')?.getAttribute('translate'),
        `${collapse(code.textContent)} is open to page translation, which would rewrite the host a reader looks for`,
      ).toBe('no');
    }
  });
});

describe('privacy page: focus below the bar (privacy-focus-hidden-under-sticky-bar)', () => {
  // Below 60em "On this page" is a bar that stays at the top of the screen. The page's
  // scroller keeps 6.5rem clear under the top edge (the bar is up to 6.34rem tall), so a
  // link Tab or Shift+Tab brings in from above stops below the bar, as a heading does.
  const styles = Array.from(doc.querySelectorAll('style')).map((style) => style.textContent ?? '').join('\n');
  const below60 = /@media[^{]*(?:width\s*<\s*60em|max-width:\s*59\.9+\d*em)[^{]*\{((?:[^{}]*\{[^{}]*\})*)/g;
  const narrowRules = Array.from(styles.matchAll(below60), (match) => match[1]).join('\n');

  it('keeps 6.5rem under the top edge clear of focus scrolling below 60em', () => {
    expect(narrowRules).toMatch(/(?:^|[}\s,])html[^{,]*\{[^}]*scroll-padding-top:\s*6\.5rem/);
  });

  it('lands a heading at the same 6.5rem: the padding, not a margin on top of it', () => {
    expect(narrowRules, 'no heading margin adds to the padding below 60em').not.toMatch(/scroll-margin-top/);
  });

  it('leaves every other page’s scroller alone', () => {
    const home = readFileSync(join(DIST, 'index.html'), 'utf8');
    expect(home).not.toMatch(/scroll-padding-top/);
  });
});

describe('privacy page: the list with scripts off (privacy-list-stays-open-over-chosen-section-without-scripts)', () => {
  // With scripts off nothing closes the list on a choice, so below 60em the bar does not
  // stay on top and the list opens in the page's flow: a chosen section is never under it.
  const styles = Array.from(doc.querySelectorAll('style')).map((style) => style.textContent ?? '').join('\n');
  const scriptsOff = /@media[^{]*scripting:\s*none[^{]*(?:width\s*<\s*60em|max-width:\s*59\.9+\d*em)[^{]*\{((?:[^{}]*\{[^{}]*\})*)/g;
  const rules = Array.from(styles.matchAll(scriptsOff), (match) => match[1]).join('\n');

  it('keeps the bar in the page’s flow, not at the top of the screen', () => {
    expect(rules).toMatch(/\.on-this-page(?![-\w])[^{,]*\{[^}]*position:\s*static/);
  });

  it('opens the list in the flow, not over the text', () => {
    expect(rules).toMatch(/\.on-this-page-list[^{,]*\{[^}]*position:\s*static/);
  });
});

describe('privacy page: how a visitor reaches it', () => {
  it('is linked from the footer’s About column on the home page, as "Privacy policy"', () => {
    const homeFile = join(DIST, 'index.html');
    const home = parseHtml(readFileSync(homeFile, 'utf8'));
    const column = home.querySelector('#footer-about')?.closest('section');
    const link = column
      ? Array.from(column.querySelectorAll('a')).find((a) => collapse(a.textContent) === 'Privacy policy')
      : undefined;
    expect(link?.getAttribute('href'), 'the footer link to the policy').toBe('/privacy/');
    expect(existsSync(FILE), 'and it leads to a built page').toBe(true);
  });
});
