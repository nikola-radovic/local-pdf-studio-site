/**
 * The job page "Edit PDF text in the same font" (plan section 6, "3. Edit PDF
 * text in the same font"), the job page template's third page. Global setup
 * has built dist/; these checks read the built HTML, which is also what a
 * visitor with scripts off gets.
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

const PAGE = getPage('edit-text');
const FILE = join(DIST, PAGE.path, 'index.html');
const built = existsSync(FILE) ? parseHtml(readFileSync(FILE, 'utf8')) : null;

/** Section 5's nine blocks, in order. Related shows because a related job is live. */
const BLOCKS = ['top', 'in-short', 'steps', 'what-you-get', 'limits', 'why-not', 'questions', 'related', 'end'];
const POSITIONS = ['top', 'steps', 'end'] as const;
/** Products this page must not name (the request: no other product on this page). */
const OTHER_PRODUCTS =
  /\b(?:Adobe|Acrobat|Microsoft|Excel|Google Docs|Google Sheets|Foxit|Smallpdf|iLovePDF|Sejda|Preview app|Arial|Calibri|Cambria|Times New Roman|Helvetica|Courier New|Liberation|Carlito|Caladea|Gelasio)\b/;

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

/** The edit-text entry of the captures manifest, and its note under "Differs from the plan". */
function manifestEntry(): string {
  const manifest = readFileSync(join(ROOT, 'src/assets/captures/MANIFEST.md'), 'utf8');
  const start = manifest.indexOf('\n## edit-text\n');
  const end = manifest.indexOf('\n## ', start + 1);
  expect(start, 'the captures manifest has an edit-text entry').toBeGreaterThan(-1);
  const differs = manifest.indexOf('**edit-text, top figure.**');
  expect(differs, 'the manifest notes where the edit-text run differs from the plan').toBeGreaterThan(-1);
  const differsEnd = manifest.indexOf('\n- **', differs + 1);
  return manifest.slice(start, end) + manifest.slice(differs, differsEnd);
}

/** The page's own words: main, without the shared install buttons and band, and without Related's job names. */
function ownText(doc: Document): string {
  const main = doc.querySelector('main')?.cloneNode(true) as Element | undefined;
  main?.querySelectorAll('[data-install-button], [data-block="end"], [data-block="related"]').forEach((element) =>
    element.remove(),
  );
  return text(main);
}

describe('the Edit text page in the registry', () => {
  it('is live, with its after sheet for the link preview, its home row and the day it went live', () => {
    expect(PAGE.status, 'the page goes live in the registry in the same change').toBe('live');
    expect(PAGE.path).toBe('/edit-pdf-text-same-font/');
    expect(PAGE.previewSheet, 'the link preview and the home row show the edited letter').toBe(
      'src/assets/captures/edit-text/lease-after-sheet.png',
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
    expect(existsSync(file), `npm run previews -- edit-text makes ${file}`).toBe(true);
    expect(pngSize(file)).toEqual({ width: 1200, height: 630 });
  });
});

describe('the Edit text description (edit-text-description-says-told-before-you-type)', () => {
  it('says the missing letters are named as you type, not before', () => {
    // The extension decides a paragraph's font on its own text when it opens, then again
    // 150 ms after each change (useTextEdit.ts: beginEdit, updateDraft, DECIDE_DEBOUNCE_MS).
    expect(PAGE.description).not.toMatch(/before you type/);
    expect(PAGE.description).toMatch(/you are told as you type if not\.$/);
    expect(PAGE.description.length).toBeLessThanOrEqual(155);
  });
});

describe('the built Edit text page', () => {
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

  it("says in the lead when the document's own font is used and what happens when a letter is missing", () => {
    const top = block(page(), 'top');
    const lead = text(top.querySelector('.lead'));
    expect(sentenceList(lead).length, 'the result in one sentence').toBe(1);
    expect(words(lead), 'at most 30 words').toBeLessThanOrEqual(30);
    expect(lead, "it names the document's own font").toMatch(/document['’]s (?:own )?font/);
    expect(lead, 'it is used when the file holds the letters (README: "its embedded subset has the glyphs")').toMatch(
      /\bletters\b/,
    );
    expect(lead, 'or when the font is a standard one (README)').toMatch(/\bstandard\b/);
    expect(lead, 'otherwise a look-alike font is used (README: "a metric-compatible bundled face")').toMatch(
      /look-alike/,
    );
    expect(lead, 'and the missing letters are named (README: "with the missing characters named")').toMatch(
      /missing letters? (?:is |are )?named|named[^.]*missing/,
    );
    expect(lead, 'the condition is not rounded up').not.toMatch(/\b(?:always|every|any|all)\b/i);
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

  it('shows the whole letter before and after, the rent highlighted on both, and the coral arrow between them', () => {
    const top = block(page(), 'top');
    const figures = top.querySelectorAll('figure');
    expect(figures.length, 'one figure at the top').toBe(1);
    const figure = figures[0];
    const sheets = Array.from(figure?.querySelectorAll('[data-part="sheet"]') ?? []);
    expect(sheets.length, 'two sheets: the letter before and after').toBe(2);
    for (const sheet of sheets) {
      expect(pixels(sheet.querySelector('img')), 'the whole page, not a cut of it').toEqual({ width: 1224, height: 1584 });
      const highlight = sheet.querySelector('[data-part="highlight"]');
      expect(highlight, 'the rent is highlighted on each sheet').not.toBeNull();
      expect(highlight?.getAttribute('aria-hidden'), 'the wash is drawn, not read').toBe('true');
      expect(sheet.querySelector('[data-part="mark"]'), 'the mark is the arrow between the sheets').toBeNull();
    }
    expect(
      sheets.map((sheet) => sheet.querySelector('[data-part="highlight"]')?.getAttribute('style')),
      'the same spot on both sheets',
    ).toEqual(Array(2).fill(sheets[0]?.querySelector('[data-part="highlight"]')?.getAttribute('style')));
    const [before, after] = sheets.map((sheet) => sheet.querySelector('img')?.getAttribute('alt') ?? '');
    expect(before, 'the before sheet is described with the old rent').toContain('$1,495');
    expect(after, 'the after sheet is described with the new rent').toContain('$1,450');
    expect(text(figure), 'each sheet is labelled').toMatch(/Before.*After/i);
    const mark = figure?.querySelector('[data-part="mark"]');
    expect(mark, 'the coral arrow between the sheets').not.toBeNull();
    expect(text(mark), 'with its label for screen readers').not.toBe('');
    expect(figure?.querySelector('[data-part="mark"] svg')?.getAttribute('aria-hidden')).toBe('true');
    expect(text(figure?.querySelector('figcaption')), 'the caption names the font').toContain('Original font: Georgia');
    for (const image of Array.from(figure?.querySelectorAll('img') ?? [])) {
      expect(image.getAttribute('loading'), `${image.getAttribute('alt')}: in the first screen, loaded at once`).toBe(
        'eager',
      );
    }
  });

  it('answers "in short" in three to five steps and 60 words at most', () => {
    const inShort = block(page(), 'in-short');
    expect(text(inShort)).toMatch(/In short/i);
    const steps = Array.from(inShort.querySelectorAll('ol > li')).map((item) => text(item));
    expect(steps.length, 'three to five numbered steps').toBeGreaterThanOrEqual(3);
    expect(steps.length).toBeLessThanOrEqual(5);
    expect(words(steps.join(' ')), 'the whole answer in 60 words at most').toBeLessThanOrEqual(60);
    expect(steps.join(' '), 'it names the tool').toContain('Edit text');
  });

  it("gives section 6's four steps, the check as the extension does it, then an install button", () => {
    const steps = block(page(), 'steps');
    const items = Array.from(steps.querySelectorAll('[data-part="step"]'));
    expect(items.length, 'choose Edit text, click the paragraph, retype, checked and kept').toBe(4);
    items.forEach((item, index) => {
      expect(text(item.querySelector('.step-number'))).toBe(String(index + 1));
      expect(sentences(text(item.querySelector('h3'))), `step ${index + 1}: one sentence as the heading`).toBe(1);
      const body = sentences(text(item.querySelector('[data-part="step-body"]')));
      expect(body, `step ${index + 1}: one or two sentences below`).toBeGreaterThanOrEqual(1);
      expect(body).toBeLessThanOrEqual(2);
    });
    const all = text(steps);
    expect(text(items[0]), 'step 1: choose Edit text').toContain('Edit text');
    expect(text(items[1]), 'step 2: click the paragraph').toMatch(/\bclick\b[^.]*paragraph/i);
    expect(text(items[2]), 'step 3: retype').toMatch(/retype|type over/i);
    expect(all, 'the check covers the page outside the paragraph (README: "every pixel outside the block")').toMatch(
      /outside the paragraph/i,
    );
    expect(all, 'not "nothing else on the page moves": the paragraph itself re-wraps (manifest)').not.toMatch(
      /nothing else on the page moves/i,
    );
    expect(all, 'a reader with a scan learns which language it reads, before the install button (README 53, 1.7.0)').toMatch(
      /scan[^.]*the language set in Recognize text/i,
    );
    const button = steps.querySelector('[data-install-button="steps"]');
    expect(button, 'an install button after the steps').not.toBeNull();
  });

  it('steps are text only: no step has a picture, and each keeps its number, heading and text', () => {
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

  it('states every limit section 6 lists, in the README’s terms', () => {
    const limits = text(block(page(), 'limits'));
    const wanted: [string, RegExp][] = [
      ['a PDF often carries only the letters it uses', /only the letters/i],
      ['a missing letter brings in a look-alike font', /look-alike/i],
      ['and the missing letters are named', /\bnamed\b/],
      ['or your own installed copy, if you allow it', /installed copy/i],
      ['the setting that allows it', /Use my installed fonts/],
      ['text at a slant (other than a quarter turn)', /slant/i],
      ['a quarter turn is edited', /quarter turn/i],
      ['vertical writing', /vertical/i],
      ['right-to-left writing', /right-to-left/i],
      ['decorative text: outlined letters', /outlined/i],
      ['clipped', /clipped/i],
      ['invisible', /invisible/i],
      ['filled with a pattern', /pattern/i],
      ['cannot be edited yet', /\byet\b/],
      ['on scans it reads the language set in Recognize text', /scan[^.]*the language set in Recognize text/i],
      ['the check covers outside the paragraph, not its line breaks', /line breaks/i],
    ];
    const missing = wanted.filter(([, pattern]) => !pattern.test(limits)).map(([name]) => name);
    expect(missing, 'every limit is stated in plain words').toEqual([]);
  });

  it('asks the five questions of section 6, each answered in two to four sentences', () => {
    const questions = Array.from(block(page(), 'questions').querySelectorAll('[data-part="question"]'));
    expect(questions.map((question) => text(question.querySelector('h3')))).toEqual([
      'Why does the font change when I edit a PDF elsewhere?',
      'What if a letter is missing from the font?',
      'Can I edit a scanned PDF?',
      'Can I change a word everywhere at once?',
      'Does it need an account?',
    ]);
    for (const question of questions) {
      const answer = sentences(text(question.querySelector('[data-part="answer"]')));
      expect(answer, `"${text(question.querySelector('h3'))}": two to four sentences`).toBeGreaterThanOrEqual(2);
      expect(answer).toBeLessThanOrEqual(4);
    }
    const answer = (index: number): string => text(questions[index]?.querySelector('[data-part="answer"]'));
    expect(answer(2), 'a scan is read in the language set in Recognize text').toMatch(/the language set in Recognize text/);
    expect(answer(3), 'answered from the README: Find and replace').toContain('Find and replace');
    expect(answer(3), 'and Replace all').toContain('Replace all');
  });

  it('says a missing letter moves every line set again to the look-alike, not the missing letters alone', () => {
    // README line 53 (version 1.6.1): "a character one of its fonts cannot draw moves only that
    // style to the installed copy of its font or a bundled substitute". The font is decided for the
    // whole draft, so one missing letter sets every re-set line of that style in the substitute,
    // the unchanged words on them included.
    const limits = Array.from(block(page(), 'limits').querySelectorAll('li')).map((item) => text(item));
    const questions = Array.from(block(page(), 'questions').querySelectorAll('[data-part="question"]'));
    const answer = (heading: string): string =>
      text(
        questions
          .find((question) => text(question.querySelector('h3')) === heading)
          ?.querySelector('[data-part="answer"]'),
      );
    const whyChange = answer('Why does the font change when I edit a PDF elsewhere?');
    const missingLetter = answer('What if a letter is missing from the font?');

    const lettersAlone = [
      /\b(?:those|these|the missing|such) letters (?:are|is) set in\b/i,
      /\bsets? (?:only )?(?:those|these|the missing) letters\b/i,
      /\bonly (?:those|these|the missing) letters\b/i,
    ];
    const claims = [...limits.slice(0, 2), whyChange, missingLetter]
      .flatMap((value) => sentenceList(value))
      .filter((sentence) => lettersAlone.some((pattern) => pattern.test(sentence)));
    expect(
      claims,
      'no sentence says the look-alike or the installed copy sets only the missing letters: one missing letter moves the whole style (README line 53)',
    ).toEqual([]);

    expect(whyChange, 'the own font is kept only when it can draw every letter of the retyped text').toMatch(
      /\bevery letter\b/,
    );
    const lookAlike = sentenceList(missingLetter).find((sentence) => /look-alike/.test(sentence)) ?? '';
    expect(lookAlike, 'the look-alike sets every line set again (step 3), the unchanged words on them included').toMatch(
      /\bevery line set again\b[^.]*\b(?:left alone|unchanged)\b/,
    );
    expect(
      missingLetter,
      'in a paragraph that mixes fonts, only the words in the font that lacks the letter move (README: "moves only that style")',
    ).toMatch(/\bmixes fonts\b[^.]*\bonly the words in the font\b/);
    expect(limits[1], 'the installed copy takes the look-alike’s place, on the same lines').toMatch(
      /installed copy[^.]*look-alike/,
    );
  });

  it('gives what you get with figures from the captures manifest only', () => {
    const got = text(block(page(), 'what-you-get'));
    expect(got, 'the edit itself: the rent retyped').toMatch(/\$1,495[^.]*\$1,450|\$1,450[^.]*\$1,495/);
    const figures = got.match(/\d[\d,]*\d/g) ?? [];
    expect(figures.length, 'the result is given with figures from the real run').toBeGreaterThan(0);
    const entry = manifestEntry();
    expect(figures.filter((figure) => !entry.includes(figure)), 'every figure is read from the manifest').toEqual([]);
  });

  it('names no other product', () => {
    const own = ownText(page());
    expect(own.match(OTHER_PRODUCTS)?.[0] ?? null, 'no other product is named on this page').toBeNull();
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

  it('shows the breadcrumbs Home › Edit text in the same font', () => {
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

describe('the way to the Edit text page', () => {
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

  it('is linked from Related on the live pages that list it', () => {
    const missing: string[] = [];
    for (const job of liveJobPages().filter((entry) => entry.id !== PAGE.id && entry.related.includes(PAGE.id))) {
      const path = join(DIST, job.path.slice(1), 'index.html');
      const doc = existsSync(path) ? parseHtml(readFileSync(path, 'utf8')) : null;
      if (!doc?.querySelector(`main [data-block="related"] a[href="${PAGE.path}"]`)) missing.push(job.path);
    }
    expect(missing, 'Related on each live page that lists Edit text links to it').toEqual([]);
  });
});
