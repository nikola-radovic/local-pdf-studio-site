/**
 * Where a code name of the copied privacy policy may break, on the two pages that
 * show it: /privacy/ whole, and About's quotes of sections 3 and 6. `main code`
 * has `overflow-wrap: anywhere` (src/styles/base.css), so a name wider than its
 * line breaks at whichever letter reaches the edge unless the markup offers a
 * place between its words. Global setup has built dist/; these checks read the
 * built HTML.
 *
 * The figures are measured, not derived (11 December 2026, Chrome, a 320 px
 * window and a 20 px root): a code character is 12.024 px and a line of About's
 * permissions list is 185.0 px, so a name of 15 characters (180.4 px) fits it
 * whole and one of 16 (192.4 px) does not. happy-dom cannot lay text out: a
 * change to the code size, the mono stack or that list's column moves no figure
 * here, and needs the browser sweep again.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseHtml } from './lib/html.ts';
import { DIST } from './lib/paths.ts';

const EMPTY = '<!DOCTYPE html><html><body></body></html>';
const built = (path: string): Document => {
  const file = join(DIST, path);
  return parseHtml(existsSync(file) ? readFileSync(file, 'utf8') : EMPTY);
};
const PAGES = { '/privacy/': built('privacy/index.html'), '/about/': built('about/index.html') } as const;

/** A code name in camel case: letters only, a lowercase letter followed by a capital somewhere inside. */
const CAMEL = /^[A-Za-z]*[a-z][A-Z][A-Za-z]*$/u;
/** The longest name that fits a line of About's permissions list whole (see the header). */
const FITS_A_LINE = 15;
const CHARACTER_PX = 12.024;
const LINE_PX = 185.0;

/** The name with a break point before each capital that follows a lowercase letter. */
const atJoins = (name: string): string => name.replace(/(?<=[a-z])(?=[A-Z])/gu, '<wbr>');

const policyCode = (doc: Document): Element[] => Array.from(doc.querySelectorAll('main [data-verbatim] code'));
const inTable = (code: Element): boolean => code.closest('td, th') !== null;

describe('the policy’s code names break only between their words', () => {
  it('gives a camel-case name too long for a line a break point at each word join, and a shorter one none', () => {
    const wrong: string[] = [];
    for (const [path, doc] of Object.entries(PAGES)) {
      for (const code of policyCode(doc).filter((element) => !inTable(element))) {
        const name = code.textContent ?? '';
        if (!CAMEL.test(name)) continue;
        const shown = code.innerHTML;
        if (name.length > FITS_A_LINE && shown !== atJoins(name)) {
          const width = (name.length * CHARACTER_PX).toFixed(1);
          wrong.push(
            `${path}: "${name}" is ${name.length} characters (${width} px at a 20 px root, wider than About's ` +
              `${LINE_PX.toFixed(1)} px permissions line at 320 px) and is marked "${shown}", not "${atJoins(name)}": ` +
              'without a break point at each join, overflow-wrap: anywhere breaks it at whichever letter reaches the edge',
          );
        }
        if (name.length <= FITS_A_LINE && shown !== name) {
          wrong.push(
            `${path}: "${name}" is ${name.length} characters, which fit a line whole, but is marked "${shown}": a break ` +
              'point would split it mid-sentence instead of moving it to the next line whole',
          );
        }
      }
    }
    expect(wrong).toEqual([]);
  });

  it('keeps each code name in the policy’s table on one line, so the table gives its column the name’s width', () => {
    const cells = policyCode(PAGES['/privacy/']).filter(inTable);
    expect(cells.map((code) => code.textContent), 'the code names in section 2’s table').toEqual([
      'localStorage',
      'localStorage',
      'localStorage',
    ]);
    for (const code of cells) {
      expect(
        code.classList.contains('nowrap') && code.innerHTML === code.textContent,
        `"${code.innerHTML}" in section 2’s table may break: overflow-wrap: anywhere lets the table give its column ` +
          'less than the name (a 135.0 px line for 144.3 px at 320 px and a 20 px root), which split it ' +
          '"localStorag" / "e"; it needs class="nowrap" and no break point',
      ).toBe(true);
    }
  });

  it('covers the permission names the audit saw break, on both pages', () => {
    for (const [path, doc] of Object.entries(PAGES)) {
      const marked = policyCode(doc).map((code) => code.innerHTML);
      expect(marked, `${path}: the 35-letter permission, broken only at its five joins`).toContain(
        'declarative<wbr>Net<wbr>Request<wbr>With<wbr>Host<wbr>Access',
      );
      expect(marked, `${path}: unlimitedStorage, broken only at its join`).toContain('unlimited<wbr>Storage');
      expect(marked, `${path}: a short permission stays whole`).toContain('sidePanel');
    }
  });
});
