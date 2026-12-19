/**
 * The footer's check day (footer-check-date-predates-pages-published-later). Every page's footer
 * says "pages checked on <day>", from `site.extension.checkedOn`. No live page may give a day
 * before it first existed: a job page's `published` in the registry, or, for a page without one,
 * the day its page file was first committed. Each job page's article is modified on the later of
 * the check day and its own `published` day (JobPageLayout.astro), so it follows the footer.
 *
 * The same check as .claude/repro/footer-check-date.sh, against the suite's build. Global setup
 * has built dist/; the first commit of a page file is read from this repository's history.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { site } from '../src/config/site.ts';
import { livePages } from '../src/lib/registry.ts';
import { parseHtml } from './lib/html.ts';
import { DIST, ROOT } from './lib/paths.ts';

function builtHtml(path: string): string {
  const file = join(DIST, path, 'index.html');
  expect(existsSync(file), `${file} is built`).toBe(true);
  return existsSync(file) ? readFileSync(file, 'utf8') : '';
}

/** The page file an address is built from. */
function sourceOf(path: string): string {
  return path === '/' ? 'src/pages/index.astro' : `src/pages${path}index.astro`;
}

/** The day (YYYY-MM-DD) of the commit that first added a file. */
function firstCommitDay(file: string): string {
  const days = execFileSync('git', ['-C', ROOT, 'log', '--diff-filter=A', '--format=%ad', '--date=short', '--', file], {
    encoding: 'utf8',
  })
    .trim()
    .split('\n')
    .filter(Boolean);
  const first = days.at(-1) ?? '';
  expect(first, `a commit adds ${file}`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  return first;
}

/** The day the footer gives as the pages' check day. */
function footerDay(html: string): string {
  const footer = html.slice(html.indexOf('<footer'));
  return /pages checked on\s*<time datetime="(\d{4}-\d{2}-\d{2})"/u.exec(footer)?.[1] ?? '';
}

/** Every object in the page's structured data. */
function structuredData(html: string): Record<string, unknown>[] {
  const found: Record<string, unknown>[] = [];
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) value.forEach(visit);
    else if (value !== null && typeof value === 'object') {
      found.push(value as Record<string, unknown>);
      Object.values(value).forEach(visit);
    }
  };
  for (const script of Array.from(parseHtml(html).querySelectorAll('script[type="application/ld+json"]'))) {
    visit(JSON.parse(script.textContent ?? ''));
  }
  return found;
}

describe('the footer check day (footer-check-date-predates-pages-published-later)', () => {
  it('gives no live page a check day before the page first existed', () => {
    const early: string[] = [];
    for (const page of livePages()) {
      const shown = footerDay(builtHtml(page.path));
      expect(shown, `${page.path}: the footer gives the config's check day`).toBe(site.extension.checkedOn);
      const first = page.published ?? firstCommitDay(sourceOf(page.path));
      const from = page.published ? 'published' : 'first committed';
      if (shown < first) early.push(`${page.path}: checked on ${shown}, ${from} on ${first}`);
    }
    expect(early, 'pages whose footer gives a check day before the page existed').toEqual([]);
  });

  it('dates each job page’s article modified on the later of the check day and its own published day', () => {
    const jobs = livePages().filter((page) => page.published !== undefined);
    expect(jobs.length, 'live job pages').toBeGreaterThan(0);
    for (const page of jobs) {
      const published = page.published ?? '';
      const article = structuredData(builtHtml(page.path)).find((entry) => entry['@type'] === 'Article');
      expect(article, `${page.path}: an Article`).toBeDefined();
      const expected = site.extension.checkedOn > published ? site.extension.checkedOn : published;
      expect(article?.dateModified, `${page.path}: dateModified`).toBe(expected);
      expect(String(article?.dateModified) >= footerDay(builtHtml(page.path)), `${page.path}: not before the footer's day`).toBe(true);
    }
  });
});
