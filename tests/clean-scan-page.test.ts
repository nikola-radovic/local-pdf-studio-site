/**
 * The job page "Clean up a scanned PDF" (plan section 6, "5. Clean up a scanned
 * PDF"). Global setup has built dist/; these checks read the built HTML, which is
 * also what a visitor with scripts off gets.
 *
 * Every sentence about the product traces to the extension's README (version
 * 1.6.1, "Recognize text (OCR)") or to the clean-scan entry of the captures
 * manifest, and every figure to the manifest. No other product is named.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { definition, site, taggedStoreUrl } from '../src/config/site.ts';
import { formatDay } from '../src/lib/dates.ts';
import { absoluteUrl, getPage, liveJobPages, previewImagePath, relatedLivePages } from '../src/lib/registry.ts';
import { plainText } from '../src/lib/words.ts';
import { parseHtml } from './lib/html.ts';
import { DIST, ROOT } from './lib/paths.ts';

const PAGE = getPage('clean-scan');
const FILE = join(DIST, PAGE.path, 'index.html');
const source = existsSync(FILE) ? readFileSync(FILE, 'utf8') : null;
const built = source === null ? null : parseHtml(source);

/** Section 5's nine blocks, in order. Related shows because a related job is live. */
const BLOCKS = ['top', 'in-short', 'steps', 'what-you-get', 'limits', 'why-not', 'questions', 'related', 'end'];
const POSITIONS = ['top', 'steps', 'end'] as const;

/** The seven languages the README says are built in. */
const LANGUAGES = ['English', 'Spanish', 'Portuguese', 'French', 'German', 'Italian', 'Russian'];

/** Section 6's questions, in its words and order. */
const QUESTIONS = [
  'How do I straighten a crooked scan?',
  'Can I remove the grey background?',
  'Does it make the scan searchable?',
  'Does it work on photos from a phone?',
  'Will the file get smaller?',
];

/**
 * A step picture shown on a phone draws its words at 80 % of their size or more
 * at 390 px: 350 px are drawn at the 20 px root, so its 1x width (half its
 * pixels) fits 350 px / 0.8 (CLAUDE.md, "Measure before a page is done").
 */
const PHONE_PICTURE_MAX_PIXELS = Math.floor((350 / 0.8) * 2);

const CAPTURES = join(ROOT, 'src/assets/captures/clean-scan');
/**
 * The tighter cuts made from their own 2x captures (MANIFEST.md, clean-scan),
 * each cut inside the panel or page it shows, so its outer 3 rows and columns
 * are one colour: the dialog's white, the result box's grey, or the page.
 */
const CROPS = {
  ticksPhone: { file: 'clean-up-ticks-phone.png', from: 'clean-up-ticks.png', width: 730, height: 54, edge: [255, 255, 255] },
  result: { file: 'result-cleaned.png', from: 'result-message.png', width: 852, height: 230, edge: [247, 247, 247] },
  searchPhone: { file: 'search-hit-phone.png', from: 'search-hit.png', width: 768, height: 240, edge: null },
} as const;

/** Products and tools this page must not name (the request: no other product on this page). */
const OTHER_PRODUCTS =
  /\b(?:Adobe|Acrobat|Microsoft|Lens|Word document|Excel|Google|Apple|Preview app|Photoshop|GIMP|CamScanner|Genius Scan|Tesseract|Foxit|Smallpdf|iLovePDF|Sejda|PDF24|ABBYY|FineReader)\b/;

function page(): Document {
  expect(built, `the page must be built at ${PAGE.path} (dist${PAGE.path}index.html)`).not.toBeNull();
  return built as Document;
}

function block(doc: Document, name: string): Element {
  const element = doc.querySelector(`main [data-block="${name}"]`);
  expect(element, `the "${name}" block must be on the page`).not.toBeNull();
  return element as Element;
}

const text = (element: Element | null | undefined): string => (element?.textContent ?? '').replace(/\s+/g, ' ').trim();
const sentenceList = (value: string): string[] =>
  value
    .trim()
    .split(/(?<=[.!?]["”’)]?)\s+/)
    .filter((sentence) => sentence !== '');
const sentences = (value: string): number => (value.trim().match(/[.!?](?=["”’)]?(?:\s|$))/g) ?? []).length;
const words = (value: string): number => value.split(/\s+/).filter((word) => word !== '').length;
const pixels = (image: Element | null | undefined): { width: number; height: number } => ({
  width: Number(image?.getAttribute('width') ?? 0),
  height: Number(image?.getAttribute('height') ?? 0),
});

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

/** The pixels of the outer 3 rows and columns. */
function edgePixels(raster: Raster): number[][] {
  const found: number[][] = [];
  for (let y = 0; y < raster.height; y += 1) {
    for (let x = 0; x < raster.width; x += 1) {
      const edge = x < 3 || y < 3 || x >= raster.width - 3 || y >= raster.height - 3;
      if (edge) found.push(raster.pixel(x, y));
    }
  }
  return found;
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

/** The clean-scan entry of the captures manifest. */
function manifestEntry(): string {
  const manifest = readFileSync(join(ROOT, 'src/assets/captures/MANIFEST.md'), 'utf8');
  const start = manifest.indexOf('\n## clean-scan\n');
  const end = manifest.indexOf('\n## ', start + 1);
  expect(start, 'the captures manifest has a clean-scan entry').toBeGreaterThan(-1);
  return manifest.slice(start, end);
}

/** The page's own words: main, without the shared install buttons and band, and without Related's job names. */
function ownText(doc: Document): string {
  const main = doc.querySelector('main')?.cloneNode(true) as Element | undefined;
  main?.querySelectorAll('[data-install-button], [data-block="end"], [data-block="related"]').forEach((element) =>
    element.remove(),
  );
  return text(main);
}

function question(doc: Document, heading: string): string {
  const found = Array.from(block(doc, 'questions').querySelectorAll('[data-part="question"]')).find(
    (entry) => text(entry.querySelector('h3')) === heading,
  );
  expect(found, `the question "${heading}"`).toBeDefined();
  return text(found?.querySelector('[data-part="answer"]'));
}

function steps(doc: Document): Element[] {
  return Array.from(block(doc, 'steps').querySelectorAll('[data-part="step"]'));
}

describe('the Clean up a scan page in the registry', () => {
  it('is live, with its after sheet for the link preview, its home row, the day it went live and a live related job', () => {
    expect(PAGE.status, 'the page goes live in the registry in the same change').toBe('live');
    expect(PAGE.path).toBe('/clean-up-scanned-pdf/');
    expect(PAGE.previewSheet, 'the link preview and the home row show the cleaned notice').toBe(
      'src/assets/captures/clean-scan/after-sheet.jpg',
    );
    expect(existsSync(join(ROOT, PAGE.previewSheet ?? '-'))).toBe(true);
    expect(PAGE.published ?? '', 'the article entry needs the day the page went live').toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(() => formatDay(PAGE.published ?? '')).not.toThrow();
    expect(PAGE.jobRow?.result ?? '', "the home row's sentence on the result").not.toBe('');
    expect(PAGE.jobRow?.sheetAlt ?? '', "the home row's sheet description").not.toBe('');
    expect(relatedLivePages(PAGE).length, 'a related job is live, so the Related block shows').toBeGreaterThan(0);
  });

  it('has its 1200 x 630 link-preview picture', () => {
    const file = join(ROOT, 'public', previewImagePath(PAGE.id));
    expect(existsSync(file), `npm run previews -- clean-scan makes ${file}`).toBe(true);
    expect(pngSize(file)).toEqual({ width: 1200, height: 630 });
  });
});

describe('the built Clean up a scan page', () => {
  it("carries the registry's title, description and headline", () => {
    const doc = page();
    expect(doc.title).toBe(PAGE.title);
    expect(doc.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(PAGE.description);
    const h1s = Array.from(doc.querySelectorAll('h1'));
    expect(h1s.map((h1) => text(h1)), 'one H1: the registry headline').toEqual([PAGE.headline]);
  });

  it("stands section 5's nine blocks in its order", () => {
    const blocks = Array.from(page().querySelectorAll('main [data-block]')).map((element) =>
      element.getAttribute('data-block'),
    );
    expect(blocks, 'top, in short, steps, what you get, limits, why not just, questions, related, end').toEqual(BLOCKS);
  });

  it('gives the result first in a lead of at most 30 words, and the definition under the button', () => {
    const top = block(page(), 'top');
    const lead = text(top.querySelector('.lead'));
    const count = sentenceList(lead).length;
    expect(count, 'the result sentence, and at most a privacy line after it').toBeGreaterThanOrEqual(1);
    expect(count).toBeLessThanOrEqual(2);
    expect(words(lead), 'at most 30 words').toBeLessThanOrEqual(30);
    expect(sentenceList(lead)[0] ?? '', 'the result: the page straight, the paper white').toMatch(/straight/i);
    expect(sentenceList(lead)[0] ?? '').toMatch(/white/i);
    expect(lead, 'the definition sits under the button, not in the lead').not.toContain(definition);
    const button = top.querySelector('[data-install-button="top"]');
    expect(button, 'the install button sits in the top block').not.toBeNull();
    const definitionLine = Array.from(top.querySelectorAll('p.caption')).find((p) => text(p) === definition) ?? null;
    expect(text(definitionLine), 'the one sentence that defines the product').toBe(definition);
    expect(
      Boolean(button && definitionLine && button.compareDocumentPosition(definitionLine) & 4),
      'the definition follows the button',
    ).toBe(true);
  });

  it('says "OCR" once on the whole page, in brackets after "text recognition"', () => {
    const all = (source ?? '').match(/\bOCR\b/g) ?? [];
    expect(all.length, 'one "OCR" in the built page: text, picture descriptions, title and preview tags included').toBe(1);
    expect(ownText(page()), 'where people search for it, after its plain words').toMatch(/text recognition \(OCR\)/i);
  });

  it('shows the scan before and after, side by side, with the coral mark on the after sheet', () => {
    const top = block(page(), 'top');
    const pair = top.querySelector('[data-part="before-after"]');
    expect(pair, 'the before-and-after pair is the top figure').not.toBeNull();
    expect(top.querySelector('figure'), 'the first figure at the top is the pair').toBe(pair);
    const sheets = Array.from(top.querySelectorAll('[data-part="sheet"]'));
    expect(sheets.length, 'two sheets: the scan as opened and as saved').toBe(2);
    expect(text(pair), 'each sheet is labelled').toMatch(/Before.*After/i);
    const [before, after] = sheets;
    expect(before?.querySelector('[data-part="mark"]'), 'no mark on the before sheet').toBeNull();
    const mark = after?.querySelector('[data-part="mark"]');
    expect(mark, 'the coral mark sits on the after sheet').not.toBeNull();
    expect(text(mark), 'with its short label').not.toBe('');
    for (const sheet of sheets) {
      const src = sheet.querySelector('img')?.getAttribute('src') ?? '';
      expect(src, 'a JPEG sheet falls back to JPEG, not to a PNG several times its size').toMatch(/\.jpe?g(?:\?|$)/);
      expect(sheet.querySelector('img')?.getAttribute('loading'), 'in the first screen: loaded at once').toBe('eager');
    }
    const caption = text(pair?.querySelector('figcaption'));
    for (const name of ['Straighten', 'Whiten paper']) expect(caption, `the caption names ${name}`).toContain(name);
  });

  it('answers "in short" in three to five steps and 60 words at most', () => {
    const inShort = block(page(), 'in-short');
    expect(text(inShort)).toMatch(/In short/i);
    const items = Array.from(inShort.querySelectorAll('ol > li')).map((item) => text(item));
    expect(items.length, 'three to five numbered steps').toBeGreaterThanOrEqual(3);
    expect(items.length).toBeLessThanOrEqual(5);
    expect(words(items.join(' ')), 'the whole answer in 60 words at most').toBeLessThanOrEqual(60);
    const all = items.join(' ');
    for (const name of ['Recognize text', 'Straighten', 'Whiten paper']) expect(all, `it names ${name}`).toContain(name);
  });

  it("gives section 6's five steps, then an install button", () => {
    const items = steps(page());
    expect(items.length, 'open; Recognize text; tick; run; search and save').toBe(5);
    items.forEach((item, index) => {
      expect(text(item.querySelector('.step-number'))).toBe(String(index + 1));
      expect(sentences(text(item.querySelector('h3'))), `step ${index + 1}: one sentence as the heading`).toBe(1);
      const body = sentences(text(item.querySelector('[data-part="step-body"]')));
      expect(body, `step ${index + 1}: one or two sentences below`).toBeGreaterThanOrEqual(1);
      expect(body).toBeLessThanOrEqual(2);
    });
    const [open, recognize, tick, run, search] = items.map((item) => text(item));
    expect(open, 'step 1: open the scan, chosen, not uploaded').toMatch(/\bChoose\b/);
    expect(open).toMatch(/not uploaded/);
    expect(recognize, 'step 2: Recognize text').toContain('Recognize text');
    expect(recognize, 'in the Document tools menu (manifest)').toContain('Document tools');
    for (const name of ['Straighten', 'Whiten paper', 'Greyscale']) expect(tick, `step 3: ${name}`).toContain(name);
    expect(run, 'step 4: the result in the dialog’s words (manifest)').toContain('136 words');
    expect(run).toContain('Cleaned 1 scanned page');
    expect(search, 'step 5: search the cleaned page').toContain('Find in document');
    expect(search, 'and save to keep it').toContain('Save PDF');
    expect(block(page(), 'steps').querySelector('[data-install-button="steps"]'), 'an install button after the steps').not.toBeNull();
  });

  it('shows the tick boxes, the result and the search hit, each picture readable on a 390 px phone', () => {
    const [, , tick, run, search] = steps(page());
    const wide = (item: Element | undefined): Element | null =>
      item?.querySelector('.step-picture-wide img') ?? item?.querySelector('.step-picture img') ?? null;
    const phone = (item: Element | undefined): Element | null => item?.querySelector('.step-picture-phone img') ?? null;
    expect(pixels(wide(tick)), 'step 3: the whole Clean up row with its line (clean-up-ticks.png)').toEqual({
      width: 1104,
      height: 136,
    });
    expect(pixels(phone(tick)), `step 3 on a phone: ${CROPS.ticksPhone.file}`).toEqual({
      width: CROPS.ticksPhone.width,
      height: CROPS.ticksPhone.height,
    });
    expect(pixels(wide(run)), `step 4: ${CROPS.result.file}, one cut for every width`).toEqual({
      width: CROPS.result.width,
      height: CROPS.result.height,
    });
    expect(phone(run), 'step 4 needs no phone cut').toBeNull();
    expect(pixels(wide(search)), 'step 5: the cleaned page at 150 % (search-hit.png)').toEqual({ width: 1488, height: 512 });
    expect(pixels(phone(search)), `step 5 on a phone: ${CROPS.searchPhone.file}`).toEqual({
      width: CROPS.searchPhone.width,
      height: CROPS.searchPhone.height,
    });
    const tooWide: string[] = [];
    for (const item of steps(page())) {
      const shown = item.querySelector('.step-picture-phone img') ?? item.querySelector('.step-picture img');
      if (!shown) continue;
      const { width } = pixels(shown);
      if (width > PHONE_PICTURE_MAX_PIXELS) tooWide.push(`${shown.getAttribute('alt')}: ${width} px wide`);
    }
    expect(tooWide, `each picture shown on a phone is at most ${PHONE_PICTURE_MAX_PIXELS} px wide`).toEqual([]);
  });

  it('cuts each tighter picture from its own capture, inside the panel or page it shows, and records it in the manifest', () => {
    const entry = manifestEntry();
    for (const crop of Object.values(CROPS)) {
      const path = join(CAPTURES, crop.file);
      expect(existsSync(path), `${crop.file} is cut from ${crop.from}`).toBe(true);
      const raster = readPng(path);
      expect({ width: raster.width, height: raster.height }, crop.file).toEqual({ width: crop.width, height: crop.height });
      const edge = edgePixels(raster);
      const off = crop.edge
        ? edge.filter((value) => value.slice(0, 3).join() !== crop.edge.join() || value[3] !== 255)
        : edge.filter((value) => Math.min(...value.slice(0, 3)) < 235 || value[3] !== 255);
      expect(off.length, `${crop.file}: its outer 3 rows and columns are ${crop.edge ? `rgb(${crop.edge.join()})` : 'the page’s paper'}`).toBe(0);
      expect(entry, `the manifest names ${crop.file}`).toContain(crop.file);
      expect(entry, `and its size, ${crop.width} x ${crop.height}`).toContain(`${crop.width} x ${crop.height}`);
    }
  });

  it('states every limit section 6 lists, and the README’s, in plain words', () => {
    const limits = text(block(page(), 'limits'));
    const items = Array.from(block(page(), 'limits').querySelectorAll('li')).map((item) => text(item));
    const wanted: [string, RegExp][] = [
      ['it cleans plain colour or grey scans', /plain colour or grey scan/i],
      ['what counts as one: one scanned picture over at least half the page', /at least half the page/i],
      ['the message counts the pages left as they were', /left as (?:it|they) w(?:as|ere)[^.]*(?:message|count)|(?:message|count)[^.]*left as (?:it|they) w(?:as|ere)/i],
      ['pages under 100 dots per inch are left as they were', /100 dots per inch[^.]*left as it was|left as it was[^.]*100 dots per inch/i],
      ['a standard fax is 98 dots per inch', /98 dots per inch/],
      ['a page with notes is cleaned but not straightened', /notes[^.]*cleaned but not straightened/i],
      ['with Straighten alone it is left as it was', /(?:only Straighten|Straighten alone|Straighten the only)[^.]*left as it was/i],
      ['Whiten paper also lightens a photo', /Whiten paper[^.]*lightens a photo/i],
      ['a shape over the scan becomes part of the picture', /part of the (?:cleaned )?picture/i],
      ['Straighten turns up to 15 degrees', /15 degrees/],
      ['nothing under 0.1 degrees or without clear lines', /0\.1 degrees/],
      ['or without clear lines', /clear lines/i],
      ['a page that already has text is skipped', /already has text/i],
      ['other scripts are not built in', /Chinese or Arabic/],
      ['a sideways page reads best upright', /sideways[^.]*upright/i],
      ['the open copy keeps the old scan until Save', /until (?:you )?save/i],
    ];
    const missing = wanted.filter(([, pattern]) => !pattern.test(limits)).map(([name]) => name);
    expect(missing, 'every limit is stated').toEqual([]);
    const fax = items.find((item) => /black-and-white/i.test(item));
    expect(fax, 'a limit for black-and-white scans').toBeDefined();
    expect(fax, 'named as a fax-style scan').toMatch(/fax/i);
    expect(fax, 'it is left as it is: not straightened or whitened').toMatch(/not straightened or whitened|left as it (?:is|was)/i);
    expect(fax, 'its text is still recognized').toMatch(/still recogni[sz]ed/i);
    const languages = items.find((item) => /seven languages/i.test(item)) ?? '';
    const unnamed = LANGUAGES.filter((language) => !languages.includes(language));
    expect(unnamed, 'the seven languages are named in one limit').toEqual([]);
  });

  it("asks section 6's five questions, each answered in two to four sentences", () => {
    const doc = page();
    const questions = Array.from(block(doc, 'questions').querySelectorAll('[data-part="question"]'));
    expect(questions.map((entry) => text(entry.querySelector('h3')))).toEqual(QUESTIONS);
    for (const entry of questions) {
      const count = sentences(text(entry.querySelector('[data-part="answer"]')));
      expect(count, `"${text(entry.querySelector('h3'))}": two to four sentences`).toBeGreaterThanOrEqual(2);
      expect(count).toBeLessThanOrEqual(4);
    }
    expect(question(doc, 'How do I straighten a crooked scan?'), 'the tick that does it').toContain('Straighten');
    expect(question(doc, 'Can I remove the grey background?'), 'the tick that does it').toContain('Whiten paper');
    const searchable = question(doc, 'Does it make the scan searchable?');
    expect(searchable, 'search, select and copy (the dialog’s words)').toMatch(/search[^.]*select[^.]*copy/i);
    expect(question(doc, 'Does it work on photos from a phone?'), 'a photo on a white page counts (README)').toMatch(
      /white page/i,
    );
    const size = question(doc, 'Will the file get smaller?');
    expect(size, 'the measured sizes, whichever way they went (manifest)').toMatch(/from 241,781 bytes to 184,071 bytes/);
    expect(size, 'which way: smaller').toMatch(/smaller/i);
  });

  it('gives what you get with figures from the captures manifest only', () => {
    const got = text(block(page(), 'what-you-get'));
    expect(got, 'the run: from its first size to its saved size').toMatch(/241,781 bytes[^.]*184,071 bytes/);
    expect(got, 'the words it recognized').toMatch(/136 words/);
    const figures = got.match(/\d[\d,.]*\d|\d/g) ?? [];
    const entry = manifestEntry();
    expect(figures.filter((figure) => !entry.includes(figure)), 'every figure is read from the manifest').toEqual([]);
  });

  it('names no other product, never says "free forever", and never calls opening a file uploading', () => {
    const own = ownText(page());
    expect(own.match(OTHER_PRODUCTS)?.[0] ?? null, 'no other product is named on this page').toBeNull();
    const alts = Array.from(page().querySelectorAll('main img')).map((image) => image.getAttribute('alt') ?? '');
    expect(alts.join(' ').match(OTHER_PRODUCTS)?.[0] ?? null, 'nor in a picture description').toBeNull();
    expect(text(page().body)).not.toMatch(/free forever/i);
    // Block by block: textContent glues a heading to the next block without a space.
    const opened = Array.from(page().querySelectorAll('main p, main li, main h1, main h2, main h3, main figcaption'))
      .flatMap((element) => sentenceList(text(element)))
      .filter((sentence) => /\bupload\w*\b[^.]*\b(?:to|into|in) (?:Local PDF Studio|the extension)\b/i.test(sentence));
    expect(opened, 'opening a file in the extension is "open" or "choose"').toEqual([]);
  });

  it('shows the related jobs that are live', () => {
    const links = Array.from(page().querySelectorAll('main [data-block="related"] a')).map((link) =>
      link.getAttribute('href'),
    );
    expect(links).toEqual(relatedLivePages(PAGE).map((entry) => entry.path));
  });

  it('ends with the install button, and gives the version and day it was checked against once, in the footer', () => {
    const doc = page();
    expect(block(doc, 'end').querySelector('[data-install-button="end"]')).not.toBeNull();
    const line = `Version ${site.extension.version}, pages checked on ${formatDay(site.extension.checkedOn)}`;
    expect(text(doc.querySelector('footer'))).toContain(line);
    const versions = text(doc.body).match(new RegExp(site.extension.version.replaceAll('.', '\\.'), 'g')) ?? [];
    expect(versions.length, 'the version is said once on the page').toBe(1);
  });

  it('shows the breadcrumbs Home › its label', () => {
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
    expect(article?.description).toBe(PAGE.description);
    expect(article?.author).toEqual({ '@type': 'Person', name: site.maker.name });
    expect(article?.datePublished).toBe(PAGE.published);
    expect(String(article?.dateModified ?? '') >= String(article?.datePublished), 'modified on or after publishing').toBe(
      true,
    );
    expect(article?.mainEntityOfPage).toBe(absoluteUrl(PAGE.path));
    expect(article?.image).toBe(absoluteUrl(previewImagePath(PAGE.id)));
  });

  for (const position of POSITIONS) {
    it(`sends the install button at ${position} to the store with this page's tag, counted`, () => {
      const install = page().querySelectorAll(`[data-install-button="${position}"]`);
      expect(install.length, `one install button at ${position}`).toBe(1);
      const store = install[0]?.querySelector('[data-state="computer"] a.button');
      expect(text(store)).toBe('Add to Chrome, free');
      expect(store?.getAttribute('href')).toBe(taggedStoreUrl(PAGE.campaign));
      expect(store?.getAttribute('data-umami-event')).toBe('store-click');
      expect(store?.getAttribute('data-umami-event-page')).toBe(PAGE.campaign);
      expect(store?.getAttribute('data-umami-event-position')).toBe(position);
    });
  }

  it('loads the top pictures at once and every other one late, each in AVIF and WebP with a fallback', () => {
    const images = Array.from(page().querySelectorAll('main img'));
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
});

describe('the way to the Clean up a scan page', () => {
  const home = (): Document | null => {
    const file = join(DIST, 'index.html');
    return existsSync(file) ? parseHtml(readFileSync(file, 'utf8')) : null;
  };

  it('is its row in the home page\'s "Pick your job" list, in registry order, with its sentence and sheet', () => {
    const doc = home();
    const rows = Array.from(doc?.querySelectorAll('#jobs li[data-part="job-row"]') ?? []);
    expect(
      rows.map((row) => row.querySelector('a')?.getAttribute('href')),
      'one row per live job page, this one included',
    ).toEqual(liveJobPages().map((job) => job.path));
    const row = rows.find((candidate) => candidate.querySelector(`a[href="${PAGE.path}"]`));
    expect(row, `a row linking ${PAGE.path}`).toBeDefined();
    expect(text(row?.querySelector('a')), "the row's link is the page's label").toBe(PAGE.label);
    expect(text(row), 'the row says what the job gives').toContain(plainText(PAGE.jobRow?.result ?? '(no row sentence)'));
    expect(row?.querySelector('img')?.getAttribute('alt'), 'the row shows the cleaned notice, described').toBe(
      PAGE.jobRow?.sheetAlt,
    );
  });

  it('is the home page\'s "What else it does" item on text recognition', () => {
    const link = home()?.querySelector(`main [data-block="what-else"] a[href="${PAGE.path}"]`);
    expect(text(link), 'the text recognition item links to this page').toMatch(/Text recognition/);
  });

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
