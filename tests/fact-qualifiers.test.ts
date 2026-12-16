/**
 * Sentences that restate the extension's README (version 1.6.1), the captures
 * manifest or the extension's own labels keep the conditions their source
 * states (.claude/bugs/fact-qualifiers-dropped.md, items 1 to 11, 13 and 14).
 * Global setup has built dist/; these checks read the built HTML. The README
 * line each check holds a page to is named in its message.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { site } from '../src/config/site.ts';
import { getPage } from '../src/lib/registry.ts';
import { parseHtml } from './lib/html.ts';
import { DIST } from './lib/paths.ts';

type SiteModule = typeof import('../src/config/site.ts');

function built(address: string): Document {
  const file = join(DIST, address, 'index.html');
  expect(existsSync(file), `${file} is built`).toBe(true);
  return parseHtml(existsSync(file) ? readFileSync(file, 'utf8') : '<!DOCTYPE html><html><body></body></html>');
}

/** An element's words, its no-break spaces read as spaces. */
const text = (element: Element | null | undefined): string => (element?.textContent ?? '').replace(/\s+/g, ' ').trim();

function block(doc: Document, name: string): Element {
  const found = doc.querySelector(`main [data-block="${name}"]`);
  expect(found, `the "${name}" block`).not.toBeNull();
  return found ?? doc.createElement('section');
}

function question(doc: Document, heading: string): string {
  const entry = Array.from(doc.querySelectorAll('[data-part="question"]')).find(
    (element) => text(element.querySelector('h3')) === heading,
  );
  expect(entry, `the question "${heading}"`).toBeDefined();
  return text(entry?.querySelector('[data-part="answer"]'));
}

function step(doc: Document, number: number): string {
  const items = Array.from(block(doc, 'steps').querySelectorAll('[data-part="step"]'));
  expect(items.length, `step ${number} exists`).toBeGreaterThanOrEqual(number);
  return text(items[number - 1]);
}

describe('Redact a PDF keeps the README’s conditions', () => {
  const doc = built('redact-pdf-without-adobe');

  it('item 1: Redact all matches boxes what it can read, names the rest, and has a run limit (README 16)', () => {
    const answer = question(doc, 'Can it find every email and phone number?');
    expect(answer, 'README 16 names what it does not box: not "every match on every page"').not.toMatch(
      /every match on every page/,
    );
    expect(answer, 'README 16: a match in vertical text is named and left unboxed').toMatch(/vertical text/);
    expect(answer, 'README 16: those are boxed by hand').toMatch(/by hand/);
    expect(answer, 'README 16: one run makes at most 5,000 boxes').toMatch(/5,000 boxes/);
    expect(answer, 'README 16: one run reads for at most a minute').toMatch(/at most a minute/);
    const scan = question(doc, 'Does it work on a scanned page?');
    expect(scan, 'README 16: on a scan with no text layer, Redact all matches has nothing to match').toMatch(
      /Redact all matches[^.]*no text layer/,
    );
  });

  it('item 2: Save cuts a letter by its body, and step 4 checks letter bodies (README 31, 36)', () => {
    // README 31 is what Save cuts (step 3); README 36 is what the check reads (step 4).
    const save = step(doc, 3);
    expect(save, 'README 31: a letter goes when a box touches the middle of its body').toMatch(
      /touches the middle of its body/,
    );
    expect(save, 'README 31: a box that only grazes the next line leaves that line alone').toMatch(
      /only grazes[^.]*next line[^.]*leaves that line alone/,
    );
    expect(step(doc, 4), 'README 36: "no letter body" may be left under a box').toMatch(/no letter’s body/);
  });

  it('item 3: more than what lay under the boxes goes (README 33)', () => {
    const answer = question(doc, 'Is the rest of the page still searchable?');
    expect(answer, 'README 33: not only what lay under the boxes is removed').not.toMatch(
      /Only what lay under the boxes is removed/,
    );
    expect(answer, 'README 33: a covered field loses its value, default value and option labels everywhere').toMatch(
      /form field[^.]*loses its value, its default value and the labels of its choices everywhere/,
    );
    expect(answer, 'README 33: the redacted page’s thumbnail goes').toMatch(/thumbnail/);
    expect(answer, 'README 33: and its private application data').toMatch(/stored privately on the page/);
    const save = step(doc, 3);
    expect(save, 'README 33 qualifies README 30: step 3 may not say the rest of the page is unchanged').not.toMatch(
      /rest of the page stays as it was/,
    );
    expect(save, 'step 3 points to the answer that says what else goes').toMatch(/see Questions/);
  });

  it('item 4: the network figure is the tab’s log, which covers that tab only (MANIFEST.md, redact)', () => {
    const answer = question(doc, 'Can I do it without sending the file anywhere?');
    expect(answer, 'saved-message.png was taken at a second Save: no "Save in the pictures above"').not.toMatch(
      /pictures above/,
    );
    expect(answer, 'MANIFEST.md: "the request log of the tab"').toMatch(/request log of the PDF’s tab/);
    expect(answer, 'MANIFEST.md 93 to 94: a tab’s log does not show the extension’s other work').toMatch(
      /covers that tab only/,
    );
  });

  it('item 5: the Mark button counts the ticked items (SensitiveDataDialog.tsx 81)', () => {
    expect(step(doc, 2), '`Mark ${selectedCount} for redaction`: one unticked reads "Mark 2"').toMatch(
      /Mark 3 for redaction, whose number counts the items still ticked/,
    );
  });
});

describe('the other pages keep the README’s conditions', () => {
  it('item 6: the home page’s translate item names its target scripts (README 63)', () => {
    const items = Array.from(block(built(''), 'what-else').querySelectorAll('li')).map((item) => text(item));
    const translate = items.find((item) => item.startsWith('Translate a PDF'));
    expect(translate, 'the translate item').toBeDefined();
    expect(translate, 'README 63: "Targets in Latin, Greek and Cyrillic scripts"').toMatch(
      /Latin, Greek or Cyrillic letters/,
    );
  });

  it('item 7: Fill’s row result names the first three fields and counts the rest (README 69)', () => {
    const why = text(block(built('fill-pdf-forms-from-excel'), 'why-not'));
    expect(why, 'not "is named in that row’s result", as if every field were').not.toMatch(
      /is named in that row’s result/,
    );
    expect(why, 'README 69: "names its first three fields ... and counts the rest"').toMatch(
      /names the first three such fields and counts the rest/,
    );
  });

  it('item 8: the Clean up description promises a colour or grey scan only (README 66)', () => {
    const description = getPage('clean-scan').description;
    expect(description, 'README 66: a black-and-white scan is never redrawn').toMatch(/colour or grey scan/);
    expect(description.length, 'at most 155 characters').toBeLessThanOrEqual(155);
    const meta = built('clean-up-scanned-pdf').querySelector('meta[name="description"]')?.getAttribute('content');
    expect(meta, 'the built page carries it').toBe(description);
  });

  it('item 9: Clean up’s first limit names the uncropped page and the file without layers (README 66)', () => {
    const limits = Array.from(block(built('clean-up-scanned-pdf'), 'limits').querySelectorAll('li')).map((item) =>
      text(item),
    );
    const plain = limits.find((item) => item.includes('works on a plain colour or grey scan'));
    expect(plain, 'the limit that says what a plain scan is').toBeDefined();
    expect(plain, 'README 66: "on a page whose crop box is its whole media box"').toMatch(/no crop saved in the file/);
    expect(plain, 'README 66: "in a file without layers"').toMatch(/no layers/);
  });

  it('item 10: Remove personal information’s box limit names overlapping rectangles (README 60)', () => {
    const limits = Array.from(block(built('remove-personal-information-from-pdf'), 'limits').querySelectorAll('li'))
      .map((item) => text(item))
      .find((item) => item.includes('is not read as a box'));
    expect(limits, 'the limit on what is read as a box').toBeDefined();
    expect(limits, 'README 60: "nor two overlapping rectangles drawn as one shape"').toMatch(
      /two overlapping rectangles drawn as one shape/,
    );
  });

  it('item 13: the edit’s alt says plainly what moved (since 16 December 2026, the full-page letter: no line break)', () => {
    const alts = Array.from(built('edit-pdf-text-same-font').querySelectorAll('img')).map(
      (image) => image.getAttribute('alt') ?? '',
    );
    expect(alts.some((alt) => alt.includes('the word is has moved')), 'read aloud, "the word is has" is garbled').toBe(
      false,
    );
    expect(alts.some((alt) => alt.includes('no line break has moved')), 'the after sheet says no line break moved').toBe(
      true,
    );
  });

  it('item 14: the diploma alt says what the picture shows, not its byte count', () => {
    const sheets = Array.from(
      block(built('compress-pdf-for-canada-visa'), 'top').querySelectorAll('[data-part="sheet"] img'),
    ).map((image) => image.getAttribute('alt') ?? '');
    expect(sheets.length, 'the saved sheet, shown once since 16 December 2026; the gauge gives the bytes').toBe(1);
    for (const alt of sheets) expect(alt, 'the picture shows no byte count; the caption gives it').not.toMatch(/bytes/);
  });
});

/** What the counter does, in the present tense: said once it is on. */
const PRESENT = [
  /the counter records the address of the page/,
  /It also records/,
  /It counts each click/,
  /it records the page/,
  /the counter counts visits/,
  /Umami makes an anonymous code/,
];
/** The same claims with any object: none may stand while it is off. */
const PRESENT_WITHOUT_OBJECT = [/the counter records/, ...PRESENT.slice(1)];
/** What it will do: said while it is off. */
const FUTURE = [
  /the counter will record the address of the page/,
  /It will also record/,
  /It will count each click/,
  /it will record the page/,
  /the counter will count visits/,
  /Umami will make an anonymous code/,
];

describe('Privacy says what the counter will do while it is off (item 11)', () => {
  const section = (doc: Document): string => {
    const heading = doc.querySelector('main h2#this-website');
    return text(heading?.closest('section'));
  };

  afterEach(() => {
    vi.doUnmock('../src/config/site.ts');
    vi.resetModules();
  });

  // The built page follows `counter.websiteId` in src/config/site.ts: the off checks run while it is empty, the on checks once it is set.
  it.runIf(site.counter.websiteId.trim() === '')('uses the future tense in this build, where the counter is off', () => {
    const words = section(built('privacy'));
    expect(words, 'the first paragraph says it is not on').toMatch(/not switched on/);
    for (const present of PRESENT_WITHOUT_OBJECT) {
      expect(words, `no present-tense claim while it is off: ${present}`).not.toMatch(present);
    }
    for (const future of FUTURE) expect(words, `says what it will do: ${future}`).toMatch(future);
  });

  it.runIf(site.counter.websiteId.trim() !== '')('uses the present tense in this build, where the counter is on', () => {
    const words = section(built('privacy'));
    expect(words, 'the counter-on text').not.toMatch(/not switched on/);
    for (const present of PRESENT) expect(words, `says what it does: ${present}`).toMatch(present);
  });

  it('uses the present tense once the counter is on', async () => {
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
    const words = section(parseHtml(await container.renderToString(Page)));
    expect(words, 'the counter-on text').not.toMatch(/not switched on/);
    for (const present of PRESENT) expect(words, `says what it does: ${present}`).toMatch(present);
  });
});
