/**
 * Claims about other products and bodies (CLAUDE.md, "Rules for the words":
 * "Anything said about another product is read on its own page that day and
 * dated, or left out"). The pre-launch audit found seven sentences about
 * Chrome, Edge, Brave, the Chrome Web Store, IRCC's portal, Umami's script and
 * the fax standard with no link and no date. Each check holds one of them:
 * while it is on its page, the element that says it also links the outside
 * page that says so and gives the day that page was read; a claim no outside
 * page read supports is gone.
 *
 * Global setup has built dist/; the privacy page's counter-on text, which the
 * build does not show, is rendered with the counter switched on.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { site } from '../src/config/site.ts';
import { parseHtml } from './lib/html.ts';
import { DIST } from './lib/paths.ts';

type SiteModule = typeof import('../src/config/site.ts');

function page(path: string): Document {
  const file = join(DIST, path, 'index.html');
  return parseHtml(existsSync(file) ? readFileSync(file, 'utf8') : '<!DOCTYPE html><html><body></body></html>');
}

function htmlFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return htmlFiles(full);
    return name.endsWith('.html') ? [full] : [];
  });
}

const text = (el: Element | null | undefined): string => (el?.textContent ?? '').replace(/\s+/gu, ' ').trim();

/** The element links a page whose address starts with `prefix`, and gives a day as `<time datetime="YYYY-MM-DD">`. */
function sourced(el: Element, prefix: string): boolean {
  const linked = Array.from(el.querySelectorAll('a[href]')).some((a) => (a.getAttribute('href') ?? '').startsWith(prefix));
  const dated = Array.from(el.querySelectorAll('time[datetime]')).some((t) =>
    /^\d{4}-\d{2}-\d{2}$/u.test(t.getAttribute('datetime') ?? ''),
  );
  return linked && dated;
}

const CHROME_TRANSLATOR = 'https://developer.chrome.com/docs/ai/translator-api';
const CHROME_MODEL = 'https://developer.chrome.com/docs/ai/prompt-api';
const CHROME_DEVTOOLS_OPEN = 'https://developer.chrome.com/docs/devtools/open';
const CHROME_NETWORK = 'https://developer.chrome.com/docs/devtools/network';

describe('the install note shown to Firefox and Safari', () => {
  it('names no browser the extension was never run in, on any page', () => {
    const notes = htmlFiles(DIST).flatMap((file) =>
      Array.from(parseHtml(readFileSync(file, 'utf8')).querySelectorAll('[data-note="other-browser"]')).map((note) => ({
        page: file.slice(DIST.length),
        note,
      })),
    );
    expect(notes.length, 'the note is on the pages with a store button').toBeGreaterThan(0);
    const otherBrowser = /\b(?:Edge|Brave|Opera|Vivaldi|Arc|Firefox|Safari)\b/u;
    const unsourced = notes
      .filter(({ note }) => otherBrowser.test(text(note)) && !sourced(note, 'https://'))
      .map(({ page: path, note }) => `${path}: ${text(note)}`);
    expect(
      unsourced,
      'no run used Edge or Brave and the extension never names Edge: a note naming another browser needs its maker’s page and the day it was read',
    ).toEqual([]);
  });
});

describe('the home page', () => {
  it('gives no Chrome version in What else it does without Chrome’s own guide and the day it was read', () => {
    const items = Array.from(page('').querySelectorAll('[data-block="what-else"] li'));
    expect(items.length, 'the What else it does list').toBeGreaterThan(0);
    const versioned = items.filter((li) => /Chrome\s+\d+/u.test(text(li)));
    const unsourced = versioned.filter((li) => !sourced(li, CHROME_TRANSLATOR)).map(text);
    expect(unsourced, 'a Chrome version is Chrome’s fact: its Translator guide, linked and dated, in the same item').toEqual([]);
  });

  it('says what Chrome downloads in check 1 with Chrome’s two guides, and nothing they do not say', () => {
    const downloads = Array.from(page('').querySelectorAll('[data-block="why-it-stays"] p')).find((p) =>
      /language pack/iu.test(text(p)),
    );
    expect(downloads, 'check 1 names the language pack').toBeDefined();
    if (!downloads) return;
    expect(sourced(downloads, CHROME_TRANSLATOR), 'the language pack: Chrome’s Translator guide, linked and dated').toBe(true);
    expect(sourced(downloads, CHROME_MODEL), 'the model’s download: Chrome’s Prompt API guide, linked and dated').toBe(true);
    expect(
      text(downloads),
      'Chrome’s Translator guide does not say translation works offline once a pack is in, so the page does not say it',
    ).not.toMatch(/offline/iu);
    expect(
      text(downloads),
      'Chrome removes a built-in model unused for 45 days (its get-started guide), so the download is not once',
    ).not.toMatch(/\bonce\b/iu);
  });

  it('gives check 3’s right-click and Inspect step with Chrome’s guide that says it, in the tab where the PDF is open', () => {
    const checks = Array.from(page('').querySelectorAll('[data-block="why-it-stays"] ol > li[data-part="step"]'));
    const inspect = Array.from(checks[2]?.querySelectorAll('p') ?? []).find((p) => /Inspect/u.test(text(p)));
    expect(inspect, 'check 3 gives the right-click and Inspect step').toBeDefined();
    if (!inspect) return;
    expect(
      sourced(inspect, CHROME_DEVTOOLS_OPEN),
      'right-click and Inspect is in Chrome’s "Open Chrome DevTools" guide; its Network guide opens DevTools with Control+Shift+J and has no such step, so the step needs the first guide, linked and dated',
    ).toBe(true);
    expect(
      sourced(inspect, CHROME_NETWORK),
      '"lists requests only while it is open" is Chrome’s Network guide ("DevTools only logs network activity while it\'s open"), linked and dated',
    ).toBe(true);
    expect(
      text(inspect),
      'this website is also called Local PDF Studio, so "the Local PDF Studio page" can be read as the page the visitor is on',
    ).not.toMatch(/Local PDF Studio page/u);
    expect(text(inspect), 'the step says where to right-click: in the tab where the PDF is open, as About’s step 2 does').toMatch(
      /tab where the PDF is open/u,
    );
    const glued = Array.from(inspect.querySelectorAll('strong, a, time')).flatMap((el) => {
      const before = el.previousSibling?.textContent ?? '';
      const after = el.nextSibling?.textContent ?? '';
      return /[\p{L}\p{N}]$/u.test(before) || /^[\p{L}\p{N}]/u.test(after)
        ? [`${before.slice(-12)}[${text(el)}]${after.slice(0, 12)}`]
        : [];
    });
    expect(
      glued,
      'each bold name, link and date is parted from the word beside it: the build drops a source line break between a word and the element after it ("then the" + <strong>Network</strong> reads "then theNetwork")',
    ).toEqual([]);
  });
});

describe('About: could this change?', () => {
  it('says no more about the store than the README does', () => {
    const section = page('about').querySelector('section[data-block="could-this-change"]');
    expect(section, 'the section').not.toBeNull();
    expect(
      text(section),
      'README line 132 says "static until updated via the Web Store", never "only", and no Chrome page read says it',
    ).not.toMatch(/only through the Chrome Web Store/u);
  });
});

describe('Compress a PDF for a Canada visa upload: step 5', () => {
  it('says nothing about IRCC’s portal without IRCC’s page and its date', () => {
    const portal = Array.from(page('compress-pdf-for-canada-visa').querySelectorAll('[data-block="steps"] p')).find(
      (p) => /IRCC.s portal/u.test(text(p)),
    );
    expect(portal, 'step 5 says the route was not tried on IRCC’s portal').toBeDefined();
    if (!portal) return;
    expect(
      !/needs an account/u.test(text(portal)) || sourced(portal, 'https://ircc.canada.ca/'),
      `"which needs an account" is IRCC’s fact, said with no IRCC link or date: "${text(portal)}"`,
    ).toBe(true);
  });
});

describe('Privacy: where the counter sends its counts', () => {
  afterEach(() => {
    vi.doUnmock('../src/config/site.ts');
    vi.resetModules();
  });

  /** The on text names the hosts, so it links the script that sends to them. */
  const SCRIPT = 'https://cloud.umami.is/script.js';
  /**
   * The off text may name no counter host (site.test.ts), and says only that the
   * counts go back to Umami's servers: Tracker configuration says "By default,
   * Umami will send data to wherever the script is located".
   */
  const TRACKER_CONFIGURATION = 'https://docs.umami.is/docs/tracker-configuration';

  it('while the counter is off, links Umami’s Tracker configuration and the day it was read', () => {
    expect(site.counter.websiteId.trim(), 'the counter is off in this build').toBe('');
    const sends = Array.from(page('privacy').querySelectorAll('section[data-block="this-website"] p')).find((p) =>
      /sends each count/u.test(text(p)),
    );
    expect(sends, 'the section says where the script sends each count').toBeDefined();
    if (!sends) return;
    expect(
      sourced(sends, TRACKER_CONFIGURATION),
      `what Umami’s script does is Umami’s fact, said with no link or date: "${text(sends)}"`,
    ).toBe(true);
  });

  it('once the counter is on, links Umami’s script and the day it was read', async () => {
    vi.resetModules();
    const real = await vi.importActual<SiteModule>('../src/config/site.ts');
    vi.doMock('../src/config/site.ts', () => ({
      ...real,
      site: { ...real.site, counter: { ...real.site.counter, websiteId: '00000000-0000-4000-8000-000000000000' } },
    }));
    const modules = import.meta.glob('../src/pages/privacy/index.astro');
    const load = modules['../src/pages/privacy/index.astro'];
    expect(load, 'src/pages/privacy/index.astro exists').toBeTruthy();
    if (!load) return;
    const { default: Page } = (await load()) as { default: Parameters<AstroContainer['renderToString']>[0] };
    const container = await AstroContainer.create();
    const rendered = parseHtml(await container.renderToString(Page));
    const sends = Array.from(rendered.querySelectorAll('section[data-block="this-website"] p')).find((p) =>
      /sends each count/u.test(text(p)),
    );
    expect(sends, 'the section says where the script sends each count').toBeDefined();
    if (!sends) return;
    expect(sourced(sends, SCRIPT), `what Umami’s script does is Umami’s fact, said with no link or date: "${text(sends)}"`).toBe(
      true,
    );
  });
});

describe('Clean up a scanned PDF: limits', () => {
  it('gives no fax standard’s figure without its source and date', () => {
    const items = Array.from(page('clean-up-scanned-pdf').querySelectorAll('[data-block="limits"] li'));
    expect(items.length, 'the limits list').toBeGreaterThan(0);
    const fax = items.filter((li) => /98\s+dots/u.test(text(li)) && !sourced(li, 'https://')).map(text);
    expect(fax, 'a standard fax’s 98 dots per inch is the fax standard’s fact: no source was read').toEqual([]);
  });
});
