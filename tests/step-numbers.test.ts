/**
 * What a screen reader hears of each numbered step. The pages point back to
 * steps by number ("Save reads the file back and checks it (step 4)."), so
 * each step's heading carries its number, "Step 4", where heading navigation
 * and reading in order both reach it, and the visible number beside it is not
 * read a second time. Global setup has built dist/; these checks read the
 * built HTML of every page that holds a step.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseHtml } from './lib/html.ts';
import { DIST } from './lib/paths.ts';

interface BuiltPage {
  address: string;
  doc: Document;
}

/** Every built page that holds a step, by its address. */
const PAGES: BuiltPage[] = readdirSync(DIST, { recursive: true, encoding: 'utf8' })
  .filter((file) => file === 'index.html' || file.endsWith('/index.html'))
  .sort()
  .map((file) => ({ file, html: readFileSync(join(DIST, file), 'utf8') }))
  .filter(({ html }) => html.includes('data-part="step"'))
  .map(({ file, html }) => ({ address: `/${file.slice(0, -'index.html'.length)}`, doc: parseHtml(html) }));

/** The text a screen reader reads of a node: all of it but what `aria-hidden="true"` or `hidden` takes out. */
function heard(node: Node): string {
  if (node.nodeType === 3) return node.textContent ?? '';
  if (node.nodeType !== 1) return '';
  const element = node as Element;
  if (element.getAttribute('aria-hidden') === 'true' || element.hasAttribute('hidden')) return '';
  return Array.from(element.childNodes).map(heard).join('');
}

/** The text nodes a screen reader reads inside `root`, leaving out `skip` and what it holds. */
function heardTextNodes(root: Node, skip: Element): string[] {
  if (root === skip) return [];
  if (root.nodeType === 3) return [root.textContent ?? ''];
  if (root.nodeType !== 1) return [];
  const element = root as Element;
  if (element.getAttribute('aria-hidden') === 'true' || element.hasAttribute('hidden')) return [];
  return Array.from(element.childNodes).flatMap((child) => heardTextNodes(child, skip));
}

const collapse = (value: string): string => value.replace(/\s+/g, ' ').trim();

describe('step numbers: what a screen reader hears', () => {
  it('finds the built pages that hold steps', () => {
    expect(PAGES.length, 'dist/ must hold at least one page with a step (li[data-part="step"])').toBeGreaterThan(0);
  });

  it.each(PAGES)('$address: each step heading starts with "Step N", and the number is heard once', ({ address, doc }) => {
    const steps = Array.from(doc.querySelectorAll('li[data-part="step"]'));
    expect(steps.length, `${address}: the page holds steps`).toBeGreaterThan(0);
    for (const step of steps) {
      const list = Array.from(step.parentElement?.children ?? []).filter((child) => child.matches('li[data-part="step"]'));
      const n = list.indexOf(step) + 1;
      const heading = step.querySelector('h3');
      expect(heading, `${address} step ${n}: a heading`).not.toBeNull();
      const name = collapse(heard(heading as Element));
      expect(
        name,
        `${address} step ${n}: a screen reader hears its heading as "${name}", which does not start with "Step ${n}" and a space, so a pointer such as "(step ${n})" names a number it never announces`,
      ).toMatch(new RegExp(`^Step ${n}(?![0-9])[:.]? \\S`));
      const again = heardTextNodes(step, heading as Element).filter((text) => text.trim() === String(n));
      expect(
        again,
        `${address} step ${n}: outside the heading the item is also heard as a bare "${n}", so the number is read twice`,
      ).toEqual([]);
    }
  });
});
