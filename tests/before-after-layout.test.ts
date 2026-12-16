/**
 * The before-and-after pair's layout (before-after-overlap, 16 December 2026). On an iPhone's
 * Safari the redact page's caption and the next hairline ran under the two sheets: Safari 26
 * (WebKit 26.4) sized the pair's rows without the sheets that reached them through
 * `grid-template-rows: subgrid`, so the pair was 43 px tall around 226 px sheets at 430 px, at
 * every width from 320 to 1440 px. The same day the owner asked for the sheets to stack on
 * phones, the arrow not drawn there, the caption under both.
 *
 * happy-dom cannot lay a page out, so these read the built CSS that reaches the pair, with the
 * media query each rule sits in. The browser sweep is `.claude/repro/before-after-layout.sh`.
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseHtml } from './lib/html.ts';
import { DIST } from './lib/paths.ts';

interface CssRule {
  selector: string;
  body: string;
  /** The preludes of the @media blocks the rule sits in, outermost first. */
  media: string[];
}

/** Every style rule in a style sheet, with the @media blocks around it. */
function rulesOf(css: string): CssRule[] {
  const rules: CssRule[] = [];
  const stack: string[] = [];
  let i = 0;
  let start = 0;
  while (i < css.length) {
    const ch = css[i];
    if (ch === '{') {
      const prelude = css.slice(start, i).trim();
      if (prelude.startsWith('@')) {
        stack.push(prelude);
        i++;
        start = i;
        continue;
      }
      const end = css.indexOf('}', i);
      rules.push({ selector: prelude, body: css.slice(i + 1, end), media: [...stack] });
      i = end + 1;
      start = i;
      continue;
    }
    if (ch === '}') {
      stack.pop();
      i++;
      start = i;
      continue;
    }
    if (ch === ';' && stack.length === 0) start = i + 1;
    i++;
  }
  return rules;
}

/** The page's own style elements and its linked style sheets. */
function sheetsOf(doc: Document): string[] {
  const sheets = Array.from(doc.querySelectorAll('style')).map((style) => style.textContent ?? '');
  for (const link of Array.from(doc.querySelectorAll('link[rel="stylesheet"]'))) {
    const href = link.getAttribute('href') ?? '';
    if (href.startsWith('/')) sheets.push(readFileSync(join(DIST, href), 'utf8'));
  }
  return sheets;
}

function reaches(rule: CssRule, el: Element): boolean {
  return rule.selector.split(',').some((part) => {
    try {
      return el.matches(part.trim());
    } catch {
      return false;
    }
  });
}

/** The value of a declaration in a rule body, or undefined. */
function declared(body: string, property: string): string | undefined {
  const match = new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]+)`).exec(body);
  return match?.[1]?.trim();
}

/** How many column tracks a grid-template-columns value makes. */
function trackCount(value: string): number {
  let count = 0;
  let depth = 0;
  let token = '';
  const flush = (): void => {
    const t = token.trim();
    token = '';
    if (!t) return;
    const repeat = /^repeat\(\s*(\d+)\s*,/.exec(t);
    count += repeat ? Number(repeat[1]) : 1;
  };
  for (const ch of value) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ' ' && depth === 0) flush();
    else token += ch;
  }
  flush();
  return count;
}

/**
 * A media prelude that holds only from 48em (768 px at the 16 px root) or wider. The build's
 * minifier writes `(min-width: 48em)` as `(width>=48em)`: both are read.
 */
function fromTablet(media: string[]): boolean {
  return media.some((m) => {
    const match = /(?:min-width\s*:|width\s*>=)\s*([\d.]+)(em|rem|px)/.exec(m);
    if (!match) return false;
    const value = Number(match[1]);
    return match[2] === 'px' ? value >= 768 : value >= 48;
  });
}

const pagesWithPair = readdirSync(DIST, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && existsSync(join(DIST, entry.name, 'index.html')))
  .map((entry) => entry.name)
  .filter((name) => readFileSync(join(DIST, name, 'index.html'), 'utf8').includes('data-part="before-after"'));

describe('the before-and-after pair (before-after-overlap)', () => {
  it('is on the pages that show one', () => {
    expect(pagesWithPair.sort(), 'the redact, Edit text and clean-scan pages').toEqual(
      ['clean-up-scanned-pdf', 'edit-pdf-text-same-font', 'redact-pdf-without-adobe'],
    );
  });

  for (const name of pagesWithPair) {
    describe(name, () => {
      const doc = parseHtml(readFileSync(join(DIST, name, 'index.html'), 'utf8'));
      const figure = doc.querySelector('[data-part="before-after"]');
      const pair = figure?.querySelector('.pair');
      const svg = figure?.querySelector('[data-part="mark"] svg');
      const rules = sheetsOf(doc).flatMap(rulesOf);

      it('places nothing through a subgrid: Safari 26 sized the pair without the sheets in it', () => {
        expect(figure, 'the figure').not.toBeNull();
        const inside = [figure, ...Array.from(figure?.querySelectorAll('*') ?? [])].filter((el): el is Element => el !== null);
        const subgrids = rules.filter((rule) => /subgrid/.test(rule.body) && inside.some((el) => reaches(rule, el)));
        expect(
          subgrids.map((rule) => rule.selector),
          'a subgrid left the redact page 43 px tall around 226 px sheets in WebKit 26.4, the caption under them',
        ).toEqual([]);
      });

      it('stacks the sheets below 48em: two or more columns only from 48em', () => {
        expect(pair, 'the pair').not.toBeNull();
        const columns = rules.filter((rule) => pair && reaches(rule, pair) && declared(rule.body, 'grid-template-columns'));
        const sideBySide = columns.filter((rule) => trackCount(declared(rule.body, 'grid-template-columns') ?? '') >= 2);
        expect(sideBySide.length, 'the sheets sit side by side from 48em').toBeGreaterThan(0);
        expect(
          sideBySide.filter((rule) => !fromTablet(rule.media)).map((rule) => `${rule.media.join(' ')} ${rule.selector}`),
          'on a phone the sheets were drawn at half its width, too small to read (the owner, 16 December 2026)',
        ).toEqual([]);
      });

      it('draws the arrow only from 48em, keeping its label for screen readers', () => {
        expect(svg, 'the arrow').not.toBeNull();
        const display = rules.filter((rule) => svg && reaches(rule, svg) && declared(rule.body, 'display'));
        const hiddenOnPhones = display.some((rule) => rule.media.length === 0 && declared(rule.body, 'display') === 'none');
        const shownFromTablet = display.some((rule) => fromTablet(rule.media) && declared(rule.body, 'display') !== 'none');
        expect(hiddenOnPhones, 'no arrow between stacked sheets on a phone').toBe(true);
        expect(shownFromTablet, 'the coral arrow between the sheets from 48em').toBe(true);
        expect(figure?.querySelector('[data-part="mark"] .visually-hidden')?.textContent?.trim(), 'its label').toBeTruthy();
      });

      it('asks for pictures as wide as the page on a phone, where a sheet takes the whole width', () => {
        for (const img of Array.from(figure?.querySelectorAll('[data-part="sheet"] img') ?? [])) {
          const sizes = (img.getAttribute('sizes') ?? '').split(',').map((s) => s.trim());
          expect(sizes.at(-1), 'the size below 48em: the page less its two 16 px sides').toBe('calc(100vw - 2rem)');
        }
      });
    });
  }
});
