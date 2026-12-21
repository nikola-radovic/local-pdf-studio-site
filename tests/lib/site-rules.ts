/**
 * The rules every built page must keep, checked against the HTML in a build
 * folder. `checkSite` returns every violation it finds; the site suite expects
 * none, and the fixture suite expects each broken page to produce its own.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative, resolve, sep } from 'node:path';
import { gzipSync } from 'node:zlib';
import { parseHtml } from './html.ts';
import { readMp4 } from './mp4.ts';

export const RULES = {
  'one-h1': 'exactly one H1',
  title: 'one <title>, at most 60 characters, equal to the registry',
  description: 'one meta description, at most 155 characters, equal to the registry',
  canonical: "the canonical address is the page's own (none on the not-found page, which is noindex)",
  'store-link': "every store link carries the page's campaign tag, except the footer's one plain link",
  'internal-link': 'every internal link and file reference leads to a built file or an element on it',
  picture: 'every picture has a description (alt) and fixed dimensions (width and height)',
  'structured-data': 'structured data parses and declares no FAQ, how-to or rating types',
  'external-request': 'no request to any host other than this site and the page counter',
  sitemap: 'sitemap.xml lists exactly the live pages',
  robots: 'robots.txt allows every crawler and names the sitemap',
  'built-pages': 'every built page is a live registry page, and every live page is built',
  'script-budget': 'at most 10 KB of script per page, measured gzip-compressed',
  'banned-word': "no word from DESIGN.md's banned list in the text, and no \"really\" outside a question heading",
  contraction: 'no contractions in the text (decided once for every page)',
  'plain-words':
    'an acronym from the list is spelled out at its first use, every other word with two capitals is on the exempt list, and no developer word from the list appears',
  'control-name': 'the product\'s name is kept from page translation, and each control name of the extension is bold and kept too',
  'code-text': "code and keyboard text is kept from page translation, except a menu path of Chrome's own on the list",
  'extension-message':
    "each of the extension's on-screen words a page quotes is kept from page translation, copied text included, as is a control name in copied text",
  'repeated-words': 'no ten words in a row appear twice in a page\'s main text',
  'sentence-length': 'no sentence in the main text runs over the word limit',
  figures: 'a range carries its unit on both figures, a figure keeps its unit on its line, and a count of zero is not written as 0',
  'lead-length': "a job page's lead stays within its word limit",
  'top-mark': "the first figure at a page's top carries its coral mark and label",
  video:
    "a film has a poster, a fixed width and height and the browser's controls, downloads nothing before Play, never plays by itself or loops, is one MP4 file with no sound track, and its caption links to its text version on the page",
  'link-preview': 'link-preview tags match the page, and the picture is a 1200 x 630 PNG',
  'font-budget': 'the two font files total at most 110 KB',
  'font-coverage': 'the text uses only characters the fonts carry',
} as const;

export type RuleId = keyof typeof RULES;

export interface Violation {
  rule: RuleId;
  /** Built file, relative to the build folder. */
  file: string;
  message: string;
}

export interface PageExpectation {
  /** Site address: `/`, `/about/`, or `/404.html` for the not-found page. */
  path: string;
  title: string;
  description: string;
  campaign: string;
  /** False for the not-found page: no canonical address, noindex, not in the sitemap. */
  indexed: boolean;
  /** The registry's kind; `job` pages are held to the lead's word limit. */
  kind?: 'home' | 'job' | 'info';
  /** Site path of the link-preview picture; indexed pages only. */
  preview?: string;
}

export interface SiteRules {
  /** `https://localpdfstudio.com` */
  origin: string;
  storeUrl: string;
  utm: { source: string; medium: string };
  /** Hosts besides the site that a page may request: the counter's. */
  counterHosts: readonly string[];
  counterScriptUrl: string;
  /** Gzip size of the counter script, which the build cannot read. */
  counterScriptBytes: number;
  pages: PageExpectation[];
  maxTitle: number;
  maxDescription: number;
  maxScriptBytes: number;
  maxFontBytes: number;
  bannedWords: RegExp;
  /** Words that add nothing ("really"); a question heading keeps the words people ask it in. */
  fillerWords: RegExp;
  contractions: RegExp;
  /** Acronyms a page spells out at first use: "IBANs (international bank account numbers)", "Text recognition (OCR)". */
  acronyms: readonly { acronym: string; spelled: RegExp }[];
  /** Words with two capitals or more that a page may use without spelling them out: "PDF", "MB". */
  exemptAcronyms: readonly { acronym: string }[];
  /** A developer's words, which a page says in plain words instead. */
  developerWords: readonly RegExp[];
  productName: string;
  controlNames: readonly RegExp[];
  /** Code or keyboard text a page leaves open to page translation, by its whole text: a menu path of Chrome's own. */
  translatedCode: readonly { text: string }[];
  /** The extension's on-screen words that are not control names: a dialog's message, a row's label, a setting's name. */
  extensionMessages: readonly RegExp[];
  /** How many words in a row may not appear twice on one page. */
  repeatedRun: number;
  maxSentenceWords: number;
  /** Units a figure carries: a range that gives one on its first figure gives it on the second. */
  units: readonly string[];
  maxLeadWords: number;
}

/* ------------------------------------------------------------------ */
/* Shared helpers                                                       */
/* ------------------------------------------------------------------ */

const STORE_HOSTS = ['chromewebstore.google.com', 'chrome.google.com'];

const BANNED_SCHEMA_TYPES = new Set([
  'FAQPage',
  'QAPage',
  'Question',
  'Answer',
  'HowTo',
  'HowToStep',
  'HowToSection',
  'HowToDirection',
  'HowToTip',
  'HowToSupply',
  'HowToTool',
  'AggregateRating',
  'Rating',
  'Review',
  'CriticReview',
  'UserReview',
  'EmployerAggregateRating',
]);
const BANNED_SCHEMA_KEYS = new Set(['aggregateRating', 'review', 'reviews', 'reviewRating']);

/** Script types that run; any other type (JSON-LD, for one) is data. */
const SCRIPT_TYPES = new Set(['', 'module', 'text/javascript', 'application/javascript']);

/** `<link rel>` values that make the browser fetch something. */
const FETCHING_RELS = new Set([
  'stylesheet',
  'preload',
  'modulepreload',
  'prefetch',
  'prerender',
  'preconnect',
  'dns-prefetch',
  'icon',
  'apple-touch-icon',
  'mask-icon',
  'manifest',
]);

const length = (text: string): number => [...text].length;

function gzipSize(content: string | Buffer): number {
  return gzipSync(content).length;
}

/** All text nodes under an element, joined with spaces so words at block edges stay apart. */
function textOf(root: Element, skip: readonly string[]): string {
  const parts: string[] = [];
  const walk = (node: Node): void => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === 3) {
        parts.push(child.textContent ?? '');
      } else if (child.nodeType === 1) {
        const tag = (child as Element).tagName.toLowerCase();
        if (!skip.includes(tag)) walk(child);
      }
    }
  };
  walk(root);
  return parts.join(' ');
}

/** Elements that hold a run of text of their own: a paragraph, a list item, a heading, a caption, a cell. */
const BLOCKS = 'p, li, h1, h2, h3, h4, h5, h6, figcaption, dt, dd, td, th, blockquote, summary, caption, legend';
/** Text the word rules never read: code, and text copied word for word from another document. */
const NOT_WORDS = 'script, style, template, code, kbd, samp, pre, [data-verbatim]';
/** Code, what a reader types and what a program shows: the words read as they are written, in any language. */
const CODE_TEXT = 'code, kbd, samp, pre';
/** A word, with any parts joined to it by hyphens: "UTF-8", "Wi-Fi", "PDF-only". */
const HYPHENATED_WORD = /[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*/gu;
/** Two capitals or more, as an acronym has: "PDF", "PDFs", "WebP", "ID". */
const acronymShaped = (word: string): boolean => (word.match(/\p{Lu}/gu)?.length ?? 0) >= 2;

/** The text of each block under `root`, in reading order, leaving out `skip` and what the word rules never read. */
function blocksOf(root: Element, skip = ''): string[] {
  const blocks = new Map<Element, string[]>();
  const excluded = skip === '' ? NOT_WORDS : `${NOT_WORDS}, ${skip}`;
  const walk = (node: Node): void => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === 3) {
        const parent = child.parentElement;
        if (!parent) continue;
        const block = parent.closest(BLOCKS) ?? parent;
        const list = blocks.get(block) ?? [];
        list.push(child.textContent ?? '');
        blocks.set(block, list);
      } else if (child.nodeType === 1 && !(child as Element).matches(excluded)) {
        walk(child);
      }
    }
  };
  walk(root);
  // Collapse the source's line breaks and indents, but keep no-break spaces: the figures rule reads them.
  return [...blocks.values()].map((parts) => parts.join('').replace(/[ \t\n\r\f]+/g, ' ').trim()).filter((text) => text !== '');
}

/**
 * The text of each block under `root`, copied text included and code left out (the `code-text`
 * rule holds code), with each text node's place in it, so a match can be traced to its elements.
 */
function blocksWithNodes(root: Element): { text: string; nodes: { start: number; end: number; parent: Element }[] }[] {
  const blocks = new Map<Element, { text: string; nodes: { start: number; end: number; parent: Element }[] }>();
  const walk = (node: Node): void => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === 3 && child.parentElement) {
        const parent = child.parentElement;
        const block = parent.closest(BLOCKS) ?? parent;
        const entry = blocks.get(block) ?? { text: '', nodes: [] };
        const value = child.textContent ?? '';
        entry.nodes.push({ start: entry.text.length, end: entry.text.length + value.length, parent });
        entry.text += value;
        blocks.set(block, entry);
      } else if (child.nodeType === 1 && !(child as Element).matches(`script, style, template, ${CODE_TEXT}`)) {
        walk(child);
      }
    }
  };
  walk(root);
  return [...blocks.values()];
}

/** Text nodes under `root` the word rules read, each with its parent element. */
function textNodesOf(root: Element): { text: string; parent: Element }[] {
  const found: { text: string; parent: Element }[] = [];
  const walk = (node: Node): void => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === 3 && child.parentElement) found.push({ text: child.textContent ?? '', parent: child.parentElement });
      else if (child.nodeType === 1 && !(child as Element).matches(NOT_WORDS)) walk(child);
    }
  };
  walk(root);
  return found;
}

/** Sentences of a block: a full stop, question or exclamation mark, then a space and a capital, a digit or a quote. */
function sentencesOf(block: string): string[] {
  return block.split(/(?<=[.!?])["”’)]?\s+(?=[A-Z0-9“"(])/u).filter((sentence) => sentence.trim() !== '');
}

/** Words for comparing text: lower case, without the punctuation at their edges. */
function wordsOf(text: string): string[] {
  return text
    .toLowerCase()
    .split(/\s+/)
    .map((word) => word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''))
    .filter((word) => word !== '');
}

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function cssUrls(css: string): string[] {
  const urls: string[] = [];
  for (const match of css.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g)) urls.push(match[2]!.trim());
  for (const match of css.matchAll(/@import\s+(['"])([^'"]+)\1/g)) urls.push(match[2]!.trim());
  return urls;
}

function srcsetUrls(srcset: string): string[] {
  return srcset
    .split(',')
    .map((candidate) => candidate.trim().split(/\s+/)[0] ?? '')
    .filter((url) => url !== '');
}

function pngSize(bytes: Buffer): { width: number; height: number } | null {
  const signature = '89504e470d0a1a0a';
  if (bytes.length < 24 || bytes.subarray(0, 8).toString('hex') !== signature) return null;
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

function parseUnicodeRange(value: string): Set<number> {
  const points = new Set<number>();
  for (const part of value.split(',')) {
    const token = part.trim().replace(/^U\+/i, '');
    if (token === '') continue;
    const [start, end] = token.split('-');
    const from = parseInt(start!, 16);
    const to = end === undefined ? from : parseInt(end, 16);
    for (let point = from; point <= to; point += 1) points.add(point);
  }
  return points;
}

type Resolved =
  | { kind: 'internal'; url: URL }
  | { kind: 'external'; url: URL }
  | { kind: 'other'; scheme: string }
  | { kind: 'invalid'; reason: string };

/* ------------------------------------------------------------------ */
/* The checker                                                          */
/* ------------------------------------------------------------------ */

export function checkSite(distDir: string, rules: SiteRules): Violation[] {
  const root = resolve(distDir);
  const violations: Violation[] = [];
  const origin = new URL(rules.origin);
  const docCache = new Map<string, Document>();

  const report = (rule: RuleId, file: string, message: string): void => {
    violations.push({ rule, file, message });
  };

  const fileForPath = (path: string): string =>
    path.endsWith('/') ? join(path, 'index.html').slice(1) : path.slice(1);

  const loadDoc = (file: string): Document => {
    let doc = docCache.get(file);
    if (!doc) {
      doc = parseHtml(readFileSync(join(root, file), 'utf8'));
      docCache.set(file, doc);
    }
    return doc;
  };

  const resolveUrl = (raw: string, pagePath: string): Resolved => {
    const value = raw.trim();
    if (value === '') return { kind: 'invalid', reason: 'empty address' };
    let url: URL;
    try {
      url = new URL(value, new URL(pagePath, origin));
    } catch {
      return { kind: 'invalid', reason: `unparseable address "${value}"` };
    }
    if (url.protocol === 'javascript:') return { kind: 'invalid', reason: `script address "${value}"` };
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return { kind: 'other', scheme: url.protocol };
    }
    if (url.hostname === origin.hostname) return { kind: 'internal', url };
    return { kind: 'external', url };
  };

  /** Built file an internal address leads to, or why it leads nowhere. */
  const targetOf = (url: URL): { file: string } | { error: string } => {
    if (url.protocol !== 'https:') return { error: `${url.href} is not HTTPS` };
    const pathname = decodeURIComponent(url.pathname);
    let file: string;
    if (pathname.endsWith('/')) file = join(pathname, 'index.html');
    else if (extname(pathname) !== '') file = pathname;
    else return { error: `${url.pathname} has no trailing slash` };
    const absolute = resolve(root, `.${sep}${file}`);
    if (!absolute.startsWith(root + sep)) return { error: `${url.pathname} leaves the site` };
    if (!existsSync(absolute) || !statSync(absolute).isFile()) {
      return { error: `${url.pathname} is not built` };
    }
    return { file: relative(root, absolute) };
  };

  /* ---------------- site-wide checks ---------------- */

  const builtHtml = listFiles(root).filter((file) => file.endsWith('.html'));
  const indexedPages = rules.pages.filter((page) => page.indexed);

  // built-pages
  const expectedFiles = new Set(indexedPages.map((page) => fileForPath(page.path)));
  const notFoundFiles = new Set(rules.pages.filter((p) => !p.indexed).map((p) => fileForPath(p.path)));
  for (const file of builtHtml) {
    if (notFoundFiles.has(file)) continue;
    if (!expectedFiles.has(file)) {
      report('built-pages', file, `${file} is built but is not a live page in the registry`);
    }
  }
  for (const page of rules.pages) {
    const file = fileForPath(page.path);
    if (!builtHtml.includes(file)) {
      report('built-pages', file, `${page.path} is live in the registry but ${file} is not built`);
    }
  }

  // sitemap
  const sitemapFile = join(root, 'sitemap.xml');
  if (!existsSync(sitemapFile)) {
    report('sitemap', 'sitemap.xml', 'sitemap.xml is not built');
  } else {
    const xml = readFileSync(sitemapFile, 'utf8');
    if (!/<urlset[^>]+xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9"/.test(xml)) {
      report('sitemap', 'sitemap.xml', 'sitemap.xml has no sitemaps.org <urlset>');
    }
    const locs = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) =>
      m[1]!.replaceAll('&amp;', '&'),
    );
    const expected = indexedPages.map((page) => new URL(page.path, origin).href);
    const seen = new Set<string>();
    for (const loc of locs) {
      if (seen.has(loc)) report('sitemap', 'sitemap.xml', `${loc} is listed twice`);
      seen.add(loc);
      if (!expected.includes(loc)) report('sitemap', 'sitemap.xml', `${loc} is not a live page`);
    }
    for (const url of expected) {
      if (!seen.has(url)) report('sitemap', 'sitemap.xml', `live page ${url} is missing`);
    }
  }

  // robots
  const robotsFile = join(root, 'robots.txt');
  if (!existsSync(robotsFile)) {
    report('robots', 'robots.txt', 'robots.txt is not built');
  } else {
    const robots = readFileSync(robotsFile, 'utf8');
    if (!/^User-agent:\s*\*\s*$/im.test(robots)) report('robots', 'robots.txt', 'no "User-agent: *" group');
    for (const match of robots.matchAll(/^Disallow:\s*(\S+)/gim)) {
      report('robots', 'robots.txt', `disallows ${match[1]}`);
    }
    const sitemapLine = `Sitemap: ${new URL('/sitemap.xml', origin).href}`;
    if (!robots.split(/\r?\n/).some((line) => line.trim() === sitemapLine)) {
      report('robots', 'robots.txt', `does not name the sitemap ("${sitemapLine}")`);
    }
  }

  /* ---------------- per-page checks ---------------- */

  const fontFiles = new Set<string>();

  for (const page of rules.pages) {
    const file = fileForPath(page.path);
    if (!existsSync(join(root, file))) continue; // reported by built-pages
    const doc = loadDoc(file);
    const head = doc.head;

    // one-h1
    const h1s = doc.querySelectorAll('h1').length;
    if (h1s !== 1) report('one-h1', file, `${h1s} H1 elements`);

    // title
    const titles = Array.from(doc.querySelectorAll('title'));
    if (titles.length !== 1) {
      report('title', file, `${titles.length} <title> elements`);
    } else {
      const title = titles[0]!.textContent?.trim() ?? '';
      if (length(title) > rules.maxTitle) {
        report('title', file, `title is ${length(title)} characters, over ${rules.maxTitle}`);
      }
      if (title !== page.title) report('title', file, `title "${title}" differs from the registry's "${page.title}"`);
    }

    // description
    const descriptions = Array.from(doc.querySelectorAll('meta[name="description"]'));
    if (descriptions.length !== 1) {
      report('description', file, `${descriptions.length} meta descriptions`);
    } else {
      const description = descriptions[0]!.getAttribute('content')?.trim() ?? '';
      if (length(description) > rules.maxDescription) {
        report('description', file, `description is ${length(description)} characters, over ${rules.maxDescription}`);
      }
      if (description !== page.description) {
        report('description', file, `description differs from the registry's: "${description}"`);
      }
    }

    // canonical
    const canonicals = Array.from(doc.querySelectorAll('link[rel~="canonical"]'));
    if (page.indexed) {
      const own = new URL(page.path, origin).href;
      if (canonicals.length !== 1) {
        report('canonical', file, `${canonicals.length} canonical links`);
      } else if (canonicals[0]!.getAttribute('href') !== own) {
        report('canonical', file, `canonical is ${canonicals[0]!.getAttribute('href')}, not ${own}`);
      }
    } else {
      if (canonicals.length > 0) report('canonical', file, 'the not-found page names a canonical address');
      const robots = doc.querySelector('meta[name="robots"]')?.getAttribute('content') ?? '';
      if (!/\bnoindex\b/.test(robots)) report('canonical', file, 'the not-found page is not noindex');
    }

    // store-link
    const storeUrl = new URL(rules.storeUrl);
    const plainLinks: Element[] = [];
    for (const anchor of Array.from(doc.querySelectorAll('a[href]'))) {
      const resolved = resolveUrl(anchor.getAttribute('href') ?? '', page.path);
      if (resolved.kind !== 'external' || !STORE_HOSTS.includes(resolved.url.hostname)) continue;
      const url = resolved.url;
      if (url.hostname !== storeUrl.hostname || url.pathname !== storeUrl.pathname) {
        report('store-link', file, `store link ${url.href} is not the listing address`);
        continue;
      }
      if (url.search === '') {
        plainLinks.push(anchor);
        if (!anchor.closest('footer')) report('store-link', file, `untagged store link outside the footer: "${anchor.textContent?.trim()}"`);
        continue;
      }
      const params = url.searchParams;
      const wanted = { utm_source: rules.utm.source, utm_medium: rules.utm.medium, utm_campaign: page.campaign };
      for (const [key, value] of Object.entries(wanted)) {
        if (params.get(key) !== value) {
          report('store-link', file, `store link has ${key}=${params.get(key) ?? '(none)'}, wants ${value}`);
        }
      }
    }
    const plainInFooter = plainLinks.filter((anchor) => anchor.closest('footer')).length;
    if (plainInFooter !== 1) report('store-link', file, `${plainInFooter} plain store links in the footer, wants 1`);

    // internal-link and external-request: gather every address on the page
    const navigations: string[] = [];
    const requests: string[] = [];
    const stylesheets: string[] = [];
    for (const el of Array.from(doc.querySelectorAll('a[href], area[href]'))) navigations.push(el.getAttribute('href')!);
    for (const el of Array.from(doc.querySelectorAll('link[href]'))) {
      const href = el.getAttribute('href')!;
      const rels = (el.getAttribute('rel') ?? '').toLowerCase().split(/\s+/);
      if (rels.some((rel) => FETCHING_RELS.has(rel))) requests.push(href);
      else navigations.push(href);
      if (rels.includes('stylesheet')) stylesheets.push(href);
    }
    const srcSelectors = 'script[src], img[src], source[src], video[src], audio[src], track[src], iframe[src], frame[src], embed[src], input[type="image"][src]';
    for (const el of Array.from(doc.querySelectorAll(srcSelectors))) requests.push(el.getAttribute('src')!);
    for (const el of Array.from(doc.querySelectorAll('img[srcset], source[srcset]'))) requests.push(...srcsetUrls(el.getAttribute('srcset')!));
    for (const el of Array.from(doc.querySelectorAll('video[poster]'))) requests.push(el.getAttribute('poster')!);
    for (const el of Array.from(doc.querySelectorAll('object[data]'))) requests.push(el.getAttribute('data')!);
    for (const el of Array.from(doc.querySelectorAll('form[action]'))) requests.push(el.getAttribute('action')!);
    for (const el of Array.from(doc.querySelectorAll('image[href], use[href]'))) {
      const href = el.getAttribute('href')!;
      if (!href.startsWith('#')) requests.push(href);
    }
    for (const el of Array.from(doc.querySelectorAll('meta[http-equiv="refresh" i]'))) {
      const match = /url\s*=\s*(\S+)/i.exec(el.getAttribute('content') ?? '');
      if (match) requests.push(match[1]!);
    }
    for (const el of Array.from(doc.querySelectorAll('[style]'))) requests.push(...cssUrls(el.getAttribute('style')!));
    const inlineCss = Array.from(doc.querySelectorAll('style')).map((el) => el.textContent ?? '');
    for (const css of inlineCss) requests.push(...cssUrls(css));
    for (const el of Array.from(doc.querySelectorAll('meta[property="og:image"]'))) navigations.push(el.getAttribute('content')!);

    // Same-site stylesheets: their url() and @import are requests too.
    const sheetTexts: string[] = [...inlineCss];
    for (const href of stylesheets) {
      const resolved = resolveUrl(href, page.path);
      if (resolved.kind !== 'internal') continue;
      const target = targetOf(resolved.url);
      if (!('file' in target)) continue;
      const css = readFileSync(join(root, target.file), 'utf8');
      sheetTexts.push(css);
      for (const url of cssUrls(css)) requests.push(new URL(url, resolved.url).href);
    }

    const checkInternal = (raw: string): void => {
      const resolved = resolveUrl(raw, page.path);
      if (resolved.kind === 'invalid') {
        report('internal-link', file, `${resolved.reason}`);
        return;
      }
      if (resolved.kind !== 'internal') return;
      if (raw.trim() === '#') {
        report('internal-link', file, 'link to "#" leads nowhere');
        return;
      }
      const target = targetOf(resolved.url);
      if ('error' in target) {
        report('internal-link', file, `${raw} leads nowhere: ${target.error}`);
        return;
      }
      const hash = decodeURIComponent(resolved.url.hash.slice(1));
      if (hash !== '' && target.file.endsWith('.html')) {
        const targetDoc = loadDoc(target.file);
        const named = Array.from(targetDoc.querySelectorAll('[name]')).some((el) => el.getAttribute('name') === hash);
        if (!targetDoc.getElementById(hash) && !named) {
          report('internal-link', file, `${raw} leads nowhere: no element #${hash} on ${target.file}`);
        }
      }
    };
    for (const raw of [...navigations, ...requests]) checkInternal(raw);

    for (const raw of requests) {
      const resolved = resolveUrl(raw, page.path);
      if (resolved.kind === 'external' && !rules.counterHosts.includes(resolved.url.hostname)) {
        report('external-request', file, `requests ${resolved.url.href}`);
      }
      if (resolved.kind === 'other' && !['data:', 'blob:'].includes(resolved.scheme)) {
        report('external-request', file, `requests a ${resolved.scheme} address: ${raw}`);
      }
    }

    // picture
    for (const img of Array.from(doc.querySelectorAll('img'))) {
      const name = img.getAttribute('src') ?? img.getAttribute('srcset') ?? '(no src)';
      if ((img.getAttribute('alt') ?? '').trim() === '') report('picture', file, `${name} has no description (alt)`);
      for (const dimension of ['width', 'height']) {
        const value = img.getAttribute(dimension) ?? '';
        if (!/^[1-9]\d*$/.test(value)) report('picture', file, `${name} has no fixed ${dimension}`);
      }
    }

    // structured-data
    for (const script of Array.from(doc.querySelectorAll('script[type="application/ld+json"]'))) {
      let data: unknown;
      try {
        data = JSON.parse(script.textContent ?? '');
      } catch (error) {
        report('structured-data', file, `structured data does not parse: ${(error as Error).message}`);
        continue;
      }
      for (const problem of bannedSchema(data)) report('structured-data', file, problem);
    }

    // script-budget
    let scriptBytes = 0;
    const countedFiles = new Set<string>();
    const countModule = (absolutePath: string): void => {
      if (countedFiles.has(absolutePath) || !existsSync(absolutePath)) return;
      countedFiles.add(absolutePath);
      const code = readFileSync(absolutePath);
      scriptBytes += gzipSize(code);
      const text = code.toString('utf8');
      for (const match of text.matchAll(/(?:import|export)\s*(?:[\w*{}\s,$]+from\s*)?["'](\.{1,2}\/[^"']+|\/[^"']+)["']/g)) {
        const spec = match[1]!;
        countModule(spec.startsWith('/') ? join(root, spec) : resolve(absolutePath, '..', spec));
      }
    };
    for (const script of Array.from(doc.querySelectorAll('script'))) {
      const type = (script.getAttribute('type') ?? '').trim().toLowerCase();
      if (!SCRIPT_TYPES.has(type)) continue;
      const src = script.getAttribute('src');
      if (!src) {
        scriptBytes += gzipSize(script.textContent ?? '');
        continue;
      }
      const resolved = resolveUrl(src, page.path);
      if (resolved.kind === 'internal') {
        const target = targetOf(resolved.url);
        if ('file' in target) countModule(join(root, target.file));
      } else if (resolved.kind === 'external' && resolved.url.href === rules.counterScriptUrl) {
        scriptBytes += rules.counterScriptBytes;
      }
    }
    if (scriptBytes > rules.maxScriptBytes) {
      report('script-budget', file, `${scriptBytes} bytes of script (gzip), over ${rules.maxScriptBytes}`);
    }

    // banned-word
    const texts = [
      doc.title,
      blocksOf(doc.body).join(' '),
      ...Array.from(doc.querySelectorAll('meta[name="description"], meta[property^="og:"], meta[name^="twitter:"]')).map(
        (el) => el.getAttribute('content') ?? '',
      ),
      ...Array.from(doc.querySelectorAll('[alt], [aria-label], [title]')).flatMap((el) => [
        el.getAttribute('alt') ?? '',
        el.getAttribute('aria-label') ?? '',
        el.getAttribute('title') ?? '',
      ]),
    ];
    const found = new Set<string>();
    for (const text of texts) {
      for (const match of text.matchAll(new RegExp(rules.bannedWords.source, 'giu'))) found.add(match[0].toLowerCase());
    }
    for (const word of found) report('banned-word', file, `uses "${word}"`);
    const fillers = new Set<string>();
    for (const block of blocksOf(doc.body, '[data-part="question"] h3')) {
      for (const match of block.matchAll(new RegExp(rules.fillerWords.source, 'giu'))) fillers.add(match[0].toLowerCase());
    }
    for (const word of fillers) report('banned-word', file, `uses "${word}" outside a question heading`);

    // The word rules below read the body's text, leaving out code and copied text (`data-verbatim`).
    const bodyBlocks = blocksOf(doc.body);
    const main = doc.querySelector('main');
    const mainBlocks = main ? blocksOf(main, '[data-install-button]') : [];

    // contraction
    for (const block of bodyBlocks) {
      for (const match of block.matchAll(new RegExp(rules.contractions.source, 'giu'))) {
        report('contraction', file, `"${match[0]}" in "${block}"`);
      }
    }

    // plain-words
    const reading = bodyBlocks.join(' ');
    for (const { acronym, spelled } of rules.acronyms) {
      const first = new RegExp(`\\b${acronym}s?\\b`, 'u').exec(reading);
      if (!first) continue;
      const before = reading.slice(0, first.index);
      const after = reading.slice(first.index + first[0].length);
      const spelledBefore = new RegExp(`(?:${spelled.source})\\s*\\(\\s*$`, 'iu').test(before);
      const spelledAfter = new RegExp(`^\\s*\\(\\s*(?:${spelled.source})`, 'iu').test(after);
      if (!spelledBefore && !spelledAfter) {
        report('plain-words', file, `"${first[0]}" is used before it is spelled out: "...${reading.slice(Math.max(0, first.index - 40), first.index + 40)}..."`);
      }
    }
    // A word with two capitals or more that neither list knows: the list above can check only what it holds.
    const knownAcronyms = new Set([...rules.acronyms, ...rules.exemptAcronyms].map(({ acronym }) => acronym));
    const known = (word: string): boolean => knownAcronyms.has(word) || (word.endsWith('s') && knownAcronyms.has(word.slice(0, -1)));
    const unknownAcronyms = new Set<string>();
    for (const block of bodyBlocks) {
      for (const [word] of block.matchAll(HYPHENATED_WORD)) {
        if (!acronymShaped(word) || known(word)) continue;
        // "PDF-only" is a known acronym joined to a plain word; "Wi-Fi" has no such part and is read whole.
        const parts = word.split('-').filter(acronymShaped);
        for (const unknown of parts.length === 0 ? [word] : parts.filter((part) => !known(part))) {
          if (unknownAcronyms.has(unknown)) continue;
          unknownAcronyms.add(unknown);
          report('plain-words', file, `"${unknown}" is in neither ACRONYMS nor EXEMPT_ACRONYMS, in "${block}"`);
        }
      }
    }
    for (const word of rules.developerWords) {
      for (const block of bodyBlocks) {
        const match = new RegExp(word.source, 'u').exec(block);
        if (match) report('plain-words', file, `a developer's word, "${match[0]}", in "${block}"`);
      }
    }

    // control-name
    const product = new RegExp(escapeRegExp(rules.productName), 'gu');
    const kept = (element: Element): boolean => element.closest('[translate]')?.getAttribute('translate') === 'no';
    for (const { text, parent } of textNodesOf(doc.body)) {
      for (const match of text.matchAll(product)) {
        if (!kept(parent)) report('control-name', file, `"${match[0]}" is not kept from translation (translate="no"), in "${text.trim()}"`);
      }
      for (const control of rules.controlNames) {
        for (const match of text.matchAll(new RegExp(control.source, 'gu'))) {
          if (!kept(parent) || !parent.closest('strong, b')) {
            report('control-name', file, `the control name "${match[0]}" is not in <strong translate="no">, in "${text.trim()}"`);
          }
        }
      }
    }

    // code-text: copied text included, since the attribute changes no word of it
    const translated = new Set(rules.translatedCode.map(({ text }) => text));
    for (const element of Array.from(doc.body.querySelectorAll(CODE_TEXT))) {
      const text = (element.textContent ?? '').replace(/\s+/g, ' ').trim();
      if (kept(element) || translated.has(text)) continue;
      const tag = element.tagName.toLowerCase();
      report(
        'code-text',
        file,
        `<${tag}>${text}</${tag}> is open to page translation: neither it nor a block around it carries translate="no", so a translated page would show the reader other words than the ones to type or find`,
      );
    }

    // extension-message: copied text included, since the attribute changes no word of it. A control
    // name outside copied text is the control-name rule's; inside it, it is held here, unbolded.
    const onScreen = [
      ...rules.extensionMessages.map((pattern) => ({ pattern, copiedOnly: false })),
      ...rules.controlNames.map((pattern) => ({ pattern, copiedOnly: true })),
    ];
    for (const { text, nodes } of blocksWithNodes(doc.body)) {
      for (const { pattern, copiedOnly } of onScreen) {
        for (const match of text.matchAll(new RegExp(pattern.source.replace(/ /g, '\\s+'), 'gu'))) {
          const start = match.index;
          const end = start + match[0].length;
          const covering = nodes.filter((node) => node.start < end && node.end > start);
          if (copiedOnly && !covering.some((node) => node.parent.closest('[data-verbatim]'))) continue;
          if (covering.every((node) => kept(node.parent))) continue;
          report(
            'extension-message',
            file,
            `the extension's words "${match[0].replace(/\s+/g, ' ')}" are open to page translation (no translate="no"), in "${text.replace(/\s+/g, ' ').trim()}"`,
          );
        }
      }
    }

    // repeated-words
    const runs = new Map<string, number>();
    const reported = new Set<string>();
    mainBlocks.forEach((block, index) => {
      const words = wordsOf(block);
      for (let start = 0; start + rules.repeatedRun <= words.length; start += 1) {
        const run = words.slice(start, start + rules.repeatedRun).join(' ');
        const seen = runs.get(run);
        if (seen === undefined) {
          runs.set(run, index);
        } else if (seen !== index && !reported.has(`${seen}|${index}`)) {
          reported.add(`${seen}|${index}`);
          report('repeated-words', file, `"${run}" appears twice: in "${mainBlocks[seen]}" and in "${block}"`);
        }
      }
    });

    // sentence-length
    for (const block of mainBlocks) {
      for (const sentence of sentencesOf(block)) {
        const count = wordsOf(sentence).length;
        if (count > rules.maxSentenceWords) {
          report('sentence-length', file, `${count} words, over ${rules.maxSentenceWords}: "${sentence}"`);
        }
      }
    }

    // figures
    const units = rules.units.map(escapeRegExp).join('|');
    const figure = '\\d(?:[\\d,.]*\\d)?';
    const rangePattern = new RegExp(`(${figure})\\s*(?:${units})\\s+to\\s+(${figure})(?![\\d,.]*\\s*(?:${units}))`, 'gu');
    for (const block of bodyBlocks) {
      for (const match of block.matchAll(rangePattern)) report('figures', file, `"${match[0]}": the second figure lacks its unit`);
      for (const match of block.matchAll(new RegExp(`${figure} (?:${units})(?![\\p{L}])`, 'gu'))) {
        report('figures', file, `"${match[0]}": join the figure and its unit with a no-break space (&nbsp;), so they never part`);
      }
      for (const match of block.matchAll(/\b0\s+(?:times|matches|results|items|requests|errors|hits)\b/gu)) {
        report('figures', file, `"${match[0]}": write a count of zero as words ("none", "no")`);
      }
    }

    // lead-length
    if (page.kind === 'job') {
      const lead = doc.querySelector('main [data-block="top"] .lead');
      const count = wordsOf(lead?.textContent ?? '').length;
      if (!lead) report('lead-length', file, 'the job page has no lead');
      else if (count > rules.maxLeadWords) report('lead-length', file, `the lead is ${count} words, over ${rules.maxLeadWords}`);
    }

    // top-mark
    const topFigure = doc.querySelector('main [data-block="top"] figure');
    if (topFigure) {
      const mark = topFigure.querySelector('[data-part="mark"]');
      if (!mark) report('top-mark', file, 'the top figure has no coral mark on what changed');
      else if ((mark.textContent ?? '').trim() === '') report('top-mark', file, "the top figure's mark has no label");
    }

    // video: plays on a click only, with no sound, and points to its text version
    for (const video of Array.from(doc.querySelectorAll('video'))) {
      const sources = [video.getAttribute('src'), ...Array.from(video.querySelectorAll('source')).map((source) => source.getAttribute('src'))]
        .filter((src): src is string => src !== null && src.trim() !== '');
      const name = sources[0] ?? '(no source)';
      if ((video.getAttribute('poster') ?? '').trim() === '') report('video', file, `${name} has no poster`);
      for (const dimension of ['width', 'height']) {
        if (!/^[1-9]\d*$/.test(video.getAttribute(dimension) ?? '')) report('video', file, `${name} has no fixed ${dimension}`);
      }
      if (!video.hasAttribute('controls')) report('video', file, `${name} has no controls: only a script could play it`);
      if (video.getAttribute('preload') !== 'none') report('video', file, `${name} may download before Play: preload is not "none"`);
      if (video.hasAttribute('autoplay')) report('video', file, `${name} plays by itself`);
      if (video.hasAttribute('loop')) report('video', file, `${name} loops`);
      if (sources.length !== 1) report('video', file, `${name}: ${sources.length} sources, wants one MP4 file`);
      for (const src of sources) {
        const resolved = resolveUrl(src, page.path);
        if (resolved.kind !== 'internal') continue; // another host is external-request's
        const target = targetOf(resolved.url);
        if (!('file' in target)) continue; // a file not built is internal-link's
        const info = readMp4(readFileSync(join(root, target.file)));
        if (!info) report('video', file, `${src} is not an MP4 file with a readable movie box`);
        else {
          if (info.handlers.includes('soun')) report('video', file, `${src} has a sound track`);
          if (!info.handlers.includes('vide')) report('video', file, `${src} has no picture track`);
        }
      }
      const figure = video.closest('figure');
      const caption = figure ? Array.from(figure.children).find((element) => element.tagName === 'FIGCAPTION') : undefined;
      if (!caption) report('video', file, `${name} is not in a figure with a caption`);
      else if (!caption.querySelector('a[href^="#"]')) {
        report('video', file, `${name}: its caption does not link to its text version on the page`);
      }
    }

    // link-preview
    if (page.indexed) {
      const meta = (selector: string): string | null => head.querySelector(selector)?.getAttribute('content') ?? null;
      const own = new URL(page.path, origin).href;
      const expectations: [string, string | null, string][] = [
        ['og:title', meta('meta[property="og:title"]'), page.title],
        ['og:description', meta('meta[property="og:description"]'), page.description],
        ['og:url', meta('meta[property="og:url"]'), own],
        ['og:image:width', meta('meta[property="og:image:width"]'), '1200'],
        ['og:image:height', meta('meta[property="og:image:height"]'), '630'],
        ['twitter:card', meta('meta[name="twitter:card"]'), 'summary_large_image'],
      ];
      if (page.preview) expectations.push(['og:image', meta('meta[property="og:image"]'), new URL(page.preview, origin).href]);
      for (const [name, actual, wanted] of expectations) {
        if (actual !== wanted) report('link-preview', file, `${name} is ${actual === null ? 'missing' : `"${actual}"`}, wants "${wanted}"`);
      }
      if ((meta('meta[property="og:image:alt"]') ?? '').trim() === '') report('link-preview', file, 'og:image:alt is missing');
      const image = meta('meta[property="og:image"]');
      if (image) {
        const resolved = resolveUrl(image, page.path);
        const target = resolved.kind === 'internal' ? targetOf(resolved.url) : { error: 'not on this site' };
        if ('file' in target) {
          const size = pngSize(readFileSync(join(root, target.file)));
          if (!size) report('link-preview', file, `${image} is not a PNG`);
          else if (size.width !== 1200 || size.height !== 630) {
            report('link-preview', file, `${image} is ${size.width} x ${size.height}, not 1200 x 630`);
          }
        } else {
          report('link-preview', file, `og:image ${image}: ${target.error}`);
        }
      }
    }

    // font-budget and font-coverage: the @font-face rules the page loads
    const faces = sheetTexts.flatMap((css) => [...css.matchAll(/@font-face\s*{([^}]*)}/g)].map((m) => m[1]!));
    if (faces.length === 0) report('font-coverage', file, 'the page loads no @font-face');
    const ranges: Set<number>[] = [];
    for (const face of faces) {
      const src = /src:\s*url\(\s*['"]?([^'")]+)['"]?\s*\)/.exec(face)?.[1];
      if (src) {
        const resolved = resolveUrl(src, page.path);
        if (resolved.kind === 'internal') {
          const target = targetOf(resolved.url);
          if ('file' in target) fontFiles.add(target.file);
        }
      }
      const range = /unicode-range:\s*([^;]+);?/.exec(face)?.[1];
      if (!range) {
        report('font-coverage', file, '@font-face without unicode-range: its characters are unknown');
        continue;
      }
      ranges.push(parseUnicodeRange(range));
    }
    // A character is safe only if every face carries it: headings and text use different fonts.
    const coverage = ranges.reduce<Set<number> | null>(
      (common, points) => (common === null ? points : new Set([...common].filter((point) => points.has(point)))),
      null,
    );
    if (coverage) {
      const visible = [
        textOf(doc.body, ['script', 'style', 'template', 'code', 'kbd', 'samp', 'pre']),
        ...Array.from(doc.querySelectorAll('input[placeholder], textarea[placeholder]')).map((el) => el.getAttribute('placeholder') ?? ''),
      ].join(' ');
      const missing = new Set<string>();
      for (const char of visible) {
        if (/\s/u.test(char)) continue;
        if (!coverage.has(char.codePointAt(0)!)) missing.add(char);
      }
      for (const char of missing) {
        const code = `U+${char.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}`;
        report('font-coverage', file, `"${char}" (${code}) is not in the fonts; it would show in a fallback font`);
      }
    }
  }

  // font-budget
  let fontBytes = 0;
  for (const font of fontFiles) fontBytes += statSync(join(root, font)).size;
  if (fontFiles.size === 0) report('font-budget', 'fonts', 'no font file is loaded');
  if (fontBytes > rules.maxFontBytes) {
    report('font-budget', 'fonts', `fonts total ${fontBytes} bytes, over ${rules.maxFontBytes}`);
  }

  return violations;
}

/** Total size of the font files the pages load, for the suite to print. */
export function fontTotal(distDir: string): { files: { file: string; bytes: number }[]; bytes: number } {
  const root = resolve(distDir);
  const files = listFiles(root)
    .filter((file) => file.endsWith('.woff2'))
    .map((file) => ({ file, bytes: statSync(join(root, file)).size }));
  return { files, bytes: files.reduce((sum, entry) => sum + entry.bytes, 0) };
}

function bannedSchema(data: unknown): string[] {
  const problems: string[] = [];
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    if (value === null || typeof value !== 'object') return;
    for (const [key, child] of Object.entries(value)) {
      if (key === '@type') {
        const types = Array.isArray(child) ? child : [child];
        for (const type of types) {
          const name = String(type).split(/[/:#]/).pop() ?? '';
          if (BANNED_SCHEMA_TYPES.has(name)) problems.push(`declares the type ${String(type)}`);
        }
      }
      if (BANNED_SCHEMA_KEYS.has(key)) problems.push(`declares the property ${key}`);
      visit(child);
    }
  };
  visit(data);
  return problems;
}

function listFiles(root: string, dir = root): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...listFiles(root, path));
    else files.push(relative(root, path));
  }
  return files.sort();
}
