/**
 * The About page (/about/): who makes the extension and how to reach them,
 * three checks a visitor can run themselves, what the extension can contact
 * and whether that could change. The permissions and what it contacts come from
 * the copied privacy policy in its own terms; the permissions are quoted from
 * the same processed HTML the privacy page shows. Global setup has built dist/;
 * these checks read the built HTML.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { site } from '../src/config/site.ts';
import { policyOpening, policySection } from '../src/lib/policy.ts';
import { getPage, isLive } from '../src/lib/registry.ts';
import { policySource } from '../src/policy/source.ts';
import { parseHtml } from './lib/html.ts';
import { DIST } from './lib/paths.ts';

const PAGE = getPage('about');
const EMPTY = '<!DOCTYPE html><html><body></body></html>';
const built = (path: string): Document => {
  const file = join(DIST, path);
  return parseHtml(existsSync(file) ? readFileSync(file, 'utf8') : EMPTY);
};
const doc = built('about/index.html');
const home = built('index.html');
const privacy = built('privacy/index.html');

const collapse = (text: string | null | undefined): string => (text ?? '').replace(/\s+/gu, ' ').trim();
const markup = (html: string): string => html.replace(/>\s+</gu, '><').trim();
const sectionOf = (id: string): Element | null => doc.querySelector(`main [id="${id}"]`)?.closest('section') ?? null;
const textOf = (element: Element | null): string => collapse(element?.textContent);

/** The body of section 6 as /privacy/ shows it: every element after its heading, up to the next H2. */
function privacyPermissions(): string {
  const heading = privacy.querySelector('main h2#permissions');
  const parts: string[] = [];
  for (let element = heading?.nextElementSibling ?? null; element && element.tagName !== 'H2'; element = element.nextElementSibling) {
    parts.push(element.outerHTML);
  }
  return markup(parts.join(''));
}

describe('about page: built and named', () => {
  it('is live in the registry and built at /about/', () => {
    expect(PAGE.status, 'the page is live').toBe('live');
    expect(existsSync(join(DIST, 'about', 'index.html')), 'dist/about/index.html: the page is built').toBe(true);
  });

  it('carries the title, description and headline of the plan, as the registry has them', () => {
    expect(PAGE.title).toBe('Is Local PDF Studio Private? Who Makes It, How to Check');
    expect(PAGE.description).toBe(
      'Who makes Local PDF Studio and three ways to check for yourself that your PDFs are never uploaded: go offline, watch the network, read the permissions.',
    );
    expect(PAGE.headline).toBe('Who makes Local PDF Studio, and how to check that nothing is uploaded.');
    const h1 = doc.querySelectorAll('h1');
    expect(h1.length, 'one H1').toBe(1);
    expect(collapse(h1[0]?.textContent), 'the H1 is the registry headline').toBe(PAGE.headline);
    expect(collapse(doc.querySelector('title')?.textContent)).toBe(PAGE.title);
    expect(doc.querySelectorAll('script[type="application/ld+json"]').length, 'no structured data (not asked)').toBe(0);
  });
});

describe('about page: who makes it', () => {
  it('names the maker and links their address, both from the site config', () => {
    const section = sectionOf('who-makes-it');
    expect(section, 'a section headed "Who makes it" (#who-makes-it)').not.toBeNull();
    expect(collapse(section?.querySelector('h2')?.textContent)).toBe('Who makes it');
    expect(textOf(section), 'the maker’s name').toContain(site.maker.name);
    const mail = section?.querySelector(`a[href="mailto:${site.maker.email}"]`);
    expect(mail, 'a mailto link to the maker’s address').toBeTruthy();
    expect(collapse(mail?.textContent), 'the link shows the address').toBe(site.maker.email);
  });

  it('says, from section 1 of the policy, that the developer receives no data, and links that section', () => {
    const section = sectionOf('who-makes-it');
    const text = textOf(section);
    expect(text).toMatch(/does not collect, receive or have access to/u);
    expect(text).toMatch(/no account system, no login, no usage tracking and no error reporting service/u);
    expect(section?.querySelector('a[href="/privacy/#collection"]'), 'a link to section 1').toBeTruthy();
  });
});

describe('about page: how to check that nothing is uploaded', () => {
  const steps = (): Element[] => Array.from(sectionOf('how-to-check')?.querySelectorAll('[data-part="step"]') ?? []);

  it('holds the footer’s target and three steps in order: Wi-Fi off, the Network panel, the permissions', () => {
    expect(doc.querySelector('main #how-to-check'), 'an element with id="how-to-check", the footer’s link target').toBeTruthy();
    const headings = steps().map((step) => collapse(step.querySelector('h3')?.textContent));
    expect(headings.length, 'three steps').toBe(3);
    expect(headings[0], 'step 1: Wi-Fi off, and use it').toMatch(/Wi-Fi.*save/u);
    expect(headings[1], 'step 2: the Network panel during a save').toMatch(/Network panel.*save/u);
    expect(headings[2], 'step 3: what each permission is for').toMatch(/permission/u);
  });

  it('says why it works offline and points to what can use the internet', () => {
    const step = steps()[0];
    expect(textOf(step ?? null)).toMatch(/code is on your computer/u);
    expect(step?.querySelector('a[href="#what-it-contacts"]'), 'a link to "What the extension can contact"').toBeTruthy();
  });

  it('gives the Network panel’s steps, Chrome’s guides with the day they were read, and this site’s own six saves', () => {
    const step = steps()[1] ?? null;
    const text = textOf(step);
    const bold = Array.from(step?.querySelectorAll('strong') ?? []).map((el) => collapse(el.textContent));
    expect(bold, 'the menu entry and the tab, in bold').toEqual(expect.arrayContaining(['Inspect', 'Network']));
    expect(step?.querySelector('a[href="https://developer.chrome.com/docs/devtools/network"]'), 'Chrome’s Network panel guide').toBeTruthy();
    expect(step?.querySelector('a[href="https://developer.chrome.com/docs/devtools/open"]'), 'Chrome’s guide to opening DevTools').toBeTruthy();
    expect(step?.querySelector('time[datetime="2026-12-10"]'), 'the day the guides were read').toBeTruthy();
    expect(text, 'the panel records only while it is open').toMatch(/only[^.]*while it is open/u);
    expect(text, 'the six saves of the job pages').toMatch(/six saves/u);
    expect(text, 'five requests in all').toMatch(/five requests/u);
    expect(text, 'none to any other address').toMatch(/None went to any other address/u);
    expect(text, 'the manifest’s qualifier: the log covered the tab only').toMatch(/The log covered that tab only/u);
    const code = Array.from(step?.querySelectorAll('code') ?? []).map((el) => collapse(el.textContent));
    expect(code, 'the start of the extension’s own addresses').toContain('chrome-extension');
    expect(text, 'the steps read as words, none glued to its neighbour').toMatch(/choose Inspect, then open the Network tab and save the PDF/u);
  });

  it('quotes section 6 of the policy word for word, the same markup /privacy/#permissions shows, and links it', () => {
    const step = steps()[2] ?? null;
    const quote = step?.querySelector('[data-verbatim]') ?? null;
    expect(quote, 'the quote sits in an element marked data-verbatim').not.toBeNull();
    const expected = privacyPermissions();
    expect(expected.length, '/privacy/ shows section 6').toBeGreaterThan(0);
    expect(markup(quote?.innerHTML ?? ''), 'section 6 on About is the same as on /privacy/').toBe(expected);
    expect(textOf(quote)).toMatch(/^None of the Extension[’']s permissions is used to collect or transmit user data\./u);
    expect(quote?.querySelectorAll('[id]').length ?? -1, 'no second copy of a policy anchor').toBe(0);
    expect(step?.querySelector('a[href="/privacy/#permissions"]'), 'a link to section 6 on the privacy page').toBeTruthy();
  });
});

describe('about page: what the extension can contact', () => {
  it('quotes the opening paragraph of section 3 word for word, the same markup /privacy/ shows, and links it', () => {
    const section = sectionOf('what-it-contacts');
    expect(collapse(section?.querySelector('h2')?.textContent)).toBe('What the extension can contact');
    const quote = section?.querySelector('[data-verbatim]') ?? null;
    expect(quote, 'the quote sits in an element marked data-verbatim').not.toBeNull();
    const opening = privacy.querySelector('main h2#network')?.nextElementSibling ?? null;
    expect(opening?.tagName, 'section 3 opens with a paragraph on /privacy/').toBe('P');
    expect(markup(quote?.innerHTML ?? ''), 'section 3’s opening paragraph, as /privacy/ shows it').toBe(
      markup(opening?.outerHTML ?? ''),
    );
    expect(textOf(quote), 'the policy’s "By default"').toMatch(/^By default the Extension makes no outbound network connections/u);
    expect(quote?.querySelectorAll('[id]').length ?? -1, 'no second copy of a policy anchor').toBe(0);
    expect(section?.querySelector('a[href="/privacy/#network"]'), 'a link to section 3').toBeTruthy();
    expect(section?.querySelector('a[href="/privacy/#all-pdfs"]'), 'a link to where the cases start').toBeTruthy();
  });

  it('restates nothing of the policy in its own words: a lead-in and a pointer only', () => {
    const section = sectionOf('what-it-contacts');
    const own = Array.from(section?.querySelectorAll('p, li') ?? [])
      .filter((el) => !el.closest('[data-verbatim]'))
      .map((el) => textOf(el));
    expect(own, 'the lead-in and the pointer to sections 3.1 to 3.5').toEqual([
      'Section 3 of the privacy policy opens with this paragraph. Here it is, word for word:',
      'Each case it names is described in full in sections 3.1 to 3.5 of the policy.',
    ]);
  });
});

describe('about page: could this change?', () => {
  it('answers with the store and the policy’s section 9, in its own terms', () => {
    const section = sectionOf('could-this-change');
    expect(collapse(section?.querySelector('h2')?.textContent)).toBe('Could this change?');
    const text = textOf(section);
    expect(text, 'the version stays as it is until an update through the store (README line 132)').toMatch(
      /stays as it is until a new one comes through the Chrome Web Store/u,
    );
    expect(text).toContain('in any material way');
    expect(text).toMatch(/“Last updated”/u);
    expect(section?.querySelector('a[href="/privacy/#changes"]'), 'a link to section 9').toBeTruthy();
    expect(section?.querySelector(`time[datetime="${policySource.lastUpdated}"]`), 'the policy’s last updated day').toBeTruthy();
  });
});

describe('about page: no appeal', () => {
  it('has no store link in main but the end band’s, which carries the page’s tag and position', () => {
    const links = Array.from(doc.querySelectorAll(`main a[href^="${site.store.url}"]`));
    expect(links.length, 'the end band’s store link').toBeGreaterThan(0);
    for (const link of links) {
      expect(link.closest('[data-block="end"]'), 'a store link outside the end band').not.toBeNull();
      expect(link.getAttribute('href')).toContain('utm_campaign=about');
      expect(link.getAttribute('data-umami-event-position')).toBe('end');
    }
  });
});

describe('about page: how a visitor reaches it', () => {
  it('is linked from the header, the footer and the home page’s "Who makes it"', () => {
    expect(isLive('about')).toBe(true);
    const header = home.querySelector('header nav a[href="/about/"]');
    expect(collapse(header?.textContent), 'the header link').toBe('Is it private?');
    const footer = home.querySelector('footer a[href="/about/#how-to-check"]');
    expect(collapse(footer?.textContent), 'the footer link to the checks').toBe('How to check nothing is uploaded');
    expect(collapse(home.querySelector('footer a[href="/about/"]')?.textContent)).toBe('Who makes it');
    const who = home.querySelector('main [data-block="who-makes-it"] a[href="/about/"]');
    expect(collapse(who?.textContent), 'the home page’s link').toBe(PAGE.headline);
  });
});

describe('policySection', () => {
  const html =
    '<h2 id="a">A</h2><p>one</p><h3 id="b">B</h3><p>two</p><h3 id="c">C</h3><p>three</p><h2 id="d">D</h2><p>four</p>';

  it('returns a section’s body up to the next heading of the same or a higher level', () => {
    expect(policySection(html, 'a'), 'an H2 keeps its H3s').toBe('<p>one</p><h3 id="b">B</h3><p>two</p><h3 id="c">C</h3><p>three</p>');
    expect(policySection(html, 'b'), 'an H3 stops at the next H3').toBe('<p>two</p>');
    expect(policySection(html, 'c'), 'an H3 stops at the next H2').toBe('<p>three</p>');
    expect(policySection(html, 'd'), 'the last section runs to the end').toBe('<p>four</p>');
  });

  it('refuses an id that is not a heading, or a section with no body', () => {
    expect(() => policySection(html, 'missing')).toThrow(/missing/u);
    expect(() => policySection('<h2 id="a">A</h2><h2 id="b">B</h2>', 'a')).toThrow(/a/u);
  });
});

describe('policyOpening', () => {
  const html = '<h2 id="a">A</h2><p>one</p><p>two</p><h3 id="b">B</h3><ul><li>x</li></ul><h2 id="c">C</h2><p>three</p>';

  it('returns the first paragraph of a section', () => {
    expect(policyOpening(html, 'a')).toBe('<p>one</p>');
    expect(policyOpening(html, 'c')).toBe('<p>three</p>');
  });

  it('refuses a section that does not open with a paragraph, or an id that is not a heading', () => {
    expect(() => policyOpening(html, 'b')).toThrow(/b/u);
    expect(() => policyOpening(html, 'missing')).toThrow(/missing/u);
  });
});
