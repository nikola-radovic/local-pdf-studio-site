/**
 * The job page "Fill PDF forms from a spreadsheet" (plan section 6, "1. Fill
 * PDF forms from a spreadsheet"), the job page template's second page. Global
 * setup has built dist/; these checks read the built HTML, which is also what
 * a visitor with scripts off gets.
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

const PAGE = getPage('fill-from-excel');
const FILE = join(DIST, PAGE.path, 'index.html');
const built = existsSync(FILE) ? parseHtml(readFileSync(FILE, 'utf8')) : null;

/** Section 5's nine blocks, in order. Related shows because a related job is live. */
const BLOCKS = ['top', 'in-short', 'steps', 'what-you-get', 'limits', 'why-not', 'questions', 'related', 'end'];
const POSITIONS = ['top', 'steps', 'end'] as const;
/** Microsoft's and Google's help pages, read on this day; step 1 links and dates them. */
const READ_ON = '2026-12-09';
const MICROSOFT = 'https://support.microsoft.com/';
const GOOGLE = 'https://support.google.com/';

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

function manifestEntry(): string {
  const manifest = readFileSync(join(ROOT, 'src/assets/captures/MANIFEST.md'), 'utf8');
  const start = manifest.indexOf('\n## fill-from-excel\n');
  const end = manifest.indexOf('\n## ', start + 1);
  expect(start, 'the captures manifest has a fill-from-excel entry').toBeGreaterThan(-1);
  return manifest.slice(start, end);
}

/** The seed list the captures were filled from: its column names, then its rows (no quoted cells in it). */
function seedCsv(): { header: string[]; rows: string[][] } {
  const lines = readFileSync(join(ROOT, 'scripts/seeds/tenants.csv'), 'utf8').trim().split(/\r?\n/);
  const [header, ...rows] = lines.map((line) => line.split(','));
  return { header: header ?? [], rows };
}

describe('the spreadsheet page in the registry', () => {
  it('is live, with its after sheet for the link preview, its home row and the day it went live', () => {
    expect(PAGE.status, 'the page goes live in the registry in the same change').toBe('live');
    expect(PAGE.previewSheet, 'the link preview and the home row show the filled key receipt').toBe(
      'src/assets/captures/fill-from-excel/after-sheet.png',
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
    expect(existsSync(file), `npm run previews -- fill-from-excel makes ${file}`).toBe(true);
    expect(pngSize(file)).toEqual({ width: 1200, height: 630 });
  });
});

describe('the built spreadsheet page', () => {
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

  it('says in the lead that it reads CSV, not an Excel file, and gives privacy the second line', () => {
    const top = block(page(), 'top');
    expect(text(top.querySelector('h1'))).toBe(PAGE.headline);
    const lead = sentenceList(text(top.querySelector('.lead')));
    expect(lead.length, 'the result, then at most a short privacy line').toBeGreaterThanOrEqual(1);
    expect(lead.length).toBeLessThanOrEqual(2);
    const [result = '', privacy] = lead;
    expect(result, 'the first sentence names CSV').toMatch(/\bCSV\b/);
    expect(result, 'and spells it out where it first appears').toMatch(/comma-separated values/i);
    expect(result, 'and says an Excel file is not what it reads').toMatch(/\bnot\b[^.]*\bExcel\b/);
    expect(result, 'the job leads: no privacy words in the first sentence').not.toMatch(
      /upload|offline|your computer|privat/i,
    );
    if (privacy !== undefined) {
      expect(privacy, 'the second sentence is the privacy line').toMatch(/upload|offline|your computer/i);
    }
    expect(text(top.querySelector('.lead')), 'the definition sits under the button, not in the lead').not.toContain(
      definition,
    );
    const button = top.querySelector('[data-install-button="top"]');
    expect(button, 'the install button sits in the top block').not.toBeNull();
    const definitionLine = Array.from(top.querySelectorAll('p.caption')).find((p) => text(p) === definition) ?? null;
    expect(text(definitionLine), 'the one sentence that defines the product').toBe(definition);
    expect(
      Boolean(button && definitionLine && button.compareDocumentPosition(definitionLine) & 4),
      'the definition follows the button',
    ).toBe(true);
  });

  it('shows the list as a real table of its three rows, and under it the three receipts it filled, each with its arrow and file name', () => {
    const figure = block(page(), 'top').querySelector('figure');
    expect(figure, 'the top holds a figure').not.toBeNull();
    const table = figure?.querySelector('table');
    expect(table, 'the spreadsheet is an HTML table, so its text can be read and copied').not.toBeNull();
    const { header, rows } = seedCsv();
    const headings = Array.from(table?.querySelectorAll('thead th') ?? []).map((cell) => text(cell));
    expect(headings.slice(-header.length), "the table's header row is the list's column names").toEqual(header);
    const bodyRows = Array.from(table?.querySelectorAll('tbody tr') ?? []);
    expect(bodyRows.length, 'three rows, as in tenants.csv').toBe(rows.length);
    bodyRows.forEach((row, index) => {
      const cells = Array.from(row.querySelectorAll('td')).map((cell) => text(cell));
      expect(cells, `row ${index + 2} holds the list's cells, a blank one included`).toEqual(rows[index]);
    });
    const items = Array.from(figure?.querySelectorAll('.receipt-list > li') ?? []);
    expect(items.length, 'three filled receipts, one per row').toBe(rows.length);
    items.forEach((item, index) => {
      const row = rows[index] ?? [];
      const receipt = item.querySelector('[role="img"]');
      expect(receipt?.getAttribute('aria-label') ?? '', `receipt ${index + 1} is described with its row's name`).toContain(row[0] ?? '(no name)');
      const boxes = Array.from(receipt?.querySelectorAll('.receipt-box') ?? []).map((box) => text(box));
      expect(boxes, `receipt ${index + 1}'s boxes hold its row's text cells`).toEqual(row.slice(0, 4));
      const ticked = receipt?.querySelector('.receipt-check svg') !== null;
      expect(ticked, `receipt ${index + 1}'s box is ticked only when its Parking fob cell reads Yes`).toBe(row[4] === 'Yes');
      expect(text(item.querySelector('.receipt-name')), 'each named by its file').toBe(`key-receipt row ${index + 2}.pdf`);
      const arrow = item.querySelector('[data-part="mark"]');
      expect(arrow, 'a coral arrow from the list to each receipt').not.toBeNull();
      expect(text(arrow), 'with a label for the mark').not.toBe('');
    });
    expect(figure?.querySelector('img'), 'the receipts are drawn, not pictures').toBeNull();
  });

  it('answers "in short" in three to five steps and 60 words at most', () => {
    const inShort = block(page(), 'in-short');
    expect(text(inShort)).toMatch(/In short/i);
    const steps = Array.from(inShort.querySelectorAll('ol > li')).map((item) => text(item));
    expect(steps.length, 'three to five numbered steps').toBeGreaterThanOrEqual(3);
    expect(steps.length).toBeLessThanOrEqual(5);
    expect(words(steps.join(' ')), 'the whole answer in 60 words at most').toBeLessThanOrEqual(60);
  });

  it('explains CSV and UTF-8 in plain words where each first appears', () => {
    const main = text(page().querySelector('main'));
    const csv = /\bCSV\b/.exec(main);
    expect(csv, 'the page says CSV').not.toBeNull();
    const aroundCsv = main.slice(Math.max(0, (csv?.index ?? 0) - 30), (csv?.index ?? 0) + 40);
    expect(aroundCsv, 'CSV is spelled out at its first use').toMatch(/comma-separated values/i);
    const utf = /\bUTF-8\b/.exec(main);
    expect(utf, 'the page says UTF-8').not.toBeNull();
    const afterUtf = main.slice((utf?.index ?? 0) + 'UTF-8'.length);
    expect(afterUtf, 'UTF-8 is explained in brackets at its first use').toMatch(/^ \([a-z][^)]{10,}\)/);
  });

  it('gives five steps, each a one-sentence heading and one or two sentences, then an install button', () => {
    const steps = block(page(), 'steps');
    const items = Array.from(steps.querySelectorAll('[data-part="step"]'));
    expect(items.length, 'save as CSV, open, match, pick a folder, one PDF per row').toBe(5);
    items.forEach((item, index) => {
      expect(text(item.querySelector('.step-number'))).toBe(String(index + 1));
      expect(sentences(text(item.querySelector('h3'))), `step ${index + 1}: one sentence as the heading`).toBe(1);
      const body = sentences(text(item.querySelector('[data-part="step-body"]')));
      expect(body, `step ${index + 1}: one or two sentences below`).toBeGreaterThanOrEqual(1);
      expect(body).toBeLessThanOrEqual(2);
    });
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

  it("tells how to save CSV in Excel and in Google Sheets, one line each, linked and dated to the vendor's help", () => {
    const first = block(page(), 'steps').querySelector('[data-part="step"] [data-part="step-body"]');
    const lines = Array.from(first?.querySelectorAll(':scope > p') ?? []);
    expect(lines.length, 'one line for Excel, one for Google Sheets').toBe(2);
    const [excel, sheets] = lines;
    expect(text(excel)).toMatch(/\bExcel\b/);
    expect(excel?.querySelector(`a[href^="${MICROSOFT}"]`), "the Excel line links Microsoft's help").not.toBeNull();
    expect(excel?.querySelector(`time[datetime="${READ_ON}"]`), 'and dates it').not.toBeNull();
    const format = Array.from(excel?.querySelectorAll('strong[translate="no"]') ?? []).map((element) => text(element));
    expect(format, "Excel's format name is a control name").toContain('CSV UTF-8 (Comma delimited)');
    expect(text(sheets)).toMatch(/\bGoogle Sheets\b/);
    expect(sheets?.querySelector(`a[href^="${GOOGLE}"]`), "the Google Sheets line links Google's help").not.toBeNull();
    expect(sheets?.querySelector(`time[datetime="${READ_ON}"]`), 'and dates it').not.toBeNull();
  });

  it('says nothing about Microsoft or Google that is not linked and dated to their own page', () => {
    const doc = page();
    const claims = Array.from(doc.querySelectorAll('main p, main li, main figcaption, main td'));
    const wrong: string[] = [];
    for (const claim of claims) {
      const said = text(claim);
      if (/Microsoft|Save As|Comma delimited/.test(said)) {
        if (!claim.querySelector(`a[href^="${MICROSOFT}"]`) || !claim.querySelector(`time[datetime="${READ_ON}"]`)) {
          wrong.push(`Microsoft, not linked and dated: "${said}"`);
        }
      }
      if (/Google’s|Google's|Comma Separated Values/.test(said)) {
        if (!claim.querySelector(`a[href^="${GOOGLE}"]`) || !claim.querySelector(`time[datetime="${READ_ON}"]`)) {
          wrong.push(`Google, not linked and dated: "${said}"`);
        }
      }
    }
    expect(wrong).toEqual([]);
  });

  it('states every limit section 6 lists', () => {
    const limits = text(block(page(), 'limits'));
    const wanted: [string, RegExp][] = [
      ['it reads CSV', /\bCSV\b/],
      ['not an Excel workbook (.xlsx)', /\.xlsx/],
      ['the CSV must be UTF-8', /UTF-8/],
      ['the form needs fields to type in', /fields/i],
      ['a printed form goes to Fill and sign', /Fill and sign/],
      ['a column is chosen by itself only with exactly the field’s name', /exactly/i],
      ['a check box needs the form’s exact value', /check box/i],
      ['letters outside Western European show as "?"', /Western European/i],
      ['shown as a question mark', /[“"]\?[”"]/],
      ['the first 200 columns', /200 columns/],
    ];
    const missing = wanted.filter(([, pattern]) => !pattern.test(limits)).map(([name]) => name);
    expect(missing, 'every limit is stated in plain words').toEqual([]);
  });

  it('asks the five questions of section 6, each answered in two to four sentences', () => {
    const questions = Array.from(block(page(), 'questions').querySelectorAll('[data-part="question"]'));
    expect(questions.map((question) => text(question.querySelector('h3')))).toEqual([
      'Can it read an Excel file directly?',
      'Does it work with Google Sheets?',
      'My form has no fields to type in.',
      'Where do the files go, and is anything replaced?',
      'Do the filled PDFs stay fillable?',
    ]);
    for (const question of questions) {
      const answer = sentences(text(question.querySelector('[data-part="answer"]')));
      expect(answer, `"${text(question.querySelector('h3'))}": two to four sentences`).toBeGreaterThanOrEqual(2);
      expect(answer).toBeLessThanOrEqual(4);
    }
  });

  it('gives what you get with figures from the captures manifest only', () => {
    const got = text(block(page(), 'what-you-get'));
    const figures = got.match(/\d[\d,]*\d/g) ?? [];
    expect(figures.length, 'the result is given with figures from the real run').toBeGreaterThan(0);
    const entry = manifestEntry();
    expect(figures.filter((figure) => !entry.includes(figure)), 'every figure is read from the manifest').toEqual([]);
  });

  it("keeps every unbreakable code piece in a card inside the card's 218 px text column at 320 px with the 20 px root", () => {
    // Measured in Chrome with a 20 px root (agent-browser 0.34.0, the built page, 16 December 2026):
    // key-receipt row 2.pdf, 21 characters of the mono stack at 18.8 px, is 237.6 px in a card's
    // text. The stack draws every character at one width, so a piece's width is its length times
    // that figure over 21. A card at 320 px is 280 px, with 62 px of padding and border.
    // fill-file-name-widens-what-you-get-cards-at-large-font: a wider piece widened the cards' track.
    const COLUMN = 218;
    const perCharacter = 237.6 / 21;
    const pieces = (code: Element): string[] => {
      if (code.closest('.nowrap')) return [text(code)];
      return Array.from(code.childNodes).flatMap((node) =>
        node.nodeType === 1 && (node as Element).classList.contains('nowrap')
          ? [text(node as Element)]
          : (node.textContent ?? '').split(/\s+/).filter((piece) => piece !== ''),
      );
    };
    const codes = Array.from(page().querySelectorAll('main .info-card code'));
    expect(codes.length, 'the cards quote file names and values').toBeGreaterThan(0);
    for (const code of codes) {
      for (const piece of pieces(code)) {
        const width = Math.round(piece.length * perCharacter * 10) / 10;
        expect(
          width,
          `"${piece}" is ${width} px at the 20 px root, wider than a card's ${COLUMN} px column at 320 px`,
        ).toBeLessThanOrEqual(COLUMN);
      }
    }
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

  it('shows the breadcrumbs Home › Fill forms from a spreadsheet', () => {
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

  it('never says "free forever", and never calls opening a file uploading', () => {
    const body = text(page().body);
    expect(body).not.toMatch(/free forever/i);
    const uploads = body.split(/(?<=[.!?])\s+/).filter((sentence) => /upload/i.test(sentence));
    const said = uploads.filter((sentence) => !/\b(no|not|never|nothing)\b/i.test(sentence));
    expect(said, 'a sentence with "upload" says it does not happen').toEqual([]);
  });

  it('loads the top pictures at once and every other one late, each in AVIF and WebP with a fallback', () => {
    // The top's receipts are drawn in HTML, so the page may hold no picture file; any it holds follows the rule.
    const images = Array.from(page().querySelectorAll('main img'));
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

describe('the receipt row below 48em (fill-third-receipt-hidden-without-a-cut-edge)', () => {
  // The suite cannot lay out a page, so this works the row out from the built CSS: the
  // receipts' width, gap and any container rule on the scroll box, at every window width
  // from 320 px to 48em at both roots. A receipt must stand across the box's right edge,
  // at least 24 px of it in view and 24 px out of it, so the row always shows a cut edge
  // (no scrollbar shows on overlay-scrollbar systems).
  const css = Array.from(page().querySelectorAll('style')).map((style) => style.textContent ?? '').join('\n');
  const rule = (body: string, property: string): string | null =>
    new RegExp(`(?:^|;|\\{)${property}:([^;}]+)`).exec(body)?.[1]?.trim() ?? null;
  const listRules = Array.from(css.matchAll(/\.receipt-list\[[^\]]*\]\{([^}]*)\}/g), (match) => match[1]);
  const base = listRules.find((body) => rule(body, 'grid-auto-flow') === 'column') ?? '';
  const container = /@container \((?:min-width:\s*|width\s*>=\s*)([\d.]+)rem\)\s*\{\.receipt-list\[[^\]]*\]\{([^}]*)\}\}/.exec(css);

  /** A CSS length of the forms the row uses (rem, %, min(), calc()) in px. */
  function px(value: string, rem: number, box: number): number {
    const expression = value
      .replace(/([\d.]+)rem/g, (_, n: string) => `(${n}*${rem})`)
      .replace(/([\d.]+)%/g, (_, n: string) => `(${n}*${box}/100)`)
      .replace(/\bmin\(/g, 'Math.min(')
      .replace(/\bcalc\(/g, '(');
    if (!/^[\d\s.+\-*/(),Mathmin]*$/.test(expression)) throw new Error(`cannot read ${value}`);
    return Number(new Function(`return ${expression};`)());
  }

  it('reads the row from the built CSS', () => {
    expect(rule(base, 'grid-auto-columns'), 'a receipt’s width').not.toBeNull();
    expect(rule(base, 'gap'), 'the gap between receipts').not.toBeNull();
  });

  for (const rem of [16, 20]) {
    it(`always cuts a receipt at the box's right edge, at least 24 px in and 24 px out (${rem} px root)`, () => {
      const bare: number[] = [];
      const narrow: number[] = [];
      for (let window = 320; window < 48 * rem; window += 1) {
        const box = window - 2 * rem; // the gutter below 48em is 1rem a side
        const inContainer = container !== null && box >= Number(container[1]) * rem;
        const columns = (inContainer ? rule(container[2], 'grid-auto-columns') : null) ?? rule(base, 'grid-auto-columns') ?? '';
        const width = px(columns, rem, box);
        const gap = px(rule(base, 'gap') ?? '0', rem, box);
        if (width < 189) narrow.push(window); // "Tenant name" holds one line from 189 px (DECISIONS.md)
        const cut = [0, 1, 2].some((index) => {
          const start = index * (width + gap);
          return start <= box - 24 && start + width >= box + 24;
        });
        if (!cut) bare.push(window);
      }
      expect(bare, 'window widths where no receipt is cut at the edge').toEqual([]);
      expect(narrow, 'window widths where a receipt is under 189 px').toEqual([]);
    });
  }
});

describe('the way to the spreadsheet page', () => {
  it('is its card in the home page\'s "Pick your job" list, in registry order, with its sentence and icon', () => {
    const home = join(DIST, 'index.html');
    const doc = existsSync(home) ? parseHtml(readFileSync(home, 'utf8')) : null;
    const rows = Array.from(doc?.querySelectorAll('#jobs li[data-part="job-row"]') ?? []);
    expect(
      rows.map((row) => row.querySelector('a')?.getAttribute('href')),
      'one row per live job page, this one included',
    ).toEqual(liveJobPages().map((job) => job.path));
    const row = rows.find((candidate) => candidate.querySelector(`a[href="${PAGE.path}"]`));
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
