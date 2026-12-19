/**
 * The pages describe the extension's release 1.7.0, which the Chrome Web Store has served since
 * 17 December 2026 (extension-main-moved-past-the-pages-version). Between the two release commits
 * (c4a956c, 1.6.1, and 199fdbc, 1.7.0) the README changed two lines that the pages restate:
 * - line 66: text recognition bundles the models for English, Spanish, Portuguese, French,
 *   German, Italian, Russian, Serbian (Latin) and Serbian (Cyrillic), nine Document language
 *   choices, so eight languages, one of them in two alphabets; and "Edit text reads a scanned page
 *   in the same Document language", where 1.6.1 said "Edit text's scanned-page reading stays
 *   English";
 * - line 53: Edit text reads a scan "with the bundled OCR engine, in Recognize text's Document
 *   language", where 1.6.1 said "with the bundled English OCR engine".
 * The dialog shows the field as "Language" (its screen-reader name is "Document language"), so the
 * pages say "the language set in Recognize text".
 *
 * The owner's answers (DECISIONS.md, 2026-12-19): no page says "nine languages"; a sentence names
 * the languages, or says eight and names Serbian's two alphabets; a later block may point back to
 * the one that does. Copied text (`data-verbatim`) is the policy's own and is checked with it.
 * Global setup has built dist/; these checks read the built HTML and the captures manifest.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { site } from '../src/config/site.ts';
import { getPage, livePages } from '../src/lib/registry.ts';
import { parseHtml } from './lib/html.ts';
import { DIST, ROOT } from './lib/paths.ts';

/** The release the pages were checked against. */
const RELEASE = '1.7.0';

/** README line 66 (1.7.0): the languages text recognition reads, Serbian in both its alphabets. */
const LANGUAGES = ['English', 'Spanish', 'Portuguese', 'French', 'German', 'Italian', 'Russian', 'Serbian'];

function built(path: string): Document {
  const file = join(DIST, path, 'index.html');
  expect(existsSync(file), `${file} is built`).toBe(true);
  return parseHtml(existsSync(file) ? readFileSync(file, 'utf8') : '<!DOCTYPE html><html><body></body></html>');
}

/** An element's words with a space at every element edge, so a heading and the text under it do not join. */
function wordsOf(element: Element): string {
  const parts: string[] = [];
  const walk = (node: Node): void => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === 3) parts.push(child.textContent ?? '');
      else if (child.nodeType === 1) {
        parts.push(' ');
        walk(child);
        parts.push(' ');
      }
    }
  };
  walk(element);
  return parts.join('').replace(/\s+/gu, ' ').replace(/ ([.,;:)])/gu, '$1').trim();
}

const PLACE = 'li, [data-part="question"], p, figcaption, h1, h2, h3';

/**
 * Each place on a page that says something on its own: a list item (a card, a step, a row), a
 * question with its answer, or a paragraph, caption or heading outside both. Copied text is left out.
 */
function places(doc: Document): string[] {
  return Array.from(doc.querySelectorAll(`main :is(${PLACE})`))
    .filter((element) => !element.closest('[data-verbatim]'))
    .filter((element) => !element.parentElement?.closest('li, [data-part="question"]'))
    .map(wordsOf)
    .filter((words) => words !== '');
}

const sentencesOf = (words: string): string[] => words.split(/(?<=[.?!])\s+(?=[A-Z])/u);

const pagesOwnText = (): { path: string; places: string[] }[] =>
  livePages().map((page) => ({ path: page.path, places: places(built(page.path)) }));

describe(`the pages describe release ${RELEASE}`, () => {
  it('names the release in the footer and in the home page’s software entry', () => {
    expect(site.extension.version, 'src/config/site.ts').toBe(RELEASE);
    const home = built('/');
    expect(wordsOf(home.querySelector('footer') ?? home.body), 'the footer').toContain(`Version ${RELEASE},`);
    const entries = Array.from(home.querySelectorAll('script[type="application/ld+json"]')).map(
      (script) => JSON.parse(script.textContent ?? '{}') as { '@type'?: string; softwareVersion?: string },
    );
    const software = entries.find((entry) => entry['@type'] === 'SoftwareApplication');
    expect(software?.softwareVersion, 'the structured data reads the version from site.ts').toBe(RELEASE);
  });

  it('counts the languages text recognition reads as eight, never seven or nine', () => {
    const wrong = pagesOwnText().flatMap(({ path, places: found }) =>
      found.filter((words) => /\b(?:seven|nine) languages\b/iu.test(words)).map((words) => `${path}: ${words}`),
    );
    expect(wrong, 'README 66 (1.7.0): nine Document language choices, eight languages').toEqual([]);
  });

  it('says eight only beside Serbian’s two alphabets, or pointing back to the limit that names them', () => {
    const bare = pagesOwnText().flatMap(({ path, places: found }) =>
      found
        .filter((words) => /\beight languages\b/iu.test(words))
        .filter((words) => !(/\bLatin\b/u.test(words) && /\bCyrillic\b/u.test(words)) && !/\bLimits\b/u.test(words))
        .map((words) => `${path}: ${words}`),
    );
    expect(bare, 'eight languages, one of them in two alphabets').toEqual([]);
  });

  it('names all eight wherever a page lists the languages text recognition reads', () => {
    const partial = pagesOwnText().flatMap(({ path, places: found }) =>
      found
        .filter((words) => LANGUAGES.filter((language) => words.includes(language)).length >= 3)
        .filter((words) => !LANGUAGES.every((language) => words.includes(language)))
        .map((words) => `${path}: ${words}`),
    );
    expect(partial, 'a list of the languages leaves none out (README 66: Serbian is new in 1.7.0)').toEqual([]);
  });

  it('never says a scan is read in English only', () => {
    // "English only" is read sentence by sentence: the home page's card says its menus are in English only, beside text recognition.
    const english = pagesOwnText().flatMap(({ path, places: found }) => [
      ...found
        .flatMap(sentencesOf)
        .filter((sentence) => /scan|recogni|OCR/iu.test(sentence) && /English only/iu.test(sentence))
        .map((sentence) => `${path}: ${sentence}`),
      ...found
        .filter((words) => /scan|recogni|OCR/iu.test(words) && /text is English|English text recognition/iu.test(words))
        .map((words) => `${path}: ${words}`),
    ]);
    expect(english, 'README 53 and 66 (1.7.0): Edit text reads a scan in the Document language').toEqual([]);
  });

  it('says on the Edit text page, in step 1, Limits and the scanned-PDF question, which language a scan is read in', () => {
    const doc = built(getPage('edit-text').path);
    const block = (name: string): string => wordsOf(doc.querySelector(`main [data-block="${name}"]`) ?? doc.body);
    const step1 = doc.querySelector('main [data-block="steps"] [data-part="step"]');
    const question = Array.from(doc.querySelectorAll('main [data-part="question"]')).find((entry) =>
      wordsOf(entry).startsWith('Can I edit a scanned PDF?'),
    );
    const wanted = /\bscan[^.]*\bthe language set in Recognize text\b/u;
    expect(step1 ? wordsOf(step1) : '', 'step 1, before the steps’ install button').toMatch(wanted);
    expect(block('limits'), 'Limits').toMatch(wanted);
    expect(question ? wordsOf(question) : '', 'the scanned-PDF question').toMatch(/\bthe language set in Recognize text\b/u);
  });
});

describe('the captures manifest names the release its 15 December build became', () => {
  it('says under each entry built at 95fad01 that it was released as 1.7.0', () => {
    const manifest = readFileSync(join(ROOT, 'src/assets/captures/MANIFEST.md'), 'utf8');
    const paragraphs = manifest.split(/\n\s*\n/u).map((paragraph) => paragraph.replace(/\s+/gu, ' ').trim());
    const builds = paragraphs.filter((paragraph) =>
      paragraph.startsWith("Extension: version 1.6.1 as built in the extension repository's `dist` folder on 15 December 2026"),
    );
    expect(builds.length, 'the edit-text, redact, clean-scan and remove-personal-info entries').toBe(4);
    for (const paragraph of builds) {
      expect(paragraph, paragraph.slice(0, 120)).toContain(
        '`95fad01` was released as 1.7.0, with no change to `src/` but the privacy address.',
      );
    }
  });
});
