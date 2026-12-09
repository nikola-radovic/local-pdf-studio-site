/**
 * Every rule bites: a copy of the build broken in one way fails that rule and
 * no other, and copies changed in harmless ways fail nothing.
 *
 * Each fixture is judged by what its change adds to the build's own result, so
 * a problem in the real build shows once, in site.test.ts, and not again in
 * every fixture here.
 */
import { cpSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { brokenPages, createFixtureSite, passingPages, type FixtureCase } from './fixtures/broken-pages.ts';
import { siteRules } from './lib/expectations.ts';
import { DIST } from './lib/paths.ts';
import { checkSite, RULES, type RuleId, type Violation } from './lib/site-rules.ts';

const workDir = mkdtempSync(join(tmpdir(), 'lps-fixtures-'));
afterAll(() => rmSync(workDir, { recursive: true, force: true }));

const key = (violation: Violation): string => `${violation.rule}|${violation.file}|${violation.message}`;
const buildResult = new Set(checkSite(DIST, siteRules()).map(key));

let count = 0;
/** The violations a fixture's change adds to the build's own. */
function added(fixture: FixtureCase): Violation[] {
  count += 1;
  const dir = join(workDir, String(count));
  cpSync(DIST, dir, { recursive: true });
  fixture.apply(createFixtureSite(dir));
  const base = siteRules();
  return checkSite(dir, fixture.rules ? fixture.rules(base) : base).filter(
    (violation) => !buildResult.has(key(violation)),
  );
}

describe('each rule fails a page that breaks it', () => {
  for (const fixture of brokenPages) {
    it(`${fixture.rule}: ${fixture.name}`, () => {
      const violations = added(fixture);
      const rules = [...new Set(violations.map((violation) => violation.rule))];
      expect(rules, JSON.stringify(violations, null, 2)).toEqual([fixture.rule]);
    });
  }

  it('has at least one broken page for every rule', () => {
    const covered = new Set(brokenPages.map((fixture) => fixture.rule));
    const missing = (Object.keys(RULES) as RuleId[]).filter((rule) => !covered.has(rule));
    expect(missing).toEqual([]);
  });
});

describe('no rule fails a page that keeps them all', () => {
  for (const fixture of passingPages) {
    it(fixture.name, () => {
      expect(added(fixture)).toEqual([]);
    });
  }
});
