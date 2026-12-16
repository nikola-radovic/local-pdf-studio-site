/**
 * The job page "Compress a PDF for a Canada visa upload" (plan section 6, "4.
 * Compress a PDF for a Canada visa upload"), the first page of a series of
 * upload-limit pages. Global setup has built dist/; these checks read the built
 * HTML, which is also what a visitor with scripts off gets.
 *
 * IRCC's limit is IRCC's fact: its three help answers were read again on 16
 * December 2026 (each "Date modified: 2026-12-14", every quoted sentence still
 * there), and the page links, dates and quotes them, no firmer than they are.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { definition, site, taggedStoreUrl } from '../src/config/site.ts';
import { formatDay } from '../src/lib/dates.ts';
import { absoluteUrl, getPage, liveJobPages, previewImagePath, relatedLivePages } from '../src/lib/registry.ts';
import { plainText } from '../src/lib/words.ts';
import { parseHtml } from './lib/html.ts';
import { DIST, ROOT } from './lib/paths.ts';

const PAGE = getPage('compress-visa-canada');
const FILE = join(DIST, PAGE.path, 'index.html');
const built = existsSync(FILE) ? parseHtml(readFileSync(FILE, 'utf8')) : null;

/** Section 5's nine blocks, in order. Related shows because a related job is live. */
const BLOCKS = ['top', 'in-short', 'steps', 'what-you-get', 'limits', 'why-not', 'questions', 'related', 'end'];
const POSITIONS = ['top', 'steps', 'end'] as const;

/** IRCC's help answers the page quotes, and the day they were read. */
const IRCC = {
  limits: 'https://ircc.canada.ca/english/helpcentre/answer.asp?qnum=1123',
  reduce: 'https://ircc.canada.ca/english/helpcentre/answer.asp?qnum=1213',
  severalFiles: 'https://ircc.canada.ca/english/helpcentre/answer.asp?qnum=1160',
} as const;
const READ_ON = '2026-12-16';
/** The "Date modified" all three answers carried when read (ircc-answers-changed-after-the-page-read-them). */
const CHANGED_ON = '2026-12-14';
/** The department's name as canada.ca writes it, with the short form after it. */
const SPELLED_OUT = 'Immigration, Refugees and Citizenship Canada (IRCC)';

/** The crop cut inside the toast's own edge (MANIFEST.md), in pixels. */
const TOAST_CROP = { width: 710, height: 62 };

/** Products and tools this page must not name or speak for (the request: the safety answer is about this tool only). */
const OTHER_PRODUCTS =
  /\b(?:Adobe|Acrobat|Microsoft|Word document|Excel|Google Docs|Google Drive|Foxit|Smallpdf|iLovePDF|Sejda|PDF24|Preview app|WeTransfer)\b/;
/** Words that would speak for other tools in the safety answer. */
const OTHER_TOOLS = /\b(?:online|other|free|web) (?:tools?|services?|sites?|websites?|compressors?|apps?)\b/i;
/** A paragraph that names the country: IRCC, Canada, or the department's full name. */
const NAMES_COUNTRY = /IRCC|Canada|Immigration, Refugees and Citizenship/;
/** IRCC's figures as the page states them, each traced to ircc.md: its per-file table, its range, its lowest. */
const IRCC_FIGURES = /\b4 MB or 5 MB\b|\bfrom 2 MB to 5 MB\b|\b2 MB, the lowest\b/;
/** The paragraphs this page writes itself, outside the steps and In short (the series rule). */
const OWN_PARAGRAPHS = [
  '[data-block="top"] .lead',
  '[data-block="top"] figcaption',
  '[data-block="what-you-get"] p',
  '[data-block="limits"] li',
  '[data-block="why-not"] p',
  '[data-block="questions"] [data-part="answer"] p',
];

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

/** The compress-visa-canada entry of the captures manifest. */
function manifestEntry(): string {
  const manifest = readFileSync(join(ROOT, 'src/assets/captures/MANIFEST.md'), 'utf8');
  const start = manifest.indexOf('\n## compress-visa-canada\n');
  const end = manifest.indexOf('\n## ', start + 1);
  expect(start, 'the captures manifest has a compress-visa-canada entry').toBeGreaterThan(-1);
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

describe('the Canada visa page in the registry', () => {
  it('is live, with its after sheet for the link preview, its home row, the day it went live and a live related job', () => {
    expect(PAGE.status, 'the page goes live in the registry in the same change').toBe('live');
    expect(PAGE.path).toBe('/compress-pdf-for-canada-visa/');
    expect(PAGE.previewSheet, 'the link preview and the home row show the saved diploma').toBe(
      'src/assets/captures/compress-visa-canada/after-sheet.jpg',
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
    expect(existsSync(file), `npm run previews -- compress-visa-canada makes ${file}`).toBe(true);
    expect(pngSize(file)).toEqual({ width: 1200, height: 630 });
  });
});

describe('the built Canada visa page', () => {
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

  it('gives the result in one sentence of at most 30 words, with 2 MB, and the definition under the button', () => {
    const top = block(page(), 'top');
    const lead = text(top.querySelector('.lead'));
    expect(sentenceList(lead).length, 'the result in one sentence').toBe(1);
    expect(words(lead), 'at most 30 words').toBeLessThanOrEqual(30);
    expect(lead, 'it names the size to pick').toMatch(/\b2 MB\b/);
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

  it('spells IRCC out where it first appears after the headline, as canada.ca writes the name', () => {
    const doc = page();
    const beforeMain = text(doc.querySelector('header'));
    expect(beforeMain, 'the header does not name IRCC').not.toMatch(/\bIRCC\b/);
    const main = doc.querySelector('main')?.cloneNode(true) as Element | undefined;
    main?.querySelectorAll('h1, nav[aria-label="Breadcrumb"]').forEach((element) => element.remove());
    const body = text(main);
    const first = /\bIRCC\b/.exec(body);
    expect(first, 'the page names IRCC').not.toBeNull();
    const at = first?.index ?? 0;
    expect(
      body.slice(Math.max(0, at - 'Immigration, Refugees and Citizenship Canada ('.length), at + 'IRCC)'.length),
      `the first IRCC after the headline reads "${SPELLED_OUT}"`,
    ).toBe(SPELLED_OUT);
    expect(text(doc.querySelector('main [data-block="top"] .lead')), 'it is spelled out in the lead').toContain(
      SPELLED_OUT,
    );
  });

  it('shows the saved scan once beside a size gauge whose coral 2 MB line is the mark', () => {
    const top = block(page(), 'top');
    const figures = Array.from(top.querySelectorAll('figure'));
    expect(figures.length, 'one figure at the top').toBe(1);
    const figure = figures[0];
    const sheets = Array.from(top.querySelectorAll('[data-part="sheet"]'));
    expect(sheets.length, 'one sheet: the page looks the same before and after, so it is shown once').toBe(1);
    expect(pixels(sheets[0]?.querySelector('img')), 'the whole saved page (after-sheet.jpg)').toEqual({ width: 1584, height: 1224 });
    const src = sheets[0]?.querySelector('img')?.getAttribute('src') ?? '';
    expect(src, 'a JPEG sheet falls back to JPEG, not to a PNG several times its size').toMatch(/\.jpe?g(?:\?|$)/);
    const gauge = figure?.querySelector('[data-part="size-gauge"]');
    expect(gauge, 'the size gauge').not.toBeNull();
    const rows = Array.from(gauge?.querySelectorAll('li') ?? []).map((row) => text(row));
    expect(rows, 'the file as opened and as saved, each with its bytes (MANIFEST.md)').toEqual([
      'scan.pdf, as opened 4,972,735 bytes',
      'scan.pdf, as saved 1,496,134 bytes',
    ]);
    const bars = Array.from(gauge?.querySelectorAll('.gauge-bar') ?? []).map((bar) =>
      Number.parseFloat(/width:\s*([\d.]+)%/.exec(bar.getAttribute('style') ?? '')?.[1] ?? 'NaN'),
    );
    expect(bars, 'each bar is its bytes over 5,000,000').toEqual([99.455, 29.923]);
    const mark = figure?.querySelector('[data-part="mark"]');
    expect(mark, 'the 2 MB line is the mark').not.toBeNull();
    expect(text(mark), 'with its label').toBe('2 MB limit');
    expect(mark?.getAttribute('style'), 'at 2,000,000 of 5,000,000 bytes').toContain('left: 40.000%');
    for (const image of Array.from(top.querySelectorAll('img'))) {
      expect(image.getAttribute('loading'), `${image.getAttribute('alt')}: in the first screen, loaded at once`).toBe(
        'eager',
      );
    }
    expect(text(figure?.querySelector('figcaption')), 'the caption gives both sizes').toMatch(
      /4,972,735 bytes to 1,496,134 bytes/,
    );
  });

  it('keeps the message after Save in the captures folder, cut inside its own border, though the top no longer shows it', () => {
    expect(pngSize(join(ROOT, 'src/assets/captures/compress-visa-canada/saved-toast.png'))).toEqual(TOAST_CROP);
  });

  it('answers "in short" in three to five steps and 60 words at most', () => {
    const inShort = block(page(), 'in-short');
    expect(text(inShort)).toMatch(/In short/i);
    const steps = Array.from(inShort.querySelectorAll('ol > li')).map((item) => text(item));
    expect(steps.length, 'three to five numbered steps').toBeGreaterThanOrEqual(3);
    expect(steps.length).toBeLessThanOrEqual(5);
    expect(words(steps.join(' ')), 'the whole answer in 60 words at most').toBeLessThanOrEqual(60);
    const all = steps.join(' ');
    for (const name of ['Compress images', 'Fit under', '2 MB']) expect(all, `it names ${name}`).toContain(name);
  });

  it("gives section 6's route and the README's right-click route, then an install button", () => {
    const steps = block(page(), 'steps');
    const items = Array.from(steps.querySelectorAll('[data-part="step"]'));
    expect(items.length, 'open; Save menu and Compress images; Fit under 2 MB; estimate and save; right-click').toBe(5);
    items.forEach((item, index) => {
      expect(text(item.querySelector('.step-number'))).toBe(String(index + 1));
      expect(sentences(text(item.querySelector('h3'))), `step ${index + 1}: one sentence as the heading`).toBe(1);
      const body = sentences(text(item.querySelector('[data-part="step-body"]')));
      expect(body, `step ${index + 1}: one or two sentences below`).toBeGreaterThanOrEqual(1);
      expect(body).toBeLessThanOrEqual(2);
    });
    expect(text(items[0]), 'step 1: open the PDF, chosen, not uploaded').toMatch(/\bChoose\b/);
    expect(text(items[1]), 'step 2: the Save menu').toContain('Save menu');
    expect(text(items[1]), 'and Compress images').toContain('Compress images');
    expect(text(items[2]), 'step 3: Fit under').toContain('Fit under');
    expect(text(items[2]), 'set to 2 MB, the size for IRCC').toMatch(/2 MB[^.]*IRCC|IRCC[^.]*2 MB/);
    expect(text(items[2]), 'the three sizes, each with its unit').toMatch(/300 KB, 2 MB and 10 MB/);
    expect(text(items[3]), 'step 4: the estimate').toMatch(/estimate/i);
    expect(text(items[3]), 'then Save PDF').toContain('Save PDF');
    const route = text(items[4]);
    expect(route, 'step 5: the right-click route').toMatch(/right-click/i);
    expect(route, "in the README's words: the menu entry").toContain('Fit a PDF for an upload on this page');
    expect(route, 'and the button that puts the file in').toContain('Put it in the upload field');
    expect(steps.querySelector('img'), 'no picture in the steps: they are text only').toBeNull();
    expect(steps.querySelector('[data-install-button="steps"]'), 'an install button after the steps').not.toBeNull();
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

  it("links and dates each IRCC help answer where the page quotes it, read on 16 December 2026", () => {
    const main = page().querySelector('main');
    for (const [name, href] of Object.entries(IRCC)) {
      const links = Array.from(main?.querySelectorAll(`a[href="${href}"]`) ?? []);
      expect(links.length, `IRCC's ${name} answer is linked (${href})`).toBeGreaterThan(0);
      for (const link of links) {
        const holder = link.closest('p, li');
        expect(
          holder?.querySelector(`time[datetime="${READ_ON}"]`),
          `the paragraph that links IRCC's ${name} answer says when it was read`,
        ).not.toBeNull();
      }
    }
    expect(ownText(page()), 'the day is written out').toContain(formatDay(READ_ON));
  });

  it('gives the day IRCC last changed its answers as they say it on the day they were read', () => {
    const answer = block(page(), 'questions').querySelectorAll('[data-part="question"]');
    const limit = Array.from(answer).find((entry) => text(entry.querySelector('h3')) === 'What is IRCC’s size limit?');
    expect(limit?.querySelector(`time[datetime="${CHANGED_ON}"]`), 'the answers’ "Date modified"').not.toBeNull();
    expect(text(limit ?? null)).toContain(`Both were read on ${formatDay(READ_ON)}, and both were last changed on ${formatDay(CHANGED_ON)}.`);
    expect(page().querySelector('main time[datetime="2026-11-30"]'), 'the old date is gone').toBeNull();
  });

  it("says what IRCC's help says about the limit and nothing firmer", () => {
    const doc = page();
    const answer = question(doc, 'What is IRCC’s size limit?');
    expect(answer, 'IRCC gives no single figure').toMatch(/no single figure/);
    expect(answer, 'its table: 4 MB').toMatch(/\b4 MB\b/);
    expect(answer, 'its table: 5 MB').toMatch(/\b5 MB\b/);
    const quoted = Array.from(doc.querySelectorAll('main [data-verbatim]')).map((element) => text(element));
    expect(
      quoted.some((quote) => /Depending on what you’re applying for, the limit can be as low as 2 MB\./.test(quote)),
      'its words "as low as 2 MB", quoted as copied text',
    ).toBe(true);
    const firm = ownText(doc).match(/IRCC[’']s (?:upload |file size |size )?limit (?:is|was) [^.]*\d/);
    expect(firm?.[0] ?? null, 'no sentence states one figure as IRCC’s limit').toBeNull();
  });

  it('names the three sizes, recommends 2 MB, and says what happens when a file cannot reach it', () => {
    const own = ownText(page());
    for (const size of ['300 KB', '2 MB', '10 MB']) expect(own, `the size ${size}`).toContain(size);
    const limits = text(block(page(), 'limits'));
    expect(limits, 'a size out of reach is said so').toMatch(/out of reach/i);
    expect(limits, 'and why').toMatch(/\bwhy\b/i);
    expect(limits, 'a file the right-click route cannot fit is not put in the field').toMatch(/not put in/i);
  });

  it('gives every size range its unit on both figures', () => {
    const own = ownText(page());
    const bare = own.match(/\d[\d,.]*\s*(?:bytes|KB|MB)\s+to\s+\d[\d,.]*(?![\d,.]*\s*(?:bytes|KB|MB))/g) ?? [];
    expect(bare, 'from X unit to Y unit, never "to Y" alone').toEqual([]);
  });

  it('states every limit section 6 lists, and the README’s, in plain words', () => {
    const limits = text(block(page(), 'limits'));
    const wanted: [string, RegExp][] = [
      ['three sizes: 300 KB', /300 KB/],
      ['2 MB', /\b2 MB/],
      ['10 MB', /10 MB/],
      ['counted in thousands of bytes', /thousands of bytes/i],
      ['only photos shrink', /only photos shrink/i],
      ['nothing in a PDF of typed text shrinks', /nothing in a PDF of typed text shrinks/i],
      ['a photo of over 100 million pixels is left as it is', /100 million pixels/],
      ['it says when a size is out of reach', /out of reach/i],
      ['and which part is why', /\bwhy\b/i],
      ['the estimate does not see what Save adds', /estimate does not/i],
      ['look at the result before sending', /before you (?:send|upload)/i],
      ['small print must stay readable', /small print[^.]*readable/i],
      ['the right-click route reads only a size the page ties to the field', /The page states no size/],
      ['and cannot reach some fields', /cannot reach/i],
      ['what the site does after is the site’s', /picked by hand/i],
    ];
    const missing = wanted.filter(([, pattern]) => !pattern.test(limits)).map(([name]) => name);
    expect(missing, 'every limit is stated').toEqual([]);
  });

  it('keeps the README’s conditions on the estimate and on what shrinks (compress-claims-drop-readme-qualifiers)', () => {
    const doc = page();
    // README line 52: the Save menu shows "a live estimate", and the saved size can differ from it.
    expect(PAGE.description, 'the description promises no result before Save and no fit').not.toMatch(
      /see the result|get a PDF that fits/i,
    );
    expect(PAGE.description, 'it says what the menu shows: an estimate').toMatch(/\bestimate\b/);
    expect(PAGE.description.length).toBeLessThanOrEqual(155);
    expect(text(block(doc, 'top').querySelector('.lead')), 'the lead says the size is estimated').toMatch(
      /see an estimate before you save/,
    );
    // README: "only JPEG photos shrink (text, fonts and PNG-like, JBIG2, CCITT and /DeviceCMYK pictures stay as they are".
    const limits = text(block(doc, 'limits'));
    expect(limits, 'only JPEG photos shrink').toMatch(/Only photos shrink, and only JPEG ones\./);
    expect(limits, 'a photo stored like a PNG or in printing colours does not').toMatch(
      /photos stored like a PNG or in printing colours, stay as they are/,
    );
    expect(limits, 'a figure or a plain statement, not "barely"').not.toMatch(/\bbarely\b/i);
  });

  it("asks section 6's four questions and the too-large one, each answered in two to four sentences", () => {
    const questions = Array.from(block(page(), 'questions').querySelectorAll('[data-part="question"]'));
    expect(questions.map((entry) => text(entry.querySelector('h3')))).toEqual([
      'What is IRCC’s size limit?',
      'Will my scan still be readable?',
      'Can I put several documents into one PDF?',
      'Is it safe to compress a passport scan with an online tool?',
      'What if my PDF is still too large for IRCC?',
    ]);
    for (const entry of questions) {
      const count = sentences(text(entry.querySelector('[data-part="answer"]')));
      expect(count, `"${text(entry.querySelector('h3'))}": two to four sentences`).toBeGreaterThanOrEqual(2);
      expect(count).toBeLessThanOrEqual(4);
    }
    const doc = page();
    const several = question(doc, 'Can I put several documents into one PDF?');
    expect(several, 'it merges PDFs into one (README)').toMatch(/merge/i);
    expect(several, "IRCC's words: one file per field").toContain('You can only upload 1 file per field.');
    const readable = question(doc, 'Will my scan still be readable?');
    expect(readable, 'the diploma kept its pixels (manifest)').toMatch(/3168/);
    const tooLarge = question(doc, 'What if my PDF is still too large for IRCC?');
    expect(tooLarge, 'what the extension does about it').toMatch(/out of reach|not put in|says so/i);
  });

  it('answers the safety question about this tool only', () => {
    const answer = question(page(), 'Is it safe to compress a passport scan with an online tool?');
    expect(answer, 'the PDF is opened on this computer, not uploaded').toMatch(/not uploaded/);
    expect(answer.match(OTHER_TOOLS)?.[0] ?? null, 'no claim about other tools').toBeNull();
    expect(answer.match(OTHER_PRODUCTS)?.[0] ?? null, 'no other product named').toBeNull();
  });

  it('gives what you get with figures from the captures manifest only, tied to IRCC', () => {
    const got = text(block(page(), 'what-you-get'));
    expect(got, 'the run: from its first size to its saved size').toMatch(/4,972,735 bytes[^.]*1,496,134 bytes/);
    expect(got, 'tied to what IRCC says').toMatch(/IRCC/);
    const figures = got.match(/\d[\d,.]*\d|\d/g) ?? [];
    const entry = manifestEntry();
    expect(figures.filter((figure) => !entry.includes(figure)), 'every figure is read from the manifest').toEqual([]);
  });

  it('ties every paragraph that names IRCC to a fact read on its pages, so another country’s name would not fit it', () => {
    const doc = page();
    // IRCC's own facts: a link to one of its answers, or its figures as it states
    // them (ircc.md): 4 MB or 5 MB per file by account, and as low as 2 MB. The
    // name alone is none of them, nor is the product's own 2 MB or 5 MB.
    const carriesIrccFact = (element: Element): boolean =>
      element.querySelector('a[href^="https://ircc.canada.ca/"]') !== null || IRCC_FIGURES.test(text(element));
    const swappable = (element: Element): boolean => NAMES_COUNTRY.test(text(element)) && !carriesIrccFact(element);
    const probes = [
      'Look at the result before you send it to IRCC.',
      'A scanned diploma before and after Save, with Fit under set to 2 MB: from 4,972,735 bytes to 1,496,134 bytes, below the lowest figure IRCC’s help gives.',
      'For IRCC, the Save menu estimated “About 1.4 MB, under 2 MB (now 5 MB)”.',
    ];
    for (const sentence of probes) {
      const probe = doc.createElement('p');
      probe.textContent = sentence;
      expect(swappable(probe), `the rule catches a paragraph whose only tie to IRCC is its name: "${sentence}"`).toBe(true);
    }
    const found: string[] = [];
    let tied = 0;
    for (const selector of OWN_PARAGRAPHS) {
      for (const element of Array.from(doc.querySelectorAll(`main ${selector}`))) {
        if (element.closest('[data-install-button]')) continue;
        if (swappable(element)) found.push(text(element));
        if (carriesIrccFact(element)) tied += 1;
      }
    }
    expect(found, 'each paragraph that names IRCC links its answer or gives its figures as it states them').toEqual([]);
    expect(tied, 'IRCC’s facts carry the lead, What you get, two limits, the why-not answer and three questions').toBeGreaterThanOrEqual(8);
  });

  it('names no other product, never says "free forever", and never calls opening a file uploading', () => {
    const own = ownText(page());
    expect(own.match(OTHER_PRODUCTS)?.[0] ?? null, 'no other product is named on this page').toBeNull();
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

describe('the way to the Canada visa page', () => {
  it('is its card in the home page\'s "Pick your job" list, in registry order, with its sentence and icon', () => {
    const home = join(DIST, 'index.html');
    const doc = existsSync(home) ? parseHtml(readFileSync(home, 'utf8')) : null;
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
