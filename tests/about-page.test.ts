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
import { site, taggedStoreUrl } from '../src/config/site.ts';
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
      'Who makes Local PDF Studio and three ways to check for yourself that your PDFs are never uploaded: go offline, watch the PDF’s tab, read the permissions.',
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
  it('names the maker and gives their address as text, both from the site config; the footer links it', () => {
    // The owner, 15 December 2026: no links in a section's text, as on the home page, but the
    // store's badge's two (the listing and the publisher guide; see the section 1 check below).
    const section = sectionOf('who-makes-it');
    expect(section, 'a section headed "Who makes it" (#who-makes-it)').not.toBeNull();
    expect(collapse(section?.querySelector('h2')?.textContent)).toBe('Who makes it');
    expect(textOf(section), 'the maker’s name').toContain(site.maker.name);
    expect(textOf(section), 'the maker’s address').toContain(site.maker.email);
    expect(doc.querySelector(`footer a[href="mailto:${site.maker.email}"]`), 'the footer’s mailto link').toBeTruthy();
  });

  it('says, from section 1 of the policy, that the developer receives no data, with a button to that section', () => {
    const section = sectionOf('who-makes-it');
    const text = textOf(section);
    expect(text).toMatch(/does not collect, receive or have access to/u);
    expect(text).toMatch(/no account system, no login, no usage tracking and no error reporting service/u);
    // The section's text links nothing (the owner, 15 December 2026) but the store's badge: while
    // `site.store.badge` is set, its quote links the listing and its guide sentence the guide
    // (tests/store-badge.test.ts). The button to section 1 comes last.
    const badge = site.store.badge;
    const links = Array.from(section?.querySelectorAll('a') ?? []);
    expect(
      links.map((a) => a.getAttribute('href')),
      'the badge’s two links while it is set, then the button to section 1',
    ).toEqual([...(badge ? [taggedStoreUrl(PAGE.campaign), badge.guide.url] : []), '/privacy/#collection']);
    expect(links.at(-1)?.classList.contains('button'), 'the last is a button').toBe(true);
    for (const link of links.slice(0, -1)) {
      expect(link.classList.contains('button'), `the badge’s link to ${link.getAttribute('href')} is text, not a button`).toBe(false);
    }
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
    expect(step?.querySelector('a.card-target[href="#what-it-contacts"]'), 'the card links "What the extension can contact"').toBeTruthy();
  });

  it('draws each check as the home page’s: one link over the card, its key phrase in ink, no link in the text', () => {
    for (const [index, step] of steps().entries()) {
      const links = Array.from(step.querySelectorAll('a'));
      expect(links.length, `check ${index + 1} has one link`).toBe(1);
      expect(links[0]?.classList.contains('card-target'), `check ${index + 1}: the link covers the card`).toBe(true);
      expect(collapse(step.querySelector('strong.key')?.textContent), `check ${index + 1} emphasises one phrase`).not.toBe('');
    }
  });

  it('gives the Network panel’s steps, Chrome’s guide with the day it was read, and this site’s own six saves', () => {
    const step = steps()[1] ?? null;
    const text = textOf(step);
    const bold = Array.from(step?.querySelectorAll('strong') ?? []).map((el) => collapse(el.textContent));
    expect(bold, 'the menu entry and the tab, in bold').toEqual(expect.arrayContaining(['Inspect', 'Network']));
    expect(step?.querySelector('a[href="https://developer.chrome.com/docs/devtools/open"]'), 'Chrome’s guide to opening DevTools').toBeTruthy();
    expect(step?.querySelector('time[datetime="2026-12-10"]'), 'the day the guide was read').toBeTruthy();
    expect(
      text,
      'no Chrome fact the card’s one guide does not give: "only while it is open" is the Network guide’s, which the card no longer links',
    ).not.toMatch(/while it is open/u);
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
    expect(step?.querySelector('a.card-target[href="/privacy/#permissions"]'), 'the card links section 6 on the privacy page').toBeTruthy();
  });
});

describe('about page: what the Network check covers (network-check-shows-the-tab-only)', () => {
  it('says the panel lists the PDF tab’s requests only, not the extension’s background ones (README line 87)', () => {
    const step = textOf(sectionOf('how-to-check')?.querySelectorAll('[data-part="step"]')[1] ?? null);
    expect(step).toMatch(
      /The panel lists that tab’s requests only, not the extension’s background ones, such as fetching a PDF link you chose to open in it\./u,
    );
    const description = doc.querySelector('meta[name="description"]')?.getAttribute('content') ?? '';
    expect(description, 'the description names the tab it watches').toMatch(/watch the PDF’s tab/u);
    expect(description, 'not the whole network').not.toMatch(/watch the network/u);
    expect(description.length).toBeLessThanOrEqual(155);
  });
});

describe('about page: what the extension can contact', () => {
  it('quotes the opening paragraph of section 3 word for word, in shorter paragraphs with its main points in bold, and links it', () => {
    const section = sectionOf('what-it-contacts');
    expect(collapse(section?.querySelector('h2')?.textContent)).toBe('What the extension can contact');
    const quote = section?.querySelector('[data-verbatim]') ?? null;
    expect(quote, 'the quote sits in an element marked data-verbatim').not.toBeNull();
    const opening = privacy.querySelector('main h2#network')?.nextElementSibling ?? null;
    expect(opening?.tagName, 'section 3 opens with a paragraph on /privacy/').toBe('P');
    // The owner, 15 December 2026: split into paragraphs, the main points emphasised. The words stay the policy's.
    expect(textOf(quote), 'section 3’s opening paragraph, word for word as /privacy/ shows it').toBe(textOf(opening));
    const paragraphs = Array.from(quote?.querySelectorAll(':scope > p') ?? []).map((p) => textOf(p));
    expect(paragraphs.length, 'four paragraphs, each starting on one of its sentences').toBe(4);
    expect(paragraphs.slice(1).map((p) => p.split(' ').slice(0, 4).join(' '))).toEqual([
      'Text recognition (OCR) is',
      'The only network requests',
      'Translation (Section 3.3) runs',
    ]);
    const bold = Array.from(quote?.querySelectorAll('strong') ?? []).map((el) => textOf(el));
    expect(bold, 'the policy’s own bold, and the main points').toEqual(
      expect.arrayContaining(['no outbound network connections', 'forbids loading or executing remote code', 'the ones you trigger yourself']),
    );
    expect(textOf(section), 'the lead-in says the breaks and the bold are this page’s').toMatch(
      /splits it into shorter paragraphs and sets its main points in bold/u,
    );
    expect(textOf(quote), 'the policy’s "By default"').toMatch(/^By default the Extension makes no outbound network connections/u);
    expect(quote?.querySelectorAll('[id]').length ?? -1, 'no second copy of a policy anchor').toBe(0);
    const links = Array.from(section?.querySelectorAll('a') ?? []);
    expect(links.map((a) => a.getAttribute('href')), 'one link: the button to section 3, which holds 3.1 to 3.5').toEqual([
      '/privacy/#network',
    ]);
    expect(links[0]?.classList.contains('button'), 'it is a button').toBe(true);
  });

  it('restates nothing of the policy in its own words: a lead-in and a pointer only', () => {
    const section = sectionOf('what-it-contacts');
    const own = Array.from(section?.querySelectorAll('p, li') ?? [])
      .filter((el) => !el.closest('[data-verbatim]'))
      .map((el) => textOf(el));
    expect(own, 'the lead-in, the pointer to sections 3.1 to 3.5 and the button').toEqual([
      'Section 3 of the privacy policy opens with the paragraph below, quoted word for word. This page splits it into shorter paragraphs and sets its main points in bold.',
      'Each case it names is described in full in sections 3.1 to 3.5 of the policy.',
      'Read section 3 of the privacy policy',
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
    const links = Array.from(section?.querySelectorAll('a') ?? []);
    expect(links.map((a) => a.getAttribute('href')), 'one link: the button to section 9').toEqual(['/privacy/#changes']);
    expect(links[0]?.classList.contains('button'), 'it is a button').toBe(true);
    expect(section?.querySelector(`time[datetime="${policySource.lastUpdated}"]`), 'the policy’s last updated day').toBeTruthy();
  });
});

describe('about page: no appeal', () => {
  it('has no store button in main but the end band’s; the badge’s quote links the listing as its source', () => {
    const links = Array.from(doc.querySelectorAll(`main a[href^="${site.store.url}"]`));
    expect(links.filter((link) => link.closest('[data-block="end"]')).length, 'the end band’s store link').toBeGreaterThan(0);
    for (const link of links) {
      expect(link.getAttribute('href')).toContain('utm_campaign=about');
      if (link.closest('[data-block="end"]')) {
        expect(link.getAttribute('data-umami-event-position')).toBe('end');
        continue;
      }
      // The one other: the store's badge quote, while `site.store.badge` is set (tests/store-badge.test.ts).
      expect(
        link.closest('[data-block="who-makes-it"] p[data-part="store-badge"]'),
        'a store link outside the end band and the badge’s quote',
      ).not.toBeNull();
      expect(link.classList.contains('button'), 'the badge’s link is text, not a button').toBe(false);
      expect(link.getAttribute('data-umami-event-position')).toBe('badge');
    }
    expect(links.filter((link) => !link.closest('[data-block="end"]')).length, 'the badge’s one link, while it is set').toBe(
      site.store.badge ? 1 : 0,
    );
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
    expect(collapse(who?.textContent), 'the home page’s Learn more button (the owner, 15 December 2026)').toBe(
      'Learn more about who makes it',
    );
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
