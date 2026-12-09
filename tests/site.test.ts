/**
 * The built site keeps every rule. Global setup has just built dist/; each
 * rule is its own test so a failure names the rule and lists the pages.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { site } from '../src/config/site.ts';
import { siteRules } from './lib/expectations.ts';
import { DIST } from './lib/paths.ts';
import { checkSite, fontTotal, RULES, type RuleId } from './lib/site-rules.ts';

const rules = siteRules();
const violations = checkSite(DIST, rules);

describe('the built site', () => {
  for (const [rule, description] of Object.entries(RULES) as [RuleId, string][]) {
    it(`${rule}: ${description}`, () => {
      expect(violations.filter((violation) => violation.rule === rule)).toEqual([]);
    });
  }

  it('measures the two font files', () => {
    const fonts = fontTotal(DIST);
    console.log(
      `Fonts: ${fonts.files.map((f) => `${f.file} ${f.bytes} B`).join(', ')}; total ${fonts.bytes} B (${(fonts.bytes / 1000).toFixed(1)} KB)`,
    );
    expect(fonts.files).toHaveLength(2);
    expect(fonts.bytes).toBeLessThanOrEqual(rules.maxFontBytes);
  });

  it('writes no counter script while the Umami website ID is empty', () => {
    if (site.counter.websiteId.trim() !== '') return;
    for (const page of rules.pages) {
      const file = page.path.endsWith('/') ? join(DIST, page.path, 'index.html') : join(DIST, page.path);
      const html = readFileSync(file, 'utf8');
      for (const host of site.counter.hosts) expect(html, `${page.path} mentions ${host}`).not.toContain(host);
    }
  });
});
