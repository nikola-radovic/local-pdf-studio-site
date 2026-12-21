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
/**
 * The top's picture: the extension's whole window, part way through Edit text on the
 * lease letter (src/assets/captures/MANIFEST.md, home), captured at 1280 x 800 CSS px
 * and scale 2. The owner chose it on 19 December 2026 (DECISIONS.md): the real window
 * with the five places where the site's jobs start ringed and named.
 */
const WINDOW = join(ROOT, 'src/assets/captures/home/window-edit-text.png');
const VIEW = { width: 1280, height: 800, scale: 2 };
/**
 * The five places, in order, with the box of the control each ring circles, as the
 * extension laid it out in the capture (CSS px: left, top, width, height), and the
 * control names the label bolds.
 */
const PLACES = [
  { label: 'Home screen: Fill from a spreadsheet', controls: ['Fill from a spreadsheet'], box: [12, 11.5, 32, 32] },
  { label: 'Redact', controls: ['Redact'], box: [554.6, 11.5, 32, 32] },
  { label: 'Edit text', controls: ['Edit text'], box: [758.6, 11.5, 32, 32] },
  {
    label: 'Document tools: Recognize text, Check before sharing',
    controls: ['Document tools', 'Recognize text', 'Check before sharing'],
    box: [1160, 11.5, 32, 32],
  },
  { label: 'Save menu: Fit under', controls: ['Fit under'], box: [1216, 728, 40, 48] },
] as const;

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

  it('shows the real extension window at the top, part way through Edit text, as one picture', () => {
    const figure = block(page(), 'top').querySelector('figure');
    expect(figure, 'the top holds the window figure').not.toBeNull();
    expect(figure?.querySelector('[role="img"], [class^="drawn-"]'), 'the drawn letter is gone: the picture is the real window').toBeNull();
    expect(readFileSync(join(ROOT, 'src/pages/index.astro'), 'utf8'), 'the home page no longer uses the drawing').not.toMatch(
      /EditedLetter/,
    );
    const images = Array.from(figure?.querySelectorAll('img') ?? []);
    expect(images, 'one picture: the window').toHaveLength(1);
    const img = images[0];
    expect(img?.getAttribute('src') ?? '', 'the picture is the window capture').toMatch(/window-edit-text/);
    const width = Number(img?.getAttribute('width'));
    const height = Number(img?.getAttribute('height'));
    expect(width > 0 && height > 0, 'a fixed width and height').toBe(true);
    expect(Math.abs(height / width - VIEW.height / VIEW.width), 'drawn in the window’s own shape, 1280:800').toBeLessThan(0.002);
    expect(img?.getAttribute('loading'), 'the first screen’s picture loads at once').toBe('eager');
    expect(img?.getAttribute('fetchpriority'), 'and first').toBe('high');
    const alt = img?.getAttribute('alt') ?? '';
    for (const words of ['Local PDF Studio', 'Harbor Lane Property Co.', '$1,535', 'Edit text', 'Original font: Georgia', 'Verified']) {
      expect(alt, `the description names ${words}`).toContain(words);
    }
    expect(alt, 'the old rent is not the picture’s').not.toMatch(/\$1,4[59][05]/);
  });

  it('keeps the window capture in the repository at 2560 x 1600, with each place’s control where its ring is', () => {
    expect(existsSync(WINDOW), 'src/assets/captures/home/window-edit-text.png').toBe(true);
    const png = readPng(WINDOW);
    expect({ width: png.width, height: png.height }).toEqual({ width: VIEW.width * VIEW.scale, height: VIEW.height * VIEW.scale });
    const inBox = (box: readonly number[], test: (rgb: number[]) => boolean): number => {
      const [left, top, boxWidth, boxHeight] = box.map((value) => Math.round(value * VIEW.scale));
      let count = 0;
      for (let y = top; y < top + boxHeight; y += 1) for (let x = left; x < left + boxWidth; x += 1) if (test(png.pixel(x, y))) count += 1;
      return count;
    };
    const ink = (rgb: number[]): boolean => Math.max(...rgb.map((value) => 255 - value)) > 60;
    const coral = ([r, g, b]: number[]): boolean => r > 200 && g < 120 && b < 140;
    for (const place of PLACES.slice(0, 4)) {
      // Measured 21 December 2026: 150 to 410 such pixels in each toolbar box, none in the bar's gap beside Close File.
      expect(inBox(place.box, ink), `${place.label}: its toolbar button's drawing is inside the ringed box`).toBeGreaterThanOrEqual(100);
    }
    const save = PLACES[4];
    const area = (save.box[2] * VIEW.scale) * (save.box[3] * VIEW.scale);
    expect(inBox(save.box, coral) / area, 'Save menu: the ringed box is the coral arrow beside Save PDF').toBeGreaterThan(0.5);
  });

  it('rings the five places on the picture, numbered, in one coral mark hidden from screen readers', () => {
    const figure = block(page(), 'top').querySelector('figure');
    const marks = Array.from(figure?.querySelectorAll('[data-part="mark"]') ?? []);
    expect(marks, 'one mark: the rings').toHaveLength(1);
    expect(marks[0]?.getAttribute('aria-hidden'), 'the list says the places; the rings are a drawing').toBe('true');
    const rings = Array.from(marks[0]?.querySelectorAll('.ring') ?? []);
    expect(rings.map((ring) => text(ring)), 'five rings, numbered as the list').toEqual(['1', '2', '3', '4', '5']);
    rings.forEach((ring, index) => {
      const style = ring.getAttribute('style') ?? '';
      const read = (name: string): number => Number(new RegExp(`--${name}:\\s*([0-9.]+)`).exec(style)?.[1] ?? NaN);
      const [left, top, boxWidth, boxHeight] = PLACES[index].box;
      expect(Math.abs(read('x') - (left + boxWidth / 2) / VIEW.width), `ring ${index + 1} is centred across its control`).toBeLessThan(0.002);
      expect(Math.abs(read('y') - (top + boxHeight / 2) / VIEW.height), `ring ${index + 1} is centred down its control`).toBeLessThan(0.002);
    });
  });

  it('names the five places once, in order, each control name in bold and kept from translation', () => {
    const figure = block(page(), 'top').querySelector('figure');
    const lists = Array.from(figure?.querySelectorAll('ol') ?? []);
    expect(lists, 'one list of the places').toHaveLength(1);
    const items = Array.from(lists[0]?.querySelectorAll(':scope > li') ?? []);
    expect(items.map((item) => text(item)), 'the five places, as the extension names them').toEqual(PLACES.map((place) => place.label));
    items.forEach((item, index) => {
      const bold = Array.from(item.querySelectorAll('strong[translate="no"]')).map((strong) => text(strong));
      expect(bold, `${PLACES[index].label}: its control names`).toEqual([...PLACES[index].controls]);
    });
    expect(text(page().querySelector('main')).split('Document tools: Recognize text, Check before sharing').length, 'named once in the page').toBe(2);
  });

  it('captions the window: part way through an edit, what the bar says, and where the jobs start', () => {
    const caption = text(block(page(), 'top').querySelector('figure figcaption'));
    expect(caption).toMatch(/part way through an edit/);
    expect(caption, 'the rent the picture shows').toContain('$1,535');
    expect(caption).toContain('Original font: Georgia');
    expect(caption).toContain('Verified');
    expect(caption, 'every live job page starts at one of them').toContain('Each job on this site starts at one of the five places ringed.');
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
      expect(row.querySelector('img'), `${job.id}: a job card shows no sheet picture`).toBeNull();
      const icons = Array.from(row.querySelectorAll('svg[data-icon]')).map((svg) => svg.getAttribute('data-icon'));
      expect(icons, `${job.id}: the card shows its job's icon, then the arrow`).toEqual([job.jobRow?.icon, 'arrow-right']);
    });
    const jobIcons = live.map((job) => job.jobRow?.icon);
    expect(new Set(jobIcons).size, 'each job has its own icon').toBe(jobIcons.length);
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

  it('gives each check a short text in soft ink, its key phrase in ink, and one link over the card; check 3 says what the saves sent', () => {
    // The owner, 15 December 2026: cards with an icon, a title and a short text, the
    // phrase that matters emphasised, each card linked to the page its words rest on.
    // A code address in a check, if one comes back, stays on one line and inside the card's
    // text: at 320 px with the 20 px root that text is 218 px wide, and the mono stack draws
    // 20 characters there at 226.27 px (measured in Chrome, agent-browser 0.34.0, the built page,
    // 16 December 2026), so a token's width is its length times 226.27 / 20. The width check
    // 2405f53 dropped is restored here (the second audit, row 11).
    const COLUMN = 218;
    const perCharacter = 226.27 / 20;
    const checks = Array.from(block(page(), 'why-it-stays').querySelectorAll('ol > li[data-part="step"]'));
    expect(checks).toHaveLength(3);
    for (const [index, check] of checks.entries()) {
      const links = Array.from(check.querySelectorAll('a'));
      expect(links, `check ${index + 1} has one link`).toHaveLength(1);
      expect(links[0].classList.contains('card-target'), `check ${index + 1}: the link covers the card`).toBe(true);
      expect(text(links[0]), `check ${index + 1}: the link names where it goes`).not.toBe('');
      expect(check.querySelector('.icon-tile svg[data-icon]'), `check ${index + 1} has its icon`).not.toBeNull();
      expect(text(check.querySelector('strong.key')), `check ${index + 1} emphasises one phrase`).not.toBe('');
      for (const code of Array.from(check.querySelectorAll('code'))) {
        expect(code.closest('.nowrap'), `"${text(code)}" is kept on one line`).not.toBeNull();
        const width = Math.round(text(code).length * perCharacter * 10) / 10;
        expect(
          width,
          `"${text(code)}" in check ${index + 1} is ${width} px at the 20 px root, wider than the card's ${COLUMN} px text at 320 px`,
        ).toBeLessThanOrEqual(COLUMN);
      }
    }
    expect(block(page(), 'why-it-stays').querySelector('.why-sources'), 'no source line under the cards').toBeNull();
    expect(text(checks[2]), 'check 3: what the two saves sent, in that tab').toMatch(
      /In that tab, the edited letter at the top and a redacted letter saved with no request except to the extension’s own files\./u,
    );
  });

  it('says check 3 sees the PDF tab’s requests only (network-check-shows-the-tab-only)', () => {
    const checks = Array.from(block(page(), 'why-it-stays').querySelectorAll('ol > li[data-part="step"]'));
    expect(text(checks[2])).toMatch(
      /The panel lists that tab’s requests only, not the extension’s background ones, such as fetching a PDF link you chose to open in it\./u,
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

  it('gives Who makes it a Learn more button to About, the badge’s listing link, and the address as text', () => {
    // The owner, 15 December 2026: no links in the text, a button under it. The one link in the
    // text is the store's badge quote's, to its source, the listing, while `site.store.badge` is
    // set (tests/store-badge.test.ts).
    const who = block(page(), 'who-makes-it');
    const links = Array.from(who.querySelectorAll('a'));
    expect(links.map((a) => a.getAttribute('href')), 'the badge’s listing link while it is set, then the button to About').toEqual([
      ...(site.store.badge ? [taggedStoreUrl(PAGE.campaign)] : []),
      ...(isLive('about') ? ['/about/'] : []),
    ]);
    if (site.store.badge) {
      expect(links[0]?.classList.contains('button'), 'the badge’s link is text, not a button').toBe(false);
      expect(links[0]?.getAttribute('data-umami-event-position'), 'counted at the badge').toBe('badge');
    }
    if (isLive('about')) {
      const button = links.at(-1);
      expect(button?.classList.contains('button'), 'it is a button').toBe(true);
      expect(text(button), 'its name says where it goes').toBe('Learn more about who makes it');
    }
    expect(text(who), 'the address is still given, as text').toContain(site.maker.email);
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

describe("the header's store button (header-button-scoped-rule-never-applies)", () => {
  /** Every rule in the page's own styles and its linked style sheets, with its selector and declarations. */
  function cssRules(doc: Document): { selector: string; body: string }[] {
    const sheets = Array.from(doc.querySelectorAll('style')).map((style) => style.textContent ?? '');
    for (const link of Array.from(doc.querySelectorAll('link[rel="stylesheet"]'))) {
      const href = link.getAttribute('href') ?? '';
      if (href.startsWith('/')) sheets.push(readFileSync(join(DIST, href), 'utf8'));
    }
    return sheets.flatMap((css) =>
      Array.from(css.matchAll(/([^{}@]+)\{([^{}]*)\}/g)).map((match) => ({ selector: (match[1] ?? '').trim(), body: match[2] ?? '' })),
    );
  }

  it('is reached by the header rule that keeps it whole: no shrinking, one line', () => {
    const doc = page();
    const button = doc.querySelector('header a[data-umami-event-position="header"]');
    expect(button, 'the header store button').not.toBeNull();
    const reaching = cssRules(doc).filter(
      ({ selector }) =>
        selector.includes('header-button') &&
        selector.split(',').some((part) => {
          try {
            return button?.matches(part.trim()) ?? false;
          } catch {
            return false;
          }
        }),
    );
    const bodies = reaching.map(({ body }) => body).join(';');
    expect(bodies, 'a rule that matches the built button keeps its label on one line').toMatch(/white-space:\s*nowrap/);
    expect(bodies, 'and keeps it from shrinking in the header row').toMatch(/flex:\s*none/);
  });
});
