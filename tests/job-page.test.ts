/**
 * The job page template, proved by its first page: "Redact a PDF". Global
 * setup has built dist/; these checks read the built HTML, which is also what
 * a visitor with scripts off gets.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { inflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { definition, site, taggedStoreUrl } from '../src/config/site.ts';
import { formatDay } from '../src/lib/dates.ts';
import { installState } from '../src/lib/install-state.ts';
import { absoluteUrl, getPage, previewImagePath, relatedLivePages } from '../src/lib/registry.ts';
import { CONTROL_NAMES } from '../src/lib/words.ts';
import { USER_AGENTS } from './fixtures/user-agents.ts';
import { parseHtml } from './lib/html.ts';
import { DIST, ROOT } from './lib/paths.ts';

const PAGE = getPage('redact');
const FILE = join(DIST, PAGE.path, 'index.html');
const built = existsSync(FILE) ? parseHtml(readFileSync(FILE, 'utf8')) : null;

/** Section 5's blocks, in order. Related shows only while a related job is live. */
const BLOCKS = ['top', 'in-short', 'steps', 'what-you-get', 'limits', 'why-not', 'questions', 'related', 'end'];
const POSITIONS = ['top', 'steps', 'end'] as const;
/** Adobe's plan comparison, read on this day through WebFetch (automated browsers are refused there). */
const ADOBE_PAGE = 'https://www.adobe.com/acrobat/pricing/compare-versions.html';
const ADOBE_READ_ON = '2026-12-09';

function page(): Document {
  expect(built, `the Redact page must be built at ${PAGE.path} (dist${PAGE.path}index.html)`).not.toBeNull();
  return built as Document;
}

function block(doc: Document, name: string): Element {
  const element = doc.querySelector(`main [data-block="${name}"]`);
  expect(element, `the "${name}" block must be on the page`).not.toBeNull();
  return element as Element;
}

const text = (element: Element | null | undefined): string => (element?.textContent ?? '').replace(/\s+/g, ' ').trim();
const sentences = (value: string): number => (value.trim().match(/[.!?](?=["”’)]?(?:\s|$))/g) ?? []).length;
const words = (value: string): number => value.split(/\s+/).filter((word) => word !== '').length;

function pngSize(path: string): { width: number; height: number } | null {
  const bytes = readFileSync(path);
  if (bytes.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') return null;
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

interface Raster {
  width: number;
  height: number;
  pixel: (x: number, y: number) => number[];
}

/** An 8-bit, non-interlaced PNG (grey, RGB, grey and alpha, or RGBA) as pixels, read with zlib alone. */
function readPng(path: string): Raster {
  const bytes = readFileSync(path);
  expect(bytes.subarray(0, 8).toString('hex'), `${path} is a PNG`).toBe('89504e470d0a1a0a');
  let offset = 8;
  let width = 0;
  let height = 0;
  let depth = 0;
  let colour = 0;
  let interlace = 0;
  const data: Buffer[] = [];
  while (offset < bytes.length) {
    const length = bytes.readUInt32BE(offset);
    const type = bytes.toString('ascii', offset + 4, offset + 8);
    const chunk = bytes.subarray(offset + 8, offset + 8 + length);
    if (type === 'IHDR') {
      width = chunk.readUInt32BE(0);
      height = chunk.readUInt32BE(4);
      depth = chunk[8] ?? 0;
      colour = chunk[9] ?? 0;
      interlace = chunk[12] ?? 0;
    } else if (type === 'IDAT') data.push(chunk);
    else if (type === 'IEND') break;
    offset += 12 + length;
  }
  const channels = ({ 0: 1, 2: 3, 4: 2, 6: 4 } as Record<number, number>)[colour];
  expect(depth === 8 && interlace === 0 && channels !== undefined, `${path}: an 8-bit, non-interlaced, non-palette PNG`).toBe(
    true,
  );
  const step = channels ?? 1;
  const raw = inflateSync(Buffer.concat(data));
  const stride = width * step;
  const out = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)] ?? 0;
    for (let i = 0; i < stride; i += 1) {
      const a = i >= step ? (out[y * stride + i - step] ?? 0) : 0;
      const b = y > 0 ? (out[(y - 1) * stride + i] ?? 0) : 0;
      const c = y > 0 && i >= step ? (out[(y - 1) * stride + i - step] ?? 0) : 0;
      let value = raw[y * (stride + 1) + 1 + i] ?? 0;
      if (filter === 1) value += a;
      else if (filter === 2) value += b;
      else if (filter === 3) value += (a + b) >> 1;
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        value += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      out[y * stride + i] = value & 0xff;
    }
  }
  const pixel = (x: number, y: number): number[] => {
    const start = y * stride + x * step;
    const values = Array.from(out.subarray(start, start + step));
    if (step === 1 || step === 2) return [values[0] ?? 0, values[0] ?? 0, values[0] ?? 0, step === 2 ? (values[1] ?? 0) : 255];
    return [values[0] ?? 0, values[1] ?? 0, values[2] ?? 0, step === 4 ? (values[3] ?? 0) : 255];
  };
  return { width, height, pixel };
}

const colourOf = (value: number[]): string => `#${value.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
const isWhite = (value: number[]): boolean => colourOf(value) === '#ffffffff';

/** Off-white pixels in the outer 3 rows (top, bottom) and columns (left, right). */
function offEdges(raster: Raster): Record<'top' | 'bottom' | 'left' | 'right', number> {
  const found = { top: 0, bottom: 0, left: 0, right: 0 };
  for (let y = 0; y < raster.height; y += 1) {
    for (let x = 0; x < raster.width; x += 1) {
      if (isWhite(raster.pixel(x, y))) continue;
      if (y < 3) found.top += 1;
      if (y >= raster.height - 3) found.bottom += 1;
      if (x < 3) found.left += 1;
      if (x >= raster.width - 3) found.right += 1;
    }
  }
  return found;
}

/** The longest run of one off-white colour along any row or down any column, and where it is. */
function longestLine(raster: Raster): { length: number; where: string } {
  let best = { length: 0, where: 'none' };
  const walk = (count: number, along: number, at: (i: number, j: number) => number[], name: string): void => {
    for (let j = 0; j < count; j += 1) {
      let run = 0;
      let previous = '';
      for (let i = 0; i < along; i += 1) {
        const value = at(i, j);
        const colour = colourOf(value);
        run = isWhite(value) ? 0 : colour === previous ? run + 1 : 1;
        previous = colour;
        if (run > best.length) best = { length: run, where: `${name} ${j}, ${colour}` };
      }
    }
  };
  walk(raster.height, raster.width, (x, y) => raster.pixel(x, y), 'row');
  walk(raster.width, raster.height, (y, x) => raster.pixel(x, y), 'column');
  return best;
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

function manifestEntry(): string {
  const manifest = readFileSync(join(ROOT, 'src/assets/captures/MANIFEST.md'), 'utf8');
  const start = manifest.indexOf('\n## redact\n');
  const end = manifest.indexOf('\n## ', start + 1);
  expect(start, 'the captures manifest has a redact entry').toBeGreaterThan(-1);
  return manifest.slice(start, end);
}

describe('the Redact page in the registry', () => {
  it('is live, with its after sheet for the link preview and the day it went live', () => {
    expect(PAGE.status, 'the page goes live in the registry in the same change').toBe('live');
    expect(PAGE.previewSheet, 'the link preview shows the redacted after sheet').toBe(
      'src/assets/captures/redact/reference-after-sheet.png',
    );
    expect(existsSync(join(ROOT, PAGE.previewSheet ?? '-'))).toBe(true);
    expect(PAGE.published ?? '', 'the article entry needs the day the page went live').toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(() => formatDay(PAGE.published ?? '')).not.toThrow();
  });

  it('has its 1200 x 630 link-preview picture', () => {
    const file = join(ROOT, 'public', previewImagePath(PAGE.id));
    expect(existsSync(file), `npm run previews -- redact makes ${file}`).toBe(true);
    expect(pngSize(file)).toEqual({ width: 1200, height: 630 });
  });
});

describe('the built Redact page', () => {
  it("carries the registry's title, description and headline", () => {
    const doc = page();
    expect(doc.title).toBe(PAGE.title);
    expect(doc.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(PAGE.description);
    const h1s = Array.from(doc.querySelectorAll('h1'));
    expect(h1s.map((h1) => text(h1)), 'one H1: the registry headline').toEqual([PAGE.headline]);
  });

  it("stands section 5's blocks in its order", () => {
    const doc = page();
    const wanted = BLOCKS.filter((name) => name !== 'related' || relatedLivePages(PAGE).length > 0);
    const blocks = Array.from(doc.querySelectorAll('main [data-block]')).map((element) => element.getAttribute('data-block'));
    expect(blocks, 'top, in short, steps, what you get, limits, why not just, questions, related, end').toEqual(wanted);
  });

  it('opens with the headline, the lead, the install button, the definition and the before and after sheets', () => {
    const top = block(page(), 'top');
    expect(text(top.querySelector('h1'))).toBe(PAGE.headline);
    const lead = top.querySelector('.lead');
    const leadSentences = sentences(text(lead));
    expect(leadSentences, 'the result, and at most a short privacy line of its own').toBeGreaterThanOrEqual(1);
    expect(leadSentences).toBeLessThanOrEqual(2);
    expect(text(lead), 'the definition sits under the button, not in the lead').not.toContain(definition);
    const button = top.querySelector('[data-install-button="top"]');
    expect(button, 'the install button sits in the top block').not.toBeNull();
    const definitionLine = Array.from(top.querySelectorAll('p.caption')).find((p) => text(p) === definition) ?? null;
    expect(text(definitionLine), 'the one sentence that defines the product').toBe(definition);
    expect(
      Boolean(button && definitionLine && button.compareDocumentPosition(definitionLine) & 4),
      'the definition follows the button',
    ).toBe(true);
    const pair = top.querySelector('[data-part="before-after"]');
    expect(pair, 'the before-and-after pair sits in the top block').not.toBeNull();
    expect(pair?.querySelectorAll('[data-part="sheet"] img').length, 'two sheets: before and after').toBe(2);
    expect(text(pair), 'the pair names which sheet is which').toMatch(/Before.*After/i);
    const mark = pair?.querySelector('[data-part="mark"]');
    expect(mark, 'a coral arrow between the sheets is the mark').not.toBeNull();
    expect(mark?.closest('[data-part="sheet"]'), 'drawn between the sheets, not on one: nothing is written on the picture').toBeNull();
    expect(text(mark), 'its label, for screen readers').not.toBe('');
    expect(top.querySelectorAll('figure').length, 'the pair is the top’s only figure: the find bar left it (16 December 2026)').toBe(1);
  });

  it('answers "in short" in three to five steps and 60 words at most', () => {
    const inShort = block(page(), 'in-short');
    expect(text(inShort)).toMatch(/In short/i);
    const steps = Array.from(inShort.querySelectorAll('ol > li')).map((item) => text(item));
    expect(steps.length, 'three to five numbered steps').toBeGreaterThanOrEqual(3);
    expect(steps.length).toBeLessThanOrEqual(5);
    expect(words(steps.join(' ')), 'the whole answer in 60 words at most').toBeLessThanOrEqual(60);
  });

  it('draws "in short" as one card a step, an arrow from each to the next that a screen reader skips', () => {
    const items = Array.from(block(page(), 'in-short').querySelectorAll('ol > li'));
    expect(items.every((item) => item.classList.contains('card')), 'each step is a card').toBe(true);
    const arrows = items.map((item) => item.querySelector('.in-short-arrow'));
    expect(arrows.map((arrow) => arrow !== null), 'an arrow on every card but the last').toEqual(
      items.map((_, index) => index < items.length - 1),
    );
    for (const arrow of arrows) if (arrow) expect(arrow.getAttribute('aria-hidden')).toBe('true');
  });

  it('lists the limits as rows, not a grid of cards, each with an icon, a title and its text', () => {
    const list = block(page(), 'limits').querySelector('ul.limits');
    expect(list, 'the limits list').not.toBeNull();
    expect(list?.classList.contains('cols'), 'one row a limit, not the card grid').toBe(false);
    const items = Array.from(list?.children ?? []);
    expect(items.length).toBeGreaterThan(0);
    for (const item of items) {
      expect(item.querySelector('.icon-tile svg'), 'an icon').not.toBeNull();
      expect(text(item.querySelector('h3')).length, 'a title').toBeGreaterThan(0);
      expect(text(item.querySelector('.card-text')).length, 'its text').toBeGreaterThan(0);
    }
  });

  it('gives each step a number, a one-sentence heading and one or two sentences, then an install button', () => {
    const steps = block(page(), 'steps');
    const items = Array.from(steps.querySelectorAll('[data-part="step"]'));
    expect(items.length, 'the steps of section 6: open, box, save, checked').toBe(4);
    items.forEach((item, index) => {
      expect(text(item.querySelector('.step-number'))).toBe(String(index + 1));
      expect(sentences(text(item.querySelector('h3'))), `step ${index + 1}: one sentence as the heading`).toBe(1);
      const body = sentences(text(item.querySelector('[data-part="step-body"]')));
      expect(body, `step ${index + 1}: one or two sentences below`).toBeGreaterThanOrEqual(1);
      expect(body).toBeLessThanOrEqual(2);
    });
    expect(steps.querySelector('[data-install-button="steps"]'), 'an install button after the steps').not.toBeNull();
  });

  it('states every limit section 6 lists, and the README’s Page layout', () => {
    const limits = text(block(page(), 'limits'));
    const wanted: [string, RegExp][] = [
      ['the finder works by pattern', /pattern/i],
      ['it looks for email addresses', /email addresses/i],
      ['phone numbers', /phone numbers/i],
      ['IBANs', /IBANs/],
      ['card numbers', /card numbers/i],
      ['not names', /\bnames\b/i],
      ['not postal addresses', /postal addresses/i],
      ['not identity numbers', /identity numbers/],
      ['so read the page yourself', /yourself/i],
      ['some pages are saved as pictures', /saved as a picture/i],
      ['and the message names them', /message (after Save )?names/i],
      ['the file still shows how wide each removed stretch was', /how wide/i],
      ['Export as (the README’s Export as Text or Images)', /Export as/],
      ['its Images… and Text…', /Images…[\s\S]*Text…/],
      ['Booklet or N-up… (the README’s Page layout)', /Booklet or N-up…/],
      ['Compare', /Compare/],
      ['Translate', /Translate/],
      ['text recognition', /text recognition/i],
      ['do not apply redactions yet', /do not apply redactions yet/i],
      ['what they make still holds the text under the boxes', /text under the boxes/i],
    ];
    const missing = wanted.filter(([, pattern]) => !pattern.test(limits)).map(([name]) => name);
    expect(missing, 'every limit is stated in plain words').toEqual([]);
  });

  it('bolds in Limits only labels the extension shows, not the README’s words for its tools', () => {
    const limits = block(page(), 'limits');
    const names = Array.from(limits.querySelectorAll('strong[translate="no"]')).map((name) => text(name));
    expect(
      names,
      'each bold name in Limits is a label in the extension 1.6.1: its Save menu shows Export as with Images…, Text… and Booklet or N-up…, and Document tools shows Compare with another PDF…, where the README writes "Export as Text or Images", "Page layout" and "Compare"',
    ).toEqual(['Find personal data', 'Flatten', 'Everything', 'Export as', 'Images…', 'Text…', 'Booklet or N-up…', 'Compare with another PDF…', 'Translate', 'Redact']);
    for (const readme of ['Export as text or images', 'Page layout'])
      expect(
        CONTROL_NAMES.filter((pattern) => pattern.test(readme)).map(String),
        `CONTROL_NAMES holds "${readme}", the README's words for a tool, which no control in the extension shows`,
      ).toEqual([]);
    for (const label of ['Booklet or N-up…', 'Compare with another PDF…'])
      expect(
        CONTROL_NAMES.some((pattern) => pattern.test(label)),
        `${label} is a control name a page uses, so CONTROL_NAMES holds it and the suite keeps it bold`,
      ).toBe(true);
    // Each limit is a card (the owner, 15 December 2026): its text, under its title, is `.card-text`.
    const item = Array.from(limits.querySelectorAll('ul.limits > li .card-text')).find((body) =>
      /do not apply redactions yet/.test(text(body)),
    );
    expect(
      text(item),
      'the item reads with a space on each side of every bold name (Astro drops a source line break that sits next to a component)',
    ).toBe(
      'Under Export as in the Save menu, Images…, Text… and Booklet or N-up… do not apply redactions yet, nor do Compare with another PDF…, Translate and text recognition. What they make still holds the text under the boxes.',
    );
    const booklet = Array.from(item?.querySelectorAll('strong') ?? []).find((name) => text(name) === 'Booklet or N-up…');
    expect(
      booklet?.closest('.nowrap') ?? null,
      'Booklet or N-up… is kept on one line: a browser breaks it after its hyphen ("N-" then "up…") on a narrow screen',
    ).not.toBeNull();
  });

  it('asks the six questions of section 6, each answered in two to four sentences', () => {
    const questions = Array.from(block(page(), 'questions').querySelectorAll('[data-part="question"]'));
    expect(questions.map((question) => text(question.querySelector('h3')))).toEqual([
      'Is a black box over the text enough?',
      'How do I know it is really gone?',
      'Can I do it without sending the file anywhere?',
      'Can it find every email and phone number?',
      'Does it work on a scanned page?',
      'Is the rest of the page still searchable?',
    ]);
    for (const question of questions) {
      const answer = sentences(text(question.querySelector('[data-part="answer"]')));
      expect(answer, `"${text(question.querySelector('h3'))}": two to four sentences`).toBeGreaterThanOrEqual(2);
      expect(answer).toBeLessThanOrEqual(4);
    }
  });

  it('keeps every code address on one line in the 280 px column at 320 px with the 20 px root', () => {
    // Measured in Chrome with a 20 px root (agent-browser 0.34.0, the built page, 11 December 2026):
    // jordan.ellis@mail.example, 25 characters of the mono stack, is 300.6 px in body text
    // (0.94 x 1.0625rem) and 247.6 px in a figure caption (0.94 x 0.875rem). The stack draws
    // every character at one width, so a token's width is its length times that figure over 25.
    const COLUMN = 280;
    const perCharacter = { 'body text': 300.6 / 25, 'figure caption': 247.6 / 25 };
    // The page quotes no address since the find bar left its top (16 December 2026); any it quotes again is held here.
    const codes = Array.from(page().querySelectorAll('main code'));
    for (const code of codes) {
      const place = code.closest('figcaption') ? 'figure caption' : 'body text';
      for (const token of text(code).split(' ')) {
        const width = Math.round(token.length * perCharacter[place] * 10) / 10;
        expect(
          width,
          `"${token}" in ${place} is ${width} px at the 20 px root, wider than the ${COLUMN} px column at 320 px, so it breaks inside the address`,
        ).toBeLessThanOrEqual(COLUMN);
      }
    }
  });

  it("links and dates every sentence about Adobe Acrobat to Adobe's own page", () => {
    const doc = page();
    const whyNot = block(doc, 'why-not');
    expect(whyNot.querySelector(`a[href="${ADOBE_PAGE}"]`), "the usual route's catch links Adobe's page").not.toBeNull();
    const claims = Array.from(doc.querySelectorAll('main p, main li, main figcaption')).filter((element) =>
      /Adobe|Acrobat/.test(text(element)),
    );
    expect(claims.length, 'the why-not block says what Adobe offers').toBeGreaterThan(0);
    for (const claim of claims) {
      expect(claim.querySelector('a[href^="https://www.adobe.com/"]'), `linked: "${text(claim)}"`).not.toBeNull();
      expect(claim.querySelector(`time[datetime="${ADOBE_READ_ON}"]`), `dated: "${text(claim)}"`).not.toBeNull();
    }
  });

  it('gives what you get with figures from the captures manifest only', () => {
    const got = text(block(page(), 'what-you-get'));
    const figures = got.match(/\d[\d,]*\d/g) ?? [];
    expect(figures.length, 'the result is given with figures from the real run').toBeGreaterThan(0);
    const entry = manifestEntry();
    expect(figures.filter((figure) => !entry.includes(figure)), 'every figure is read from the manifest').toEqual([]);
  });

  it('shows the related jobs only while they are live', () => {
    const doc = page();
    const live = relatedLivePages(PAGE);
    const links = Array.from(doc.querySelectorAll('main [data-block="related"] a')).map((link) => link.getAttribute('href'));
    expect(links).toEqual(live.map((entry) => entry.path));
  });

  it('ends with the install button, and gives the version and day it was checked against once, in the footer', () => {
    const doc = page();
    const end = block(doc, 'end');
    expect(end.querySelector('[data-install-button="end"]')).not.toBeNull();
    const line = `Version ${site.extension.version}, pages checked on ${formatDay(site.extension.checkedOn)}`;
    expect(text(doc.querySelector('footer'))).toContain(line);
    const versions = text(doc.body).match(new RegExp(site.extension.version.replaceAll('.', '\\.'), 'g')) ?? [];
    expect(versions.length, 'the version is said once on the page').toBe(1);
  });

  it('shows the breadcrumbs Home › Redact a PDF', () => {
    const nav = page().querySelector('main nav[aria-label="Breadcrumb"]');
    expect(nav, 'a breadcrumb trail above the headline').not.toBeNull();
    expect(nav?.querySelector('a[href="/"]')?.textContent?.trim()).toBe('Home');
    expect(text(nav?.querySelector('[aria-current="page"]'))).toBe(PAGE.label);
  });

  it('describes itself with breadcrumbs and an article entry, author and date included', () => {
    const data = structuredData(page());
    const crumbs = data.find((entry) => entry['@type'] === 'BreadcrumbList');
    expect(crumbs, 'a BreadcrumbList').toBeDefined();
    expect(crumbs?.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl('/') },
      { '@type': 'ListItem', position: 2, name: PAGE.label, item: absoluteUrl(PAGE.path) },
    ]);
    const article = data.find((entry) => entry['@type'] === 'Article');
    expect(article, 'an Article').toBeDefined();
    expect(article?.headline).toBe(PAGE.headline);
    expect(article?.author).toEqual({ '@type': 'Person', name: site.maker.name });
    expect(article?.datePublished).toBe(PAGE.published);
    expect(String(article?.dateModified ?? '')).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(String(article?.dateModified) >= String(article?.datePublished), 'modified on or after publishing').toBe(true);
    expect(article?.mainEntityOfPage).toBe(absoluteUrl(PAGE.path));
    expect(article?.image).toBe(absoluteUrl(previewImagePath(PAGE.id)));
  });
});

describe("the Redact page's install button", () => {
  for (const position of POSITIONS) {
    it(`holds all three states at ${position}, each click counted with the page and the position`, () => {
      const doc = page();
      const buttons = doc.querySelectorAll(`[data-install-button="${position}"]`);
      expect(buttons.length, `one install button at ${position}`).toBe(1);
      const install = buttons[0] as Element;
      const counted = { 'data-umami-event-page': PAGE.campaign, 'data-umami-event-position': position };
      const attributes = (element: Element | null): Record<string, string | null> =>
        Object.fromEntries(Object.keys(counted).map((name) => [name, element?.getAttribute(name) ?? null]));

      const store = install.querySelector('[data-state="computer"] a.button');
      expect(text(store), 'computer, Chrome, Edge or Brave: the store button').toBe('Add to Chrome, free');
      expect(store?.getAttribute('href')).toBe(taggedStoreUrl(PAGE.campaign));
      expect(store?.getAttribute('data-umami-event')).toBe('store-click');
      expect(attributes(store)).toEqual(counted);
      expect(text(install), 'the note under the button').toContain('Chrome on a computer. No account.');
      expect(text(install.querySelector('[data-note="other-browser"]')), 'Firefox or Safari').toBe(
        'Needs Chrome on a computer.',
      );

      const send = install.querySelector('[data-state="phone"] button[type="button"]');
      expect(
        text(send),
        'a phone: a label on one line at 320 px at the 20 px root (212.4 px of 240 px measured); "Send this page to my computer" is 311.8 px and wraps',
      ).toBe('Send to my computer');
      expect(send?.getAttribute('data-umami-event')).toBe('send-page-click');
      expect(attributes(send)).toEqual(counted);
      expect(install.querySelector('[data-state="phone"] [role="status"]'), 'where "Link copied" is said').not.toBeNull();
      const plain = install.querySelector('[data-state="phone"] a:not(.button)');
      expect(plain?.getAttribute('href'), 'the store link as text below').toBe(taggedStoreUrl(PAGE.campaign));
      expect(plain?.getAttribute('data-umami-event')).toBe('store-click');
      expect(attributes(plain)).toEqual(counted);
    });
  }

  it("counts the header's store button as header", () => {
    const header = page().querySelector('header a[data-umami-event="store-click"]');
    expect(header?.getAttribute('data-umami-event-position')).toBe('header');
    expect(header?.getAttribute('data-umami-event-page')).toBe(PAGE.campaign);
  });

  it('chooses the state in the head, before the page paints, by the tested rule', () => {
    const doc = page();
    const script = doc.head.querySelector('script#install-state');
    expect(script, 'an inline script in the head sets the state').not.toBeNull();
    expect(script?.getAttribute('src'), 'inline, so it runs before the body').toBeNull();
    const code = script?.textContent ?? '';
    const wrong: string[] = [];
    for (const entry of USER_AGENTS) {
      const dataset: Record<string, string> = {};
      const navigator = { userAgent: entry.ua, userAgentData: entry.mobile === undefined ? undefined : { mobile: entry.mobile } };
      runInNewContext(code, { navigator, document: { documentElement: { dataset } } });
      const rule = installState({ ua: entry.ua, mobile: entry.mobile });
      if (dataset.install !== entry.state || rule !== entry.state) {
        wrong.push(`${entry.name}: head script ${dataset.install}, rule ${rule}, wants ${entry.state}`);
      }
    }
    expect(wrong).toEqual([]);
  });
});

describe('the words on the Redact page', () => {
  it('never says "free forever", names OCR once at most, and never calls opening a file uploading', () => {
    const doc = page();
    const body = text(doc.body);
    expect(body).not.toMatch(/free forever/i);
    expect((body.match(/\bOCR\b/g) ?? []).length, '"OCR" once, in brackets, where people search for it').toBeLessThanOrEqual(1);
    const uploads = body.split(/(?<=[.!?])\s+/).filter((sentence) => /upload/i.test(sentence));
    const said = uploads.filter((sentence) => !/\b(no|not|never|nothing)\b/i.test(sentence));
    expect(said, 'a sentence with "upload" says it does not happen').toEqual([]);
  });
});

describe('the pictures on the Redact page', () => {
  it('loads the top pictures at once and every other one late, each in AVIF and WebP with a fallback', () => {
    const doc = page();
    const images = Array.from(doc.querySelectorAll('main img'));
    expect(images.length).toBeGreaterThan(0);
    const wrong: string[] = [];
    for (const image of images) {
      const name = image.getAttribute('alt') ?? image.getAttribute('src') ?? '(no alt)';
      const inTop = image.closest('[data-block="top"]') !== null;
      if (inTop && image.getAttribute('loading') === 'lazy') wrong.push(`top picture loads late: ${name}`);
      if (!inTop && image.getAttribute('loading') !== 'lazy') wrong.push(`picture below the first screen loads at once: ${name}`);
      const picture = image.closest('picture');
      for (const type of ['image/avif', 'image/webp']) {
        if (!picture?.querySelector(`source[type="${type}"]`)) wrong.push(`${name} has no ${type} source`);
      }
    }
    expect(wrong).toEqual([]);
  });

  /*
   * A capture of a panel is cut inside the panel's own edge (DESIGN.md,
   * "Pictures"), so the site's hairline frame is its only edge (CLAUDE.md,
   * "Screenshot corners"). Read in the capture's PNG, at its full pixel size: no
   * off-white pixel in its outer 3 rows and
   * columns, where a panel's border, rounded corner or shadow would show, and no
   * run of one off-white colour 40 px or longer along a row or down a column, a
   * panel's straight border inside it (the glyph strokes of this cut reach
   * 20 px). The file it is drawn from is recorded in the manifest with its size.
   * The saved message's cut left with the step pictures (steps are text only),
   * and the find bar's left the page's top on 16 December 2026: its cut is kept
   * in the captures folder, and read there, so it is ready if it is shown again.
   */
  it('keeps the find bar cut inside its own edge, so the frame would be its only edge', () => {
    const pictures: [string, string][] = [
      ['the find bar', 'src/assets/captures/redact/reference-search-no-matches.png'],
    ];
    const entry = manifestEntry();
    for (const [name, src] of pictures) {
      const raster = readPng(join(ROOT, src));
      expect(offEdges(raster), `${name} (${src}): off-white pixels in its outer 3 rows and columns, a panel's border, corner or shadow`).toEqual(
        { top: 0, bottom: 0, left: 0, right: 0 },
      );
      const line = longestLine(raster);
      expect(line.length, `${name} (${src}): ${line.length} px of one colour along ${line.where}, a panel's straight border`).toBeLessThan(
        40,
      );
      const file = `${basename(src).split('.')[0] ?? ''}.png`;
      expect(entry, `the manifest's redact entry records ${file}`).toContain(`\`${file}\``);
      expect(entry, `and its size, ${raster.width} x ${raster.height}`).toContain(`\`${file}\` | ${raster.width} x ${raster.height} |`);
    }
  });
});

describe('the steps on the Redact page', () => {
  it('are text only: no step has a picture, and each keeps its number, heading and text', () => {
    const items = Array.from(block(page(), 'steps').querySelectorAll('[data-part="step"]'));
    expect(items.length).toBe(4);
    items.forEach((item, index) => {
      expect(item.querySelector('img, picture, figure'), `step ${index + 1} has no picture`).toBeNull();
      expect(text(item.querySelector('.step-number')), `step ${index + 1}: its number`).toBe(String(index + 1));
      expect(text(item.querySelector('h3')), `step ${index + 1}: its heading, with the number for screen readers`).toMatch(
        new RegExp(`^Step ${index + 1}: \\S`),
      );
      expect(text(item.querySelector('[data-part="step-body"]')), `step ${index + 1}: its text`).not.toBe('');
    });
  });
});

describe('the way to the Redact page', () => {
  it("is the footer's Jobs column on the home page, the 404 page and the page itself", () => {
    const missing: string[] = [];
    for (const file of ['index.html', '404.html', join(PAGE.path.slice(1), 'index.html')]) {
      const path = join(DIST, file);
      const doc = existsSync(path) ? parseHtml(readFileSync(path, 'utf8')) : null;
      const link = doc?.querySelector(`footer [aria-labelledby="footer-jobs"] a[href="${PAGE.path}"]`);
      if (text(link) !== PAGE.label) missing.push(file);
    }
    expect(missing, `a "${PAGE.label}" link in the footer's Jobs column`).toEqual([]);
  });
});

describe('unbreakable code on every built page (nowrap-comment-allows-tokens-a-step-cannot-hold)', () => {
  /**
   * Code characters one line holds at 320 px with the 20 px root, per place: the line's width over
   * the mono stack's character width there. Measured in Chrome (agent-browser 0.34.0, the built
   * pages, 16 December 2026):
   * - a step: a job page's step text, 205 px at 12.023 px a character (17), and About's step lists,
   *   195 px at 11.313 px (17);
   * - a card: a Limits card, 210 px at 11.313 px (18); the other cards hold 19 (218 px);
   * - a figure caption: 280 px at 9.904 px (28);
   * - any other text: the privacy page's 25 px lead, 280 px at 14.148 px (19); `.reading` prose
   *   holds 21 and body text 23.
   * Measure again after a change to a column, the code size or the monospace fonts.
   */
  const CAPACITY = { step: 17, card: 18, caption: 28, text: 19 } as const;
  const place = (element: Element): keyof typeof CAPACITY => {
    if (element.closest('[data-part="step"]')) return 'step';
    if (element.closest('.card, .check')) return 'card';
    if (element.closest('figcaption')) return 'caption';
    return 'text';
  };
  /** Each piece of code a line cannot break: a `.nowrap` code, a `.nowrap` piece of one, or code in `.reading` prose. */
  const unbreakable = (doc: Document): Element[] =>
    Array.from(doc.querySelectorAll('code')).flatMap((code) => {
      if (code.closest('.nowrap') || (code.closest('.reading') && !code.querySelector('wbr'))) return [code];
      return Array.from(code.querySelectorAll('.nowrap'));
    });
  const builtFiles = (folder = ''): string[] =>
    readdirSync(join(DIST, folder), { withFileTypes: true }).flatMap((entry) =>
      entry.isDirectory()
        ? builtFiles(join(folder, entry.name))
        : entry.name.endsWith('.html')
          ? [join(folder, entry.name)]
          : [],
    );

  it('keeps every unbreakable code piece within the characters its place holds at 320 px with the 20 px root', () => {
    const files = builtFiles();
    expect(files.length, 'the built pages').toBeGreaterThan(9);
    let count = 0;
    for (const file of files) {
      const doc = parseHtml(readFileSync(join(DIST, file), 'utf8'));
      for (const piece of unbreakable(doc)) {
        count += 1;
        const token = (piece.textContent ?? '').replace(/\s+/g, ' ').trim();
        const where = place(piece);
        expect(
          [...token].length,
          `${file}: "${token}" in a ${where} is kept whole, and a ${where}'s line holds ${CAPACITY[where]} code characters at 320 px with the 20 px root`,
        ).toBeLessThanOrEqual(CAPACITY[where]);
      }
    }
    expect(count, 'the pages keep some code whole').toBeGreaterThan(0);
  });
});
