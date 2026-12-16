/**
 * The job page "Remove personal information from a PDF" (plan section 6, "6.
 * Remove personal information from a PDF"). Global setup has built dist/; these
 * checks read the built HTML, which is also what a visitor with scripts off gets.
 *
 * Every sentence about the product traces to the extension's README (version
 * 1.6.1, "Check before sharing", its limits, and "Find personal data") or to the
 * remove-personal-info entry of the captures manifest, and every figure to the
 * manifest. No other product is named.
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

const PAGE = getPage('remove-personal-info');
const REDACT = getPage('redact');
const FILE = join(DIST, PAGE.path, 'index.html');
const source = existsSync(FILE) ? readFileSync(FILE, 'utf8') : null;
const built = source === null ? null : parseHtml(source);

/** Section 5's nine blocks, in order. Related shows because a related job is live. */
const BLOCKS = ['top', 'in-short', 'steps', 'what-you-get', 'limits', 'why-not', 'questions', 'related', 'end'];
const POSITIONS = ['top', 'steps', 'end'] as const;

/** Section 6's questions, in its words and order. */
const QUESTIONS = [
  'How do I remove the author’s name?',
  'How do I clear the details in a PDF’s properties?',
  'Can someone read the text under a black box?',
  'What else can a PDF carry that I cannot see?',
  'Does it change my original?',
];

const CAPTURES = join(ROOT, 'src/assets/captures/remove-personal-info');
/**
 * The cuts made from their own 2x captures (MANIFEST.md, remove-personal-info),
 * each inside the dialog or toast it shows, so its outer 3 rows and columns are
 * white. The two list cuts end inside the rows, whose horizontal borders cross
 * their right edge: there, no vertical line (a run over 6 px down a column).
 */
const CROPS = {
  listHead: { file: 'check-list-head.png', from: 'check-list.png', width: 888, height: 448, openRight: true },
  listRows: { file: 'check-list-rows.png', from: 'check-list.png', width: 872, height: 636, openRight: true },
  authorBefore: { file: 'properties-author-before.png', from: 'properties-before.png', width: 546, height: 178, openRight: false },
  authorAfter: { file: 'properties-author-after.png', from: 'properties-after.png', width: 546, height: 178, openRight: false },
  saved: { file: 'saved-message-cut.png', from: 'saved-message.png', width: 744, height: 132, openRight: false },
} as const;

/** Products and tools this page must not name (the request: no other product on this page). */
const OTHER_PRODUCTS =
  /\b(?:Adobe|Acrobat|Microsoft|Word document|Excel|Google|Apple|Preview app|Foxit|Nitro|PDFelement|Smallpdf|iLovePDF|Sejda|PDF24|ExifTool|Photoshop|LibreOffice)\b/;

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

/** The page's own text, one element at a time: blocks join without a space in `textContent`. */
function ownParagraphs(doc: Document): string[] {
  const main = doc.querySelector('main')?.cloneNode(true) as Element | undefined;
  main?.querySelectorAll('[data-install-button], [data-block="end"], [data-block="related"]').forEach((element) =>
    element.remove(),
  );
  return Array.from(main?.querySelectorAll('p, li, h1, h2, h3, figcaption') ?? [])
    .filter((element) => !element.querySelector('p, li, h1, h2, h3, figcaption'))
    .map((element) => text(element));
}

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

const isWhite = (value: number[]): boolean => value.slice(0, 3).join() === '255,255,255' && value[3] === 255;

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

/** The longest run of off-white pixels down any of the outer 3 columns on the right. */
function rightColumnRun(raster: Raster): number {
  let best = 0;
  for (let column = 0; column < 3; column += 1) {
    let run = 0;
    for (let y = 0; y < raster.height; y += 1) {
      run = isWhite(raster.pixel(raster.width - 1 - column, y)) ? 0 : run + 1;
      best = Math.max(best, run);
    }
  }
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

/** The remove-personal-info entry of the captures manifest. */
function manifestEntry(): string {
  const manifest = readFileSync(join(ROOT, 'src/assets/captures/MANIFEST.md'), 'utf8');
  const start = manifest.indexOf('\n## remove-personal-info\n');
  const end = manifest.indexOf('\n## ', start + 1);
  expect(start, 'the captures manifest has a remove-personal-info entry').toBeGreaterThan(-1);
  return manifest.slice(start, end);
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

describe('the Remove personal information page in the registry', () => {
  it('is live, with its after sheet for the link preview, its home row, the day it went live and a live related job', () => {
    expect(PAGE.status, 'the page goes live in the registry in the same change').toBe('live');
    expect(PAGE.path).toBe('/remove-personal-information-from-pdf/');
    expect(PAGE.previewSheet, 'the link preview and the home row show the clean copy’s page').toBe(
      'src/assets/captures/remove-personal-info/full-after-sheet.png',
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
    expect(existsSync(file), `npm run previews -- remove-personal-info makes ${file}`).toBe(true);
    expect(pngSize(file)).toEqual({ width: 1200, height: 630 });
  });
});

describe('the built Remove personal information page', () => {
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
    expect(sentenceList(lead)[0] ?? '', 'the result: a clean copy').toMatch(/clean copy/i);
    expect(sentenceList(lead)[0] ?? '', 'without the author’s name').toMatch(/author/i);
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

  it('shows the page it read beside what the file carried, each row left out or kept, with the coral arrow between', () => {
    const top = block(page(), 'top');
    const figures = Array.from(top.querySelectorAll('figure'));
    expect(figures.length, 'one top figure').toBe(1);
    const figure = figures[0];
    expect(figure?.getAttribute('data-part')).toBe('inside-file');
    const sheets = Array.from(figure?.querySelectorAll('[data-part="sheet"]') ?? []);
    expect(sheets.length, 'one sheet: the proposal as opened').toBe(1);
    expect(pixels(sheets[0]?.querySelector('img')), 'the whole page (full-before-sheet.png)').toEqual({
      width: 1224,
      height: 1584,
    });
    expect(sheets[0]?.querySelector('[data-part="mark"]'), 'no mark on the sheet: what changed is not on it').toBeNull();
    const rows = Array.from(figure?.querySelectorAll('.inside-row') ?? []).map((row) => ({
      what: text(row.querySelector('.inside-name')),
      value: text(row.querySelector('.inside-value')),
      state: text(row.querySelector('.inside-state')),
    }));
    expect(rows, 'the list’s rows as Check before sharing showed them, and the attached file (manifest)').toEqual([
      { what: 'Text under a box', value: 'Our cost on this job is $8,750, a margin of 26 percent.', state: 'Left out' },
      { what: 'Author', value: 'Dana Whitfield', state: 'Left out' },
      { what: 'Five more properties', value: 'Title, Subject, Keywords, Creator, Created', state: 'Left out' },
      { what: 'Note by Dana Whitfield', value: 'Take the cost line out before this goes to the client.', state: 'Left out' },
      { what: 'Attached file', value: 'cost-notes.txt', state: 'Left out' },
      { what: 'Form field', value: 'approved_by: Jordan Ellis', state: 'Kept' },
      { what: 'Email address', value: 'dana.whitfield@lindqvist-design.example', state: 'Kept' },
      { what: 'Phone number', value: '(212) 555-0142', state: 'Kept' },
    ]);
    for (const row of Array.from(figure?.querySelectorAll('.inside-row') ?? [])) {
      expect(text(row), 'the item and its state read apart, not run together').toMatch(/ (?:Left out|Kept)$/);
    }
    const marks = Array.from(figure?.querySelectorAll('[data-part="mark"]') ?? []);
    expect(marks.length, 'one mark: the arrow from the file to the clean copy').toBe(1);
    expect(marks[0]?.closest('.inside-head'), 'in the list’s head').not.toBeNull();
    expect(text(marks[0]), 'with its label for screen readers').not.toBe('');
    for (const image of Array.from(figure?.querySelectorAll('img') ?? [])) {
      expect(image.getAttribute('loading'), `${image.getAttribute('alt')}: in the first screen, loaded at once`).toBe('eager');
    }
    const caption = text(figure?.querySelector(':scope > figcaption'));
    expect(caption, 'the caption names the control').toContain('Check before sharing');
    expect(caption, 'and what the list counted (manifest)').toMatch(/11 found/);
  });

  it('says near the top that personal data is found by pattern, not names or postal addresses, so the reader reads the page', () => {
    const doc = page();
    const near = [block(doc, 'top'), block(doc, 'in-short')]
      .flatMap((element) => Array.from(element.querySelectorAll('p, li, figcaption')))
      .map((element) => text(element));
    const said = near.find((entry) => /pattern/i.test(entry)) ?? '';
    expect(said, 'one sentence in the top or In short says personal data is found by pattern').not.toBe('');
    for (const kind of ['email addresses', 'phone numbers', 'card numbers', 'IBANs']) {
      expect(said, `it names ${kind}`).toContain(kind);
    }
    expect(said, 'and says names and postal addresses are not found').toMatch(/not[^.]*names[^.]*postal addresses/i);
    expect(said, 'so the reader still reads the page').toMatch(/read the page/i);
  });

  it('spells IBAN out the first time it appears on the page', () => {
    const own = ownParagraphs(page()).join(' ');
    const first = own.search(/\bIBANs?\b/);
    expect(first, 'the page names IBANs').toBeGreaterThan(-1);
    expect(own.slice(first), 'its first use: "IBANs (international bank account numbers)"').toMatch(
      /^IBANs? \(international bank account numbers?\)/,
    );
  });

  it('answers "in short" in three to five steps and 60 words at most', () => {
    const inShort = block(page(), 'in-short');
    expect(text(inShort)).toMatch(/In short/i);
    const items = Array.from(inShort.querySelectorAll('ol > li')).map((item) => text(item));
    expect(items.length, 'three to five numbered steps').toBeGreaterThanOrEqual(3);
    expect(items.length).toBeLessThanOrEqual(5);
    expect(words(items.join(' ')), 'the whole answer in 60 words at most').toBeLessThanOrEqual(60);
    const all = items.join(' ');
    for (const name of ['Document tools', 'Check before sharing', 'Save clean copy']) {
      expect(all, `it names ${name}`).toContain(name);
    }
  });

  it("gives section 6's five steps, then an install button", () => {
    const items = steps(page());
    expect(items.length, 'open; Check before sharing; read the list; tick what should go; Save clean copy').toBe(5);
    items.forEach((item, index) => {
      expect(text(item.querySelector('.step-number'))).toBe(String(index + 1));
      expect(sentences(text(item.querySelector('h3'))), `step ${index + 1}: one sentence as the heading`).toBe(1);
      const body = sentences(text(item.querySelector('[data-part="step-body"]')));
      expect(body, `step ${index + 1}: one or two sentences below`).toBeGreaterThanOrEqual(1);
      expect(body).toBeLessThanOrEqual(2);
    });
    const [open, check, read, tick, save] = items.map((item) => text(item));
    expect(open, 'step 1: open the PDF, chosen, not uploaded').toMatch(/\bChoose\b/);
    expect(open).toMatch(/not uploaded/);
    expect(check, 'step 2: Check before sharing').toContain('Check before sharing');
    expect(check, 'in the Document tools menu (manifest)').toContain('Document tools');
    expect(read, 'step 3: each row names its page or the whole file (README)').toContain('Whole file');
    expect(read, 'and what arrives ticked').toMatch(/ticked/i);
    expect(tick, 'step 4: the dialog’s own words (manifest)').toContain('Untick anything you want to keep');
    expect(save, 'step 5: Save clean copy').toContain('Save clean copy');
    expect(save, 'a new file, named as the README gives it').toContain('<name>-clean.pdf');
    expect(items[4]?.querySelector('img') ?? null, 'step 5 has no picture: the steps are text only').toBeNull();
    expect(save, 'and the open document stays as it is').toMatch(/open document[^.]*(?:stays as it is|does not change)/i);
    expect(block(page(), 'steps').querySelector('[data-install-button="steps"]'), 'an install button after the steps').not.toBeNull();
  });

  it('steps are text only: no step has a picture, and each keeps its number, heading and text', () => {
    const items = Array.from(block(page(), 'steps').querySelectorAll('[data-part="step"]'));
    expect(items.length).toBe(5);
    items.forEach((item, index) => {
      expect(item.querySelector('img, picture, figure'), `step ${index + 1} has no picture`).toBeNull();
      expect(text(item.querySelector('.step-number')), `step ${index + 1}: its number`).toBe(String(index + 1));
      expect(text(item.querySelector('h3')), `step ${index + 1}: its heading, with the number for screen readers`).toMatch(
        new RegExp(`^Step ${index + 1}: \\S`),
      );
      expect(text(item.querySelector('[data-part="step-body"]')), `step ${index + 1}: its text`).not.toBe('');
    });
  });

  it('cuts each picture from its own capture, inside the dialog or toast it shows, and records it in the manifest', () => {
    const entry = manifestEntry();
    for (const crop of Object.values(CROPS)) {
      const path = join(CAPTURES, crop.file);
      expect(existsSync(path), `${crop.file} is cut from ${crop.from}`).toBe(true);
      const raster = readPng(path);
      expect({ width: raster.width, height: raster.height }, crop.file).toEqual({ width: crop.width, height: crop.height });
      const off = offEdges(raster);
      expect({ top: off.top, bottom: off.bottom, left: off.left }, `${crop.file}: its outer 3 rows and left columns are white`).toEqual({
        top: 0,
        bottom: 0,
        left: 0,
      });
      if (crop.openRight) {
        expect(rightColumnRun(raster), `${crop.file}: only rows' horizontal borders cross its right edge`).toBeLessThanOrEqual(6);
      } else {
        expect(off.right, `${crop.file}: its outer 3 right columns are white`).toBe(0);
      }
      expect(entry, `the manifest names ${crop.file}`).toContain(crop.file);
      expect(entry, `and its size, ${crop.width} x ${crop.height}`).toContain(`${crop.width} x ${crop.height}`);
    }
  });

  it('states every limit section 6 lists, and the README’s, in plain words', () => {
    const limits = text(block(page(), 'limits'));
    const wanted: [string, RegExp][] = [
      ['the clean copy is a new file', /new file/i],
      ['named <name>-clean.pdf', /-clean\.pdf/],
      ['the original is untouched', /(?:open document|original)[^.]*(?:stays as it is|untouched|does not change)/i],
      ['personal data is found by its pattern', /by (?:its |their )?pattern/i],
      ['the four kinds it finds', /email addresses, phone numbers, IBANs and card numbers/],
      ['not every form of them', /not find every form/i],
      ['names, postal addresses and identity numbers are not looked for', /names, postal addresses (?:and|or) identity numbers/i],
      ['so read the page', /read the page/i],
      ['part of a found datum can stay outside its box, so look at the copy', /outside its (?:black )?box[^.]*look/i],
      ['details on a single page or picture are not listed', /single page or picture/i],
      ['a picture over text is not read as a box', /picture/i],
      ['nor one you can see through', /see through/i],
      ['nor a pattern or a gradient', /gradient/i],
      ['text hidden other ways is not listed', /white on white/i],
      ['a scanned page needs its text recognized first', /Recognize text/],
      ['an attached file is left out of every copy', /attached file[^.]*every (?:saved )?copy|every (?:saved )?copy[^.]*attached file/i],
      ['Save PDF alone keeps the properties and notes', /Save PDF[^.]*keeps the properties and notes/],
      ['some rows come with no tick box, and the copy keeps them', /no tick box[^.]*copy keeps/],
      ['some scripts are not counted and stay in the copy', /script[^.]*not counted[^.]*stays? in the copy/i],
    ];
    const missing = wanted.filter(([, pattern]) => !pattern.test(limits)).map(([name]) => name);
    expect(missing, 'every limit is stated').toEqual([]);
  });

  it('credits each reading to the run that made it (remove-top-list-and-answers-outrun-the-full-proposal-run)', () => {
    const doc = page();
    const caption = text(block(doc, 'top').querySelector('figure > figcaption'));
    // The rows put Author before Title and the attached file mid-list: they are not in the list's order.
    expect(caption, 'the caption claims no order for the drawn rows').not.toMatch(/\border\b/i);
    expect(caption, 'it names the attached file as the list’s foot gave it (manifest), no word glued to the control').toContain(
      'what Check before sharing listed, 11 found, and the attached file its foot names.',
    );
    // Properties and metadata was opened on the shorter garden-proposal.pdf only (MANIFEST.md); the full run never opened it.
    const sentencesWith = (answer: string, pattern: RegExp) =>
      answer.split(/(?<=\.)\s+/).filter((sentence) => pattern.test(sentence));
    const author = sentencesWith(question(doc, QUESTIONS[0] ?? ''), /Not set/);
    const count = sentencesWith(question(doc, QUESTIONS[1] ?? ''), /six fields/);
    for (const sentence of [...author, ...count]) {
      expect(sentence, 'read on the shorter copy, not on the proposal above').toMatch(/shorter copy of the same proposal/);
      expect(sentence).not.toMatch(/proposal above|on the proposal it/);
    }
    expect(author.length + count.length, 'both readings are still given').toBe(2);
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
    const author = question(doc, QUESTIONS[0] ?? '');
    expect(author, 'the run’s Author, before and after (manifest)').toMatch(/Dana Whitfield[^.]*Not set|Not set[^.]*Dana Whitfield/);
    expect(author).toContain('Save clean copy');
    const details = question(doc, QUESTIONS[1] ?? '');
    expect(details, 'where to read them (manifest)').toContain('Properties and metadata');
    expect(details, 'the clean copy carries none (manifest)').toMatch(/no properties at all/i);
    const box = question(doc, QUESTIONS[2] ?? '');
    expect(box, 'a box only painted over leaves the text to a copy or a search').toMatch(/cop(?:y|ied)|search/i);
    expect(box, 'Save clean copy cuts it').toContain('Save clean copy');
    const other = question(doc, QUESTIONS[3] ?? '');
    for (const thing of ['comments', 'form fields', 'attached files', 'scripts']) {
      expect(other, `the README's list: ${thing}`).toContain(thing);
    }
    const original = question(doc, QUESTIONS[4] ?? '');
    expect(original, 'no: the copy is a new file').toMatch(/^No\b/);
    expect(original).toContain('-clean.pdf');
    expect(original, 'the seed was the same file afterwards (manifest)').toMatch(/same file/i);
  });

  it('gives what you get with figures from the captures manifest only', () => {
    const got = text(block(page(), 'what-you-get'));
    expect(got, 'the run: from the seed’s size to the clean copy’s').toMatch(/5,293 bytes[^.]*2,464 bytes/);
    const figures = got.match(/\d[\d,.]*\d|\d/g) ?? [];
    const entry = manifestEntry();
    expect(figures.filter((figure) => !entry.includes(figure)), 'every figure is read from the manifest').toEqual([]);
  });

  it('and the Redact page each say when the other is the right one, and link to it', () => {
    const own = page().querySelector('main')?.cloneNode(true) as Element | undefined;
    own?.querySelector('[data-block="related"]')?.remove();
    const toRedact = own?.querySelector(`a[href="${REDACT.path}"]`);
    expect(toRedact ?? null, 'this page links Redact in its own text, not only under Related').not.toBeNull();
    // A limit that points to the other page is a card linked to it (the owner, 15 December 2026): the card's text says when.
    expect(text(toRedact?.closest('li')?.querySelector('.card-text') ?? toRedact?.closest('p')), 'in a sentence saying when Redact is the right one').toMatch(/Redact/);
    const redactFile = join(DIST, REDACT.path, 'index.html');
    const redact = existsSync(redactFile) ? parseHtml(readFileSync(redactFile, 'utf8')) : null;
    const theirs = redact?.querySelector('main')?.cloneNode(true) as Element | undefined;
    theirs?.querySelector('[data-block="related"]')?.remove();
    const toHere = theirs?.querySelector(`a[href="${PAGE.path}"]`) ?? null;
    expect(toHere, 'the Redact page links this page in its own text, not only under Related').not.toBeNull();
    expect(text(toHere?.closest('li')?.querySelector('.card-text') ?? toHere?.closest('p')), 'in a sentence saying when this page is the right one').toMatch(/propert/i);
  });

  it('names no other product, never says "free forever", and never calls opening a file uploading', () => {
    const own = ownParagraphs(page()).join(' ');
    expect(own.match(OTHER_PRODUCTS)?.[0] ?? null, 'no other product is named on this page').toBeNull();
    const alts = Array.from(page().querySelectorAll('main img')).map((image) => image.getAttribute('alt') ?? '');
    expect(alts.join(' ').match(OTHER_PRODUCTS)?.[0] ?? null, 'nor in a picture description').toBeNull();
    expect(text(page().body)).not.toMatch(/free forever/i);
    const opened = ownParagraphs(page())
      .flatMap((paragraph) => sentenceList(paragraph))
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

describe('the way to the Remove personal information page', () => {
  const home = (): Document | null => {
    const file = join(DIST, 'index.html');
    return existsSync(file) ? parseHtml(readFileSync(file, 'utf8')) : null;
  };

  it('is its card in the home page\'s "Pick your job" list, in registry order, with its sentence and icon', () => {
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
    expect(row?.querySelector('img'), 'a job card shows no sheet picture').toBeNull();
    expect(row?.querySelector('svg[data-icon]')?.getAttribute('data-icon'), "the card shows this job's icon").toBe(
      PAGE.jobRow?.icon,
    );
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
