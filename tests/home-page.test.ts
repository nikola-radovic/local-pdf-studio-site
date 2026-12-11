/**
 * The home page (plan section 6, "Home"). Global setup has built dist/; these
 * checks read the built HTML, which is also what a visitor with scripts off
 * gets. tests/home-jobs.test.ts renders the same page with a changed registry.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { pages } from '../src/config/pages.ts';
import { definition, site, taggedStoreUrl } from '../src/config/site.ts';
import { getPage, isLive, liveJobPages, livePages, previewImagePath } from '../src/lib/registry.ts';
import { parseHtml } from './lib/html.ts';
import { DIST, ROOT } from './lib/paths.ts';

const PAGE = getPage('home');
const FILE = join(DIST, 'index.html');
const built = existsSync(FILE) ? parseHtml(readFileSync(FILE, 'utf8')) : null;

/** Section 6's blocks, in order, without "See it work" (the demo video waits for clearance). */
const BLOCKS = ['top', 'jobs', 'why-it-stays', 'what-else', 'what-it-does-not-do', 'who-makes-it', 'end'];
const NETWORK_PANEL = join(ROOT, 'src/assets/captures/home/network-panel.png');

function page(): Document {
  expect(built, 'the home page must be built at / (dist/index.html)').not.toBeNull();
  return built as Document;
}

function block(doc: Document, name: string): Element {
  const element = doc.querySelector(`main [data-block="${name}"]`);
  expect(element, `the "${name}" block must be on the home page`).not.toBeNull();
  return element as Element;
}

const text = (element: Element | null | undefined): string => (element?.textContent ?? '').replace(/\s+/g, ' ').trim();

/** True when `a` comes before `b` in the document. */
function before(a: Element, b: Element): boolean {
  return Boolean(a.compareDocumentPosition(b) & 4); // Node.DOCUMENT_POSITION_FOLLOWING
}

/** Every object in the page's JSON-LD, nested ones and `@graph` members included. */
function structuredData(doc: Document): Record<string, unknown>[] {
  const found: Record<string, unknown>[] = [];
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) value.forEach(visit);
    else if (value !== null && typeof value === 'object') {
      found.push(value as Record<string, unknown>);
      Object.values(value).forEach(visit);
    }
  };
  for (const script of Array.from(doc.querySelectorAll('script[type="application/ld+json"]'))) {
    visit(JSON.parse(script.textContent ?? ''));
  }
  return found;
}

/** An 8-bit, non-interlaced RGB or RGBA PNG, decoded to a pixel reader. */
function readPng(path: string): { width: number; height: number; pixel: (x: number, y: number) => number[] } {
  const bytes = readFileSync(path);
  let offset = 8;
  let width = 0;
  let height = 0;
  let channels = 0;
  const data: Buffer[] = [];
  while (offset < bytes.length) {
    const length = bytes.readUInt32BE(offset);
    const type = bytes.toString('latin1', offset + 4, offset + 8);
    const body = bytes.subarray(offset + 8, offset + 8 + length);
    if (type === 'IHDR') {
      width = body.readUInt32BE(0);
      height = body.readUInt32BE(4);
      const [depth, colour, , , interlace] = [body[8], body[9], body[10], body[11], body[12]];
      if (depth !== 8 || interlace !== 0 || (colour !== 2 && colour !== 6)) {
        throw new Error(`${path}: expected an 8-bit RGB or RGBA PNG without interlacing`);
      }
      channels = colour === 6 ? 4 : 3;
    } else if (type === 'IDAT') data.push(body);
    offset += 12 + length;
  }
  const raw = inflateSync(Buffer.concat(data));
  const stride = width * channels;
  const pixels = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)];
    for (let x = 0; x < stride; x += 1) {
      const value = raw[y * (stride + 1) + 1 + x];
      const left = x >= channels ? pixels[y * stride + x - channels] : 0;
      const up = y > 0 ? pixels[(y - 1) * stride + x] : 0;
      const upLeft = y > 0 && x >= channels ? pixels[(y - 1) * stride + x - channels] : 0;
      let predicted = 0;
      if (filter === 1) predicted = left;
      else if (filter === 2) predicted = up;
      else if (filter === 3) predicted = Math.floor((left + up) / 2);
      else if (filter === 4) {
        const p = left + up - upLeft;
        const [pa, pb, pc] = [Math.abs(p - left), Math.abs(p - up), Math.abs(p - upLeft)];
        predicted = pa <= pb && pa <= pc ? left : pb <= pc ? up : upLeft;
      }
      pixels[y * stride + x] = (value + predicted) & 0xff;
    }
  }
  const pixel = (x: number, y: number): number[] =>
    Array.from(pixels.subarray(y * stride + x * channels, y * stride + x * channels + 3));
  return { width, height, pixel };
}

describe('the home page in the registry', () => {
  it('gives the link preview the edited letter as its after sheet', () => {
    expect(PAGE.previewSheet, 'the home link preview shows the edited rent letter').toBe(
      'src/assets/captures/home/after-sheet.png',
    );
    expect(existsSync(join(ROOT, PAGE.previewSheet ?? '-'))).toBe(true);
  });

  it('gives every live job page its row: one sentence on the result and a described after sheet', () => {
    const redact = getPage('redact');
    expect(redact.jobRow, 'the Redact page is live, so the home page needs its row').toBeDefined();
    for (const job of liveJobPages()) {
      expect(job.jobRow?.result.trim() ?? '', `${job.id}: the row's sentence on the result`).not.toBe('');
      expect(job.jobRow?.sheetAlt.trim() ?? '', `${job.id}: the description of the row's after sheet`).not.toBe('');
      expect(job.previewSheet, `${job.id}: the row shows the after sheet`).toBeDefined();
    }
  });
});

describe('the built home page', () => {
  it("carries the registry's title, description and headline", () => {
    const doc = page();
    expect(doc.title).toBe(PAGE.title);
    expect(doc.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(PAGE.description);
    const h1s = Array.from(doc.querySelectorAll('h1'));
    expect(h1s.map((h1) => text(h1)), 'one H1: the registry headline').toEqual([PAGE.headline]);
  });

  it('has the blocks of section 6 in order, without the demo video', () => {
    const doc = page();
    const found = Array.from(doc.querySelectorAll('main [data-block]')).map((el) => el.getAttribute('data-block'));
    expect(found, 'top, jobs, why it stays, what else, what it does not do, who makes it, end').toEqual(BLOCKS);
    expect(doc.querySelector('main video'), 'the demo video stays out until its email address is cleared').toBeNull();
    expect(doc.querySelector('main [data-block="see-it-work"]')).toBeNull();
  });

  it('puts the headline, the lead and the store button before the figure at the top', () => {
    const top = block(page(), 'top');
    const h1 = top.querySelector('h1');
    const lead = top.querySelector('.lead');
    const button = top.querySelector('[data-install-button="top"]');
    const figure = top.querySelector('figure');
    expect(h1 && lead && button && figure, 'the top holds a headline, a lead, the install button and a figure').toBeTruthy();
    expect(text(lead), 'the lead defines the product with the one sentence').toContain(definition);
    expect(before(h1 as Element, lead as Element) && before(lead as Element, button as Element)).toBe(true);
    expect(before(button as Element, figure as Element), 'on phones the figure follows the button').toBe(true);
    const store = button?.querySelector('a[data-umami-event="store-click"]');
    expect(store?.getAttribute('href')).toBe(taggedStoreUrl(PAGE.campaign));
    expect(store?.getAttribute('data-umami-event-position')).toBe('top');
  });

  it('shows the edited rent letter with its font bar at the top, loaded at once', () => {
    const figure = block(page(), 'top').querySelector('figure');
    const img = figure?.querySelector('img');
    const alt = img?.getAttribute('alt') ?? '';
    expect(alt, 'the figure is the letter under the bar reading "Original font: Georgia" and "Verified"').toContain(
      'Original font: Georgia',
    );
    expect(alt).toContain('Verified');
    expect(img?.getAttribute('loading'), 'the figure is in the first screen').toBe('eager');
    expect(text(figure?.querySelector('figcaption')), 'the caption says what changed').toContain('$1,450');
  });

  it('lists the live job pages as rows, in registry order, under the address the header jumps to', () => {
    const doc = page();
    const jobs = block(doc, 'jobs');
    expect(jobs.getAttribute('id'), 'the header\'s "Jobs" link leads to /#jobs').toBe('jobs');
    expect(text(jobs.querySelector('h2'))).toBe('Pick your job');
    const rows = Array.from(jobs.querySelectorAll('li[data-part="job-row"]'));
    const live = liveJobPages();
    expect(rows.map((row) => row.querySelector('a')?.getAttribute('href')), 'one row per live job page').toEqual(
      live.map((job) => job.path),
    );
    rows.forEach((row, index) => {
      const job = live[index];
      expect(text(row.querySelector(`a[href="${job.path}"]`)), `${job.id}: the row links its label`).toBe(job.label);
      expect(text(row), `${job.id}: the row says what the job gives`).toContain(job.jobRow?.result ?? '(no row sentence)');
      const img = row.querySelector('img');
      expect(img?.getAttribute('alt'), `${job.id}: the row shows its after sheet, described`).toBe(job.jobRow?.sheetAlt);
      expect(img?.getAttribute('loading'), 'row pictures load late').toBe('lazy');
    });
    for (const planned of pages.filter((entry) => entry.status !== 'live')) {
      expect(jobs.querySelector(`a[href="${planned.path}"]`), `${planned.id} is planned: no row`).toBeNull();
    }
  });

  it('says what the extension sends in its privacy policy\'s terms, and gives three checks', () => {
    const why = block(page(), 'why-it-stays');
    expect(text(why.querySelector('h2'))).toBe('Why it stays on your computer');
    expect(text(why), 'PRIVACY.md: "By default the Extension makes no outbound network requests"').toMatch(
      /By default[^.]*no outbound network requests/,
    );
    const checks = Array.from(why.querySelectorAll('ol > li[data-part="step"]'));
    expect(checks, 'three checks anyone can run').toHaveLength(3);
    expect(text(checks[0]), 'first check: it works with Wi-Fi off').toMatch(/Wi-Fi/);
    expect(text(checks[1]), 'second check: there is no account').toMatch(/account/);
    expect(text(checks[2]), "third check: the browser's Network panel during a save").toMatch(/Network/);
    if (!existsSync(NETWORK_PANEL)) {
      expect(checks[2].querySelector('img'), 'network-panel.png is not taken yet: the check is in words').toBeNull();
    }
  });

  it("keeps each code address in a check on one line inside the step's 210 px column at 320 px with the 20 px root", () => {
    // Measured in Chrome with a 20 px root (agent-browser 0.34.0, the dev server, 11 December 2026):
    // at 320 px a step's text column (.step-text) is 210 px wide, and chrome-extension://, 19
    // characters of the mono stack in a step's body text, is 228.44 px on one line. The stack draws
    // every character at one width, so a token's width is its length times 228.44 / 19.
    const COLUMN = 210;
    const perCharacter = 228.44 / 19;
    const codes = Array.from(page().querySelectorAll('main li[data-part="step"] code'));
    expect(codes.length, 'check 3 names the address its save loaded a file from').toBeGreaterThan(0);
    for (const code of codes) {
      const token = text(code);
      expect(code.closest('.nowrap'), `"${token}" is kept on one line: a code address never breaks`).not.toBeNull();
      const width = Math.round(token.length * perCharacter * 10) / 10;
      expect(
        width,
        `"${token}" in a step is ${width} px at the 20 px root, wider than the step's ${COLUMN} px column at 320 px, so it runs past the column`,
      ).toBeLessThanOrEqual(COLUMN);
    }
    const checks = Array.from(block(page(), 'why-it-stays').querySelectorAll('ol > li[data-part="step"]'));
    expect(text(checks[2]), 'check 3 still names the start of the extension’s own addresses, no word glued to it').toMatch(
      /from an address that starts with chrome-extension\. Nothing from that tab went to any other address\./u,
    );
  });

  it('lists ten other things it does in two columns, linking only to live pages', () => {
    const doc = page();
    const other = block(doc, 'what-else');
    expect(text(other.querySelector('h2'))).toBe('What else it does');
    const list = other.querySelector('ul[data-columns="2"]');
    expect(list, 'a plain two-column list').not.toBeNull();
    expect(list?.querySelectorAll(':scope > li')).toHaveLength(10);
    const livePaths = livePages().map((entry) => entry.path);
    for (const link of Array.from(other.querySelectorAll('a[href]'))) {
      expect(livePaths, `${link.getAttribute('href')} is linked, so its page must be live`).toContain(
        link.getAttribute('href'),
      );
    }
  });

  it('says what it does not do: Word, phones, English', () => {
    const not = block(page(), 'what-it-does-not-do');
    expect(text(not.querySelector('h2'))).toBe('What it does not do');
    const said = text(not);
    expect(said).toMatch(/Word/);
    expect(said).toMatch(/phone/);
    expect(said).toMatch(/English/);
  });

  it('names who makes it, and links to About only while About is live', () => {
    const who = block(page(), 'who-makes-it');
    expect(text(who.querySelector('h2'))).toBe('Who makes it');
    expect(text(who)).toContain(site.maker.name);
    expect(Boolean(who.querySelector('a[href="/about/"]')), 'a link to About exactly when it is live').toBe(isLive('about'));
  });

  it('ends with the install band and its store button', () => {
    const end = block(page(), 'end');
    const store = end.querySelector('[data-install-button="end"] a[data-umami-event="store-click"]');
    expect(text(store)).toBe('Add to Chrome, free');
    expect(store?.getAttribute('href')).toBe(taggedStoreUrl(PAGE.campaign));
    expect(store?.getAttribute('data-umami-event-position')).toBe('end');
  });

  it('describes the software in structured data: name, free, Chrome, no rating', () => {
    const entries = structuredData(page());
    const software = entries.find((entry) => entry['@type'] === 'SoftwareApplication');
    expect(software?.name).toBe(site.name);
    expect(String(software?.operatingSystem)).toContain('Chrome');
    expect((software?.offers as Record<string, unknown> | undefined)?.price).toBe('0');
    for (const entry of entries) {
      expect(Object.keys(entry), 'no rating or review markup').not.toContain('aggregateRating');
      expect(Object.keys(entry), 'no rating or review markup').not.toContain('review');
      expect(['AggregateRating', 'Rating', 'Review']).not.toContain(entry['@type']);
    }
  });
});

describe('the home link preview', () => {
  it('is 1200 x 630 and shows the white after sheet in its right column', () => {
    const file = join(ROOT, 'public', previewImagePath('home'));
    expect(existsSync(file), `npm run previews -- home makes ${file}`).toBe(true);
    const png = readPng(file);
    expect({ width: png.width, height: png.height }).toEqual({ width: 1200, height: 630 });
    // The card puts a 400 px sheet in the right column (x 728 to 1128); its left margin is blank white paper.
    const strip = [150, 200, 250, 300, 350, 400, 450, 500].map((y) => png.pixel(745, y));
    for (const [r, g, b] of strip) {
      expect(Math.min(r, g, b), 'white sheet (255), not the page background (#fbfaf7) or the headline').toBeGreaterThanOrEqual(254);
    }
  });
});
