/**
 * The privacy page's "On this page" list: which section it marks as the one
 * being read (src/lib/on-this-page.ts), and its links in the built page.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { sectionInView } from '../src/lib/on-this-page.ts';
import { parseHtml } from './lib/html.ts';
import { DIST } from './lib/paths.ts';

const FILE = join(DIST, 'privacy', 'index.html');
const doc = parseHtml(existsSync(FILE) ? readFileSync(FILE, 'utf8') : '<!DOCTYPE html><html><body></body></html>');
const collapse = (text: string | null | undefined): string => (text ?? '').replace(/\s+/gu, ' ').trim();

describe('sectionInView', () => {
  it('marks none while the reader is above the first heading', () => {
    expect(sectionInView({ tops: [300, 900, 1500], line: 200, atEnd: false })).toBe(-1);
  });

  it('marks the last heading that has reached the reading line', () => {
    expect(sectionInView({ tops: [-400, 120, 700], line: 200, atEnd: false })).toBe(1);
    expect(sectionInView({ tops: [-400, 200, 700], line: 200, atEnd: false }), 'a heading on the line counts').toBe(1);
  });

  it('marks the last section at the foot of the page', () => {
    expect(sectionInView({ tops: [-900, -300, 400], line: 200, atEnd: true })).toBe(2);
  });

  it('marks none on a page with no headings', () => {
    expect(sectionInView({ tops: [], line: 200, atEnd: true })).toBe(-1);
  });
});

describe('privacy page: On this page', () => {
  const nav = (): Element | null => doc.querySelector('main nav[aria-labelledby="on-this-page"]');

  it('lists each numbered section of the policy and This website, linking each heading by its own words', () => {
    const links = Array.from(nav()?.querySelectorAll('a') ?? []);
    const wanted = Array.from(doc.querySelectorAll('main [data-verbatim] h2[id], main h2#this-website'));
    expect(wanted.length, 'the policy’s eleven sections and This website').toBe(12);
    expect(links.map((link) => link.getAttribute('href'))).toEqual(wanted.map((heading) => `#${heading.id}`));
    expect(links.map((link) => collapse(link.textContent))).toEqual(
      wanted.map((heading) => collapse(heading.textContent)),
    );
  });

  it('is a disclosure a phone opens, named “On this page”, that needs no script to reach a section', () => {
    const box = nav()?.querySelector('details');
    expect(box, 'a details element').toBeTruthy();
    expect(collapse(box?.querySelector('summary')?.textContent), 'its summary, before a script names the section').toBe(
      'On this page',
    );
    expect(collapse(doc.querySelector('#on-this-page')?.textContent)).toBe('On this page');
    expect(nav()?.querySelector('[aria-current]') ?? null, 'nothing is marked in the built page').toBeNull();
  });

  it('comes before the policy, beside it', () => {
    const block = doc.querySelector('main [data-verbatim]');
    const list = nav();
    expect(Boolean(list && block && list.compareDocumentPosition(block) & 4), 'the list, then the policy').toBe(true);
    expect(list?.parentElement, 'list and policy share one layout').toBe(block?.closest('.policy-layout') ?? undefined);
  });
});
