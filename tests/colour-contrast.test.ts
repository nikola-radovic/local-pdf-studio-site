/**
 * Text colours against their backgrounds, from the tokens themselves: light mode,
 * dark mode and the ink sections (`.section-ink` in base.css). Small text needs
 * 4.5 to 1 (WCAG 2.2, 1.4.3); DESIGN.md's Colour holds the measured figures.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT } from './lib/paths.ts';

const tokensCss = readFileSync(resolve(ROOT, 'src/styles/tokens.css'), 'utf8');
const baseCss = readFileSync(resolve(ROOT, 'src/styles/base.css'), 'utf8');

/** The custom properties declared in the first `selector {` block after `from`. */
function declarations(css: string, selector: string, from = 0): Map<string, string> {
  const start = css.indexOf(`${selector} {`, from);
  if (start < 0) throw new Error(`no ${selector} block`);
  const end = css.indexOf('}', start);
  const values = new Map<string, string>();
  for (const match of css.slice(start, end).matchAll(/(--[a-z-]+):\s*([^;]+);/g)) {
    values.set(match[1], match[2].trim());
  }
  return values;
}

const light = declarations(tokensCss, ':root');
const dark = new Map([...light, ...declarations(tokensCss, ':root', tokensCss.indexOf('prefers-color-scheme: dark'))]);
const inkSection = (mode: Map<string, string>) => new Map([...mode, ...declarations(baseCss, '.section-ink')]);

function resolveColour(mode: Map<string, string>, name: string): string {
  let value = mode.get(name);
  for (let depth = 0; value?.startsWith('var('); depth += 1) {
    if (depth > 10) throw new Error(`${name} does not resolve`);
    value = mode.get(value.slice(4, -1).trim());
  }
  if (!value || !/^#[0-9a-f]{6}$/i.test(value)) throw new Error(`${name} is not a colour: ${value}`);
  return value.toLowerCase();
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

const modes = { light, dark, 'an ink section in light mode': inkSection(light), 'an ink section in dark mode': inkSection(dark) };

describe('colour contrast of the accent (accent-coral-below-text-contrast)', () => {
  it('measures the extension coral as the ticket did: 3.52 under white, 3.37 on paper', () => {
    expect(ratio('#ffffff', '#ff385c')).toBeCloseTo(3.52, 2);
    expect(ratio('#ff385c', '#fbfaf7')).toBeCloseTo(3.37, 2);
  });

  it('keeps the coral as the button fill in both modes', () => {
    expect(resolveColour(light, '--button-fill')).toBe('#ff385c');
    expect(resolveColour(dark, '--button-fill')).toBe('#ff385c');
  });

  for (const [mode, values] of Object.entries(modes)) {
    it(`gives a button label 4.5 to 1 on its fill and its hover fill (${mode})`, () => {
      const label = resolveColour(values, '--button-label');
      expect(ratio(label, resolveColour(values, '--button-fill'))).toBeGreaterThanOrEqual(4.5);
      expect(ratio(label, resolveColour(values, '--button-fill-hover'))).toBeGreaterThanOrEqual(4.5);
    });

    it(`gives link text 4.5 to 1 on paper and desk (${mode})`, () => {
      const link = resolveColour(values, '--link');
      expect(ratio(link, resolveColour(values, '--paper'))).toBeGreaterThanOrEqual(4.5);
      expect(ratio(link, resolveColour(values, '--desk'))).toBeGreaterThanOrEqual(4.5);
    });
  }

  it('draws light-mode links in ink with a coral underline', () => {
    expect(resolveColour(light, '--link')).toBe(resolveColour(light, '--ink'));
    expect(resolveColour(light, '--link-line')).toBe('#ff385c');
    expect(baseCss).toMatch(/\ba \{[^}]*text-decoration-color: var\(--link-line\);/);
  });

  it("gives the home drawing's dimmed paragraphs 4.5 to 1 on the sheet (home-drawing-dimmed-text-alternative-omits-its-words)", () => {
    // The drawing stays light in both modes, so one pair holds for both.
    const dim = resolveColour(light, '--sheet-ink-dim');
    expect(ratio(dim, resolveColour(light, '--sheet'))).toBeGreaterThanOrEqual(4.5);
    expect(dim, 'an existing value: the soft ink').toBe(resolveColour(light, '--ink-soft'));
  });

  it('never sets text in the coral itself: an underline, a bar or an arrow only', () => {
    const sources = [baseCss, tokensCss];
    for (const css of sources) {
      expect(css).not.toMatch(/(?<![-\w])color:\s*var\(--coral\)/);
    }
  });
});

describe('the stated contrast figures (design-contrast-figures-differ-from-measured)', () => {
  const designMd = readFileSync(resolve(ROOT, 'DESIGN.md'), 'utf8');
  const one = (fg: string, bg: string): string => (Math.round(ratio(fg, bg) * 10) / 10).toFixed(1);
  const c = (name: string, mode = light): string => resolveColour(mode, name);
  /** The line of a file that declares or names `anchor`, and the figures it must state. */
  const lineOf = (text: string, anchor: string): string => text.split('\n').find((line) => line.includes(anchor)) ?? '';
  const commentFrom = (anchor: string): string => {
    const at = tokensCss.indexOf(anchor);
    return at < 0 ? '' : tokensCss.slice(Math.max(0, tokensCss.lastIndexOf('/*', at)), at + anchor.length + 200);
  };

  it("gives each token comment's figure as the tokens measure", () => {
    const cases: [string, string][] = [
      [lineOf(tokensCss, '--ink: #'), `${one(c('--ink'), c('--paper'))} on paper`],
      [lineOf(tokensCss, '--ink-soft: #'), `${one(c('--ink-soft'), c('--paper'))} on paper, ${one(c('--ink-soft'), c('--desk'))} on desk`],
      [lineOf(tokensCss, '--rule-strong: #'), `${one(c('--rule-strong'), c('--paper'))} on paper`],
      [commentFrom('--coral: #'), `${one(c('--coral'), c('--paper'))} on paper and ${one(c('--coral'), c('--desk'))} on desk`],
      [lineOf(tokensCss, 'A link is ink with a coral underline'), `${one(c('--ink'), c('--paper'))} on paper, ${one(c('--ink'), c('--desk'))} on desk`],
      [lineOf(tokensCss, '--button-quiet-hover: #'), `ink on it ${one(c('--ink'), c('--button-quiet-hover'))}`],
      [lineOf(tokensCss, '--sheet-ink-dim: #'), `${one(c('--sheet-ink-dim'), c('--sheet'))} on sheet`],
      [lineOf(tokensCss, '--dark-ink: #'), `${one(c('--dark-ink'), c('--dark-paper'))} on dark paper, ${one(c('--dark-ink'), c('--dark-desk'))} on dark desk`],
      [lineOf(tokensCss, '--dark-ink-soft: #'), `${one(c('--dark-ink-soft'), c('--dark-paper'))} on dark paper, ${one(c('--dark-ink-soft'), c('--dark-desk'))} on dark desk`],
      [lineOf(tokensCss, '--dark-rule: #'), `${one(c('--dark-rule'), c('--dark-paper'))} and ${one(c('--dark-rule'), c('--dark-desk'))}`],
      [lineOf(tokensCss, '--dark-link: #'), `${one(c('--dark-link'), c('--dark-paper'))} on dark paper, ${one(c('--dark-link'), c('--dark-desk'))} on dark desk`],
      [lineOf(tokensCss, '--dark-button-quiet-hover: #'), `dark ink on it ${one(c('--dark-ink'), c('--dark-button-quiet-hover'))}`],
    ];
    for (const [line, figure] of cases) expect(line, `the comment states ${figure}`).toContain(figure);
  });

  it("gives DESIGN.md's Colour tables the figures the tokens measure", () => {
    const row = (name: string): string => lineOf(designMd, `| ${name} |`);
    expect(row('Coral')).toContain(`${one(c('--coral'), c('--paper'))} on paper, ${one(c('--coral'), c('--desk'))} on desk`);
    expect(row('Ink')).toContain(`${one(c('--ink'), c('--paper'))} on paper`);
    expect(row('Ink, soft')).toContain(`${one(c('--ink-soft'), c('--paper'))} on paper, ${one(c('--ink-soft'), c('--desk'))} on desk`);
    expect(row('Rule, strong')).toContain(`${one(c('--rule-strong'), c('--paper'))} on paper`);
    expect(lineOf(designMd, "| Outlined button's hover |")).toContain(`ink on it ${one(c('--dark-ink'), c('--dark-button-quiet-hover'))}`);
  });
});
