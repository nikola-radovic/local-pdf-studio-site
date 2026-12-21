/**
 * Fixture pages: copies of the real build, each broken in one way. The
 * rules-bite suite expects every one to fail its own rule and no other, and
 * every page under `passing` to fail nothing.
 *
 * They change the copied build rather than hold whole HTML files, so they stay
 * true to the site's real markup as the layout changes.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pages } from '../../src/config/pages.ts';
import { site, taggedStoreUrl } from '../../src/config/site.ts';
import { parseHtml, serializeHtml } from '../lib/html.ts';
import { mp4File } from '../lib/mp4.ts';
import type { RuleId, SiteRules } from '../lib/site-rules.ts';

export interface FixtureSite {
  dir: string;
  /** Parse a built page, change it, write it back. */
  editPage(file: string, edit: (doc: Document) => void): void;
  writeFile(file: string, content: string | Buffer): void;
}

export interface FixtureCase {
  name: string;
  apply: (site: FixtureSite) => void;
  /** For breaks the registry would already hold, e.g. an over-long title. */
  rules?: (rules: SiteRules) => SiteRules;
}

export interface BrokenPage extends FixtureCase {
  rule: RuleId;
}

const HOME = 'index.html';
const NOT_FOUND = '404.html';
/** An address no page will ever take, so the fixtures below keep breaking as pages go live. */
const NO_SUCH_PAGE = '/no-such-page/';
/** A page the registry still plans, or the address above once every page is live. */
const PLANNED = pages.find((page) => page.status === 'planned')?.path ?? NO_SUCH_PAGE;
/** The first live job page's built file, whichever page that is. */
const JOB_PAGE = (() => {
  const job = pages.find((page) => page.kind === 'job' && page.status === 'live');
  if (!job) throw new Error('The fixtures need one live job page.');
  return `${job.path.slice(1)}index.html`;
})();
/** A sentence of 40 words with no word repeated ten in a row, no name, figure or acronym. */
const FORTY_WORDS =
  'This sentence goes on and on, past the point where a reader can hold its start in mind, because it adds one clause after another about paper, ink, margins, folders, desks, lamps, chairs and the long afternoon light outside.';

export function createFixtureSite(dir: string): FixtureSite {
  return {
    dir,
    editPage(file, edit) {
      const path = join(dir, file);
      const doc = parseHtml(readFileSync(path, 'utf8'));
      edit(doc);
      writeFileSync(path, serializeHtml(doc));
    },
    writeFile(file, content) {
      mkdirSync(dirname(join(dir, file)), { recursive: true });
      writeFileSync(join(dir, file), content);
    },
  };
}

function append(doc: Document, html: string, where: 'main' | 'head' = 'main'): void {
  const target = where === 'head' ? doc.head : doc.querySelector('main')!;
  target.insertAdjacentHTML('beforeend', html);
}

function setMeta(doc: Document, selector: string, content: string): void {
  doc.querySelector(selector)!.setAttribute('content', content);
}

function withHome(rules: SiteRules, change: Partial<SiteRules['pages'][number]>): SiteRules {
  return {
    ...rules,
    pages: rules.pages.map((page) => (page.path === '/' ? { ...page, ...change } : page)),
  };
}

function jsonLd(data: unknown): string {
  return `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
}

/** Deterministic text that gzip cannot shrink much. */
function incompressible(bytes: number): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let seed = 20261209;
  let text = '';
  for (let i = 0; i < bytes; i += 1) {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    text += alphabet[seed % alphabet.length];
  }
  return text;
}

/** The 24 bytes of a PNG that say its size, which is all the preview rule reads. */
function pngHeader(width: number, height: number): Buffer {
  const bytes = Buffer.alloc(33);
  Buffer.from('89504e470d0a1a0a', 'hex').copy(bytes, 0);
  bytes.writeUInt32BE(13, 8);
  bytes.write('IHDR', 12, 'ascii');
  bytes.writeUInt32BE(width, 16);
  bytes.writeUInt32BE(height, 20);
  return bytes;
}

/** A film's attributes that keep the video rule: a poster, a fixed size, the browser's controls, nothing before Play. */
const FILM_ATTRIBUTES = 'controls preload="none" playsinline poster="/og/home.png" width="1920" height="1046"';
const FILM_FILE = 'videos/fixture.mp4';
const FILM_CAPTION = '<figcaption>The job, filmed. <a href="#main">Its steps</a> say the same in words.</figcaption>';

/** A film in a figure on the home page, its file written beside it: picture only, unless the case says otherwise. */
function film(
  s: FixtureSite,
  { attributes = FILM_ATTRIBUTES, caption = FILM_CAPTION, file = mp4File(['vide'], 3), inFigure = true }: { attributes?: string; caption?: string; file?: Buffer; inFigure?: boolean } = {},
): void {
  s.writeFile(FILM_FILE, file);
  const video = `<video ${attributes}><source src="/${FILM_FILE}" type="video/mp4"></video>`;
  s.editPage(HOME, (doc) => append(doc, inFigure ? `<figure>${video}${caption}</figure>` : `<div>${video}</div>`));
}

const LONG_TITLE = 'Local PDF Studio: Offline PDF Editor for Chrome, No Upload Ever'; // 63 characters
const LONG_DESCRIPTION =
  'Edit PDF text, fill and sign forms, redact, compress and clean up scans in Chrome. Files stay on your computer: no upload, no account. Free, today and later.'; // 157 characters

export const brokenPages: BrokenPage[] = [
  {
    rule: 'one-h1',
    name: 'a page with no H1',
    apply: (s) =>
      s.editPage(HOME, (doc) => {
        const h1 = doc.querySelector('h1')!;
        const p = doc.createElement('p');
        p.textContent = h1.textContent;
        h1.replaceWith(p);
      }),
  },
  {
    rule: 'one-h1',
    name: 'a page with two H1s',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<h1>A second headline</h1>')),
  },
  {
    rule: 'title',
    name: 'a title over 60 characters, even when the registry holds it',
    apply: (s) =>
      s.editPage(HOME, (doc) => {
        doc.title = LONG_TITLE;
        setMeta(doc, 'meta[property="og:title"]', LONG_TITLE);
      }),
    rules: (rules) => withHome(rules, { title: LONG_TITLE }),
  },
  {
    rule: 'title',
    name: "a title that differs from the registry's",
    apply: (s) => s.editPage(HOME, (doc) => (doc.title = 'Local PDF Studio')),
  },
  {
    rule: 'title',
    name: 'a page with two <title> elements',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<title>Second title</title>', 'head')),
  },
  {
    rule: 'description',
    name: 'a description over 155 characters, even when the registry holds it',
    apply: (s) =>
      s.editPage(HOME, (doc) => {
        setMeta(doc, 'meta[name="description"]', LONG_DESCRIPTION);
        setMeta(doc, 'meta[property="og:description"]', LONG_DESCRIPTION);
      }),
    rules: (rules) => withHome(rules, { description: LONG_DESCRIPTION }),
  },
  {
    rule: 'description',
    name: "a description that differs from the registry's",
    apply: (s) => s.editPage(HOME, (doc) => setMeta(doc, 'meta[name="description"]', 'A PDF editor.')),
  },
  {
    rule: 'description',
    name: 'a page with no description',
    apply: (s) => s.editPage(HOME, (doc) => doc.querySelector('meta[name="description"]')!.remove()),
  },
  {
    rule: 'canonical',
    name: "a canonical address that is another page's",
    apply: (s) =>
      s.editPage(HOME, (doc) =>
        doc.querySelector('link[rel="canonical"]')!.setAttribute('href', `${site.url}/404.html`),
      ),
  },
  {
    rule: 'canonical',
    name: 'a canonical address on the www host',
    apply: (s) =>
      s.editPage(HOME, (doc) =>
        doc.querySelector('link[rel="canonical"]')!.setAttribute('href', `https://www.${site.domain}/`),
      ),
  },
  {
    rule: 'canonical',
    name: 'a page with no canonical address',
    apply: (s) => s.editPage(HOME, (doc) => doc.querySelector('link[rel="canonical"]')!.remove()),
  },
  {
    rule: 'canonical',
    name: 'a not-found page that names a canonical address',
    apply: (s) => s.editPage(NOT_FOUND, (doc) => append(doc, `<link rel="canonical" href="${site.url}/">`, 'head')),
  },
  {
    rule: 'store-link',
    name: 'a header button with no campaign tag',
    apply: (s) =>
      s.editPage(HOME, (doc) => doc.querySelector('header a[href*="chromewebstore"]')!.setAttribute('href', site.store.url)),
  },
  {
    rule: 'store-link',
    name: "a store button with another page's campaign tag",
    apply: (s) => s.editPage(HOME, (doc) => append(doc, `<a class="button" href="${taggedStoreUrl('redact')}">Add to Chrome, free</a>`)),
  },
  {
    rule: 'store-link',
    name: 'a store button without utm_source',
    apply: (s) =>
      s.editPage(HOME, (doc) =>
        append(doc, `<a href="${site.store.url}?utm_medium=site&amp;utm_campaign=home">Add to Chrome, free</a>`),
      ),
  },
  {
    rule: 'store-link',
    name: 'a footer whose store link is tagged, so no plain link is left',
    apply: (s) =>
      s.editPage(HOME, (doc) => doc.querySelector('footer a[href*="chromewebstore"]')!.setAttribute('href', taggedStoreUrl('home'))),
  },
  {
    rule: 'internal-link',
    name: 'a link to a page that is not built',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, `<a href="${NO_SUCH_PAGE}">Nowhere</a>`)),
  },
  {
    rule: 'internal-link',
    name: 'a link to an element that does not exist',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<a href="/#no-such-section">Nowhere</a>')),
  },
  {
    rule: 'internal-link',
    name: 'a link without its trailing slash',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<a href="/about">About</a>')),
  },
  {
    rule: 'internal-link',
    name: 'a link to "#"',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<a href="#">Top</a>')),
  },
  {
    rule: 'internal-link',
    name: 'a preloaded file that is not built',
    apply: (s) =>
      s.editPage(HOME, (doc) =>
        append(doc, '<link rel="preload" href="/fonts/missing.woff2" as="font" type="font/woff2" crossorigin>', 'head'),
      ),
  },
  {
    rule: 'picture',
    name: 'a picture without a description',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<img src="/og/home.png" width="1200" height="630">')),
  },
  {
    rule: 'picture',
    name: 'a picture with an empty description',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<img src="/og/home.png" alt=" " width="1200" height="630">')),
  },
  {
    rule: 'picture',
    name: 'a picture without fixed dimensions',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<img src="/og/home.png" alt="The link preview">')),
  },
  {
    rule: 'structured-data',
    name: 'structured data that does not parse',
    apply: (s) =>
      s.editPage(HOME, (doc) => append(doc, '<script type="application/ld+json">{"@context": "https://schema.org",</script>', 'head')),
  },
  {
    rule: 'structured-data',
    name: 'FAQ markup',
    apply: (s) =>
      s.editPage(HOME, (doc) =>
        append(
          doc,
          jsonLd({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: [{ '@type': 'Question', name: 'Is it free?', acceptedAnswer: { '@type': 'Answer', text: 'Yes.' } }],
          }),
          'head',
        ),
      ),
  },
  {
    rule: 'structured-data',
    name: 'how-to markup',
    apply: (s) =>
      s.editPage(HOME, (doc) =>
        append(doc, jsonLd({ '@context': 'https://schema.org', '@type': 'HowTo', name: 'Redact a PDF', step: [] }), 'head'),
      ),
  },
  {
    rule: 'structured-data',
    name: 'rating markup inside the software entry',
    apply: (s) =>
      s.editPage(HOME, (doc) =>
        append(
          doc,
          jsonLd({
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: site.name,
            aggregateRating: { '@type': 'AggregateRating', ratingValue: '5', ratingCount: '2' },
          }),
          'head',
        ),
      ),
  },
  {
    rule: 'external-request',
    name: 'a stylesheet from Google Fonts',
    apply: (s) =>
      s.editPage(HOME, (doc) =>
        append(doc, '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter">', 'head'),
      ),
  },
  {
    rule: 'external-request',
    name: 'a picture from another host',
    apply: (s) =>
      s.editPage(HOME, (doc) => append(doc, '<img src="https://example.com/a.png" alt="A picture" width="10" height="10">')),
  },
  {
    rule: 'external-request',
    name: 'a background picture from another host in a style element',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<style>body { background: url(https://example.com/bg.png); }</style>', 'head')),
  },
  {
    rule: 'external-request',
    name: 'a script from another host',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<script defer src="https://www.googletagmanager.com/gtag/js"></script>', 'head')),
  },
  {
    rule: 'external-request',
    name: 'a preconnect to another host',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<link rel="preconnect" href="https://fonts.gstatic.com">', 'head')),
  },
  {
    rule: 'sitemap',
    name: 'a sitemap without the live home page',
    apply: (s) =>
      s.writeFile(
        'sitemap.xml',
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n</urlset>\n',
      ),
  },
  {
    rule: 'sitemap',
    name: 'a sitemap that lists a planned page',
    apply: (s) =>
      s.writeFile(
        'sitemap.xml',
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<url><loc>${site.url}/</loc></url>\n<url><loc>${site.url}${PLANNED}</loc></url>\n</urlset>\n`,
      ),
  },
  {
    rule: 'robots',
    name: 'a robots.txt that disallows a crawler',
    apply: (s) =>
      s.writeFile('robots.txt', `User-agent: *\nAllow: /\n\nUser-agent: OAI-SearchBot\nDisallow: /\n\nSitemap: ${site.url}/sitemap.xml\n`),
  },
  {
    rule: 'built-pages',
    name: 'a page built while the registry still has it planned',
    apply: (s) => {
      s.writeFile('stray.html', '<!DOCTYPE html><html lang="en"><head><title>Stray</title></head><body><h1>Stray</h1></body></html>');
    },
  },
  {
    rule: 'script-budget',
    name: 'more than 10 KB of script',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, `<script>window.x = "${incompressible(16_000)}";</script>`)),
  },
  ...['seamless', 'Effortless', 'powerful', 'unlock', 'really'].map(
    (word): BrokenPage => ({
      rule: 'banned-word',
      name: `the word "${word}"`,
      apply: (s) => s.editPage(HOME, (doc) => append(doc, `<p>${word}</p>`)),
    }),
  ),
  {
    rule: 'banned-word',
    name: 'a banned word in a picture description',
    apply: (s) =>
      s.editPage(HOME, (doc) => append(doc, '<img src="/og/home.png" alt="It unlocks every PDF" width="1200" height="630">')),
  },
  {
    rule: 'contraction',
    name: 'a contraction ("doesn’t")',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<p>The file doesn’t leave the computer.</p>')),
  },
  {
    rule: 'contraction',
    name: 'a contraction ("it\'s")',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, "<p>It's on your computer.</p>")),
  },
  {
    rule: 'plain-words',
    name: 'an acronym from the list before it is spelled out',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<p>It finds IBANs on the page.</p>')),
  },
  {
    rule: 'plain-words',
    name: 'an acronym in neither list ("TIFF")',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<p>It saves each page as a TIFF picture.</p>')),
  },
  {
    rule: 'plain-words',
    name: 'a word with two capitals in neither list ("WebM")',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<p>It plays a WebM clip.</p>')),
  },
  {
    rule: 'plain-words',
    name: 'an acronym in neither list, joined to a word by a hyphen ("TIFF-only")',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<p>It reads TIFF-only scans.</p>')),
  },
  {
    rule: 'plain-words',
    name: 'a developer\'s word ("worker file")',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<p>The tab loaded a worker file.</p>')),
  },
  {
    rule: 'control-name',
    name: 'a control name of the extension in plain text',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<p>Click Find personal data in the bar.</p>')),
  },
  {
    rule: 'control-name',
    name: 'a control name in bold but open to translation',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<p>Click <strong>Redact all matches</strong> in the bar.</p>')),
  },
  {
    rule: 'control-name',
    name: "the product's name open to translation",
    apply: (s) => s.editPage(HOME, (doc) => append(doc, `<p>Open it in ${site.name} on the computer.</p>`)),
  },
  {
    rule: 'code-text',
    name: 'a value to type, in code open to translation',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<p>Type <code>Yes</code> in the cell.</p>')),
  },
  {
    rule: 'code-text',
    name: "a menu path of the extension's, in keyboard text open to translation",
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<p>Open <kbd>Settings → Editor</kbd> in the extension.</p>')),
  },
  {
    rule: 'code-text',
    name: 'code in copied text, open to translation',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<p data-verbatim>It is kept in <code>localStorage</code> on the computer.</p>')),
  },
  {
    rule: 'code-text',
    name: 'code that asks for translation inside a block kept from it',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<p translate="no">Type <code translate="yes">Yes</code> in the cell.</p>')),
  },
  {
    rule: 'extension-message',
    name: "a dialog's message quoted open to translation",
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<p>The dialog read “Cleaned 1&nbsp;scanned page”.</p>')),
  },
  {
    rule: 'extension-message',
    name: "a setting's name in copied text, open to translation",
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<p data-verbatim>Turn on “Use Studio for all PDFs” first.</p>')),
  },
  {
    rule: 'extension-message',
    name: 'a control name in copied text, open to translation',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<p data-verbatim>Click Put it in the upload field.</p>')),
  },
  {
    rule: 'extension-message',
    name: 'a message split across elements, one part open to translation',
    apply: (s) =>
      s.editPage(HOME, (doc) => append(doc, '<p>The list said “<span translate="no">Read on this page</span> — nothing is uploaded”.</p>')),
  },
  {
    rule: 'repeated-words',
    name: 'a paragraph of the page repeated further down',
    apply: (s) =>
      s.editPage(HOME, (doc) => {
        const paragraph = doc.querySelector('main [data-block="why-it-stays"] p')!;
        doc.querySelector('main')!.append(paragraph.cloneNode(true));
      }),
  },
  {
    rule: 'sentence-length',
    name: 'a sentence of 40 words',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, `<p>${FORTY_WORDS}</p>`)),
  },
  {
    rule: 'figures',
    name: 'a range whose second figure has no unit',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<p>The file went from 34,040&nbsp;bytes to 29,176.</p>')),
  },
  {
    rule: 'figures',
    name: 'a figure and its unit joined by an ordinary space',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<p>It saves a 2.4 MB scan.</p>')),
  },
  {
    rule: 'figures',
    name: 'a count of zero written as 0',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<p>A search finds each word 0 times.</p>')),
  },
  {
    rule: 'lead-length',
    name: "a job page's lead over 30 words",
    apply: (s) =>
      s.editPage(JOB_PAGE, (doc) =>
        doc
          .querySelector('main [data-block="top"] .lead')!
          .insertAdjacentHTML('beforeend', ' <span>Paper, ink, margins, folders, desks, lamps, chairs, shelves, pens, clips, stamps and envelopes wait on the table.</span>'),
      ),
  },
  {
    rule: 'top-mark',
    name: 'a top figure without its mark',
    apply: (s) => s.editPage(HOME, (doc) => doc.querySelector('main [data-block="top"] figure [data-part="mark"]')!.remove()),
  },
  {
    rule: 'top-mark',
    name: 'a top figure whose mark has no label',
    apply: (s) =>
      s.editPage(HOME, (doc) => {
        doc.querySelector('main [data-block="top"] figure [data-part="mark"]')!.textContent = '';
      }),
  },
  {
    rule: 'video',
    name: 'a film with no poster',
    apply: (s) => film(s, { attributes: FILM_ATTRIBUTES.replace(' poster="/og/home.png"', '') }),
  },
  {
    rule: 'video',
    name: 'a film with no fixed width',
    apply: (s) => film(s, { attributes: FILM_ATTRIBUTES.replace(' width="1920"', '') }),
  },
  {
    rule: 'video',
    name: "a film without the browser's controls",
    apply: (s) => film(s, { attributes: FILM_ATTRIBUTES.replace('controls ', '') }),
  },
  {
    rule: 'video',
    name: 'a film that downloads before Play',
    apply: (s) => film(s, { attributes: FILM_ATTRIBUTES.replace('preload="none"', 'preload="auto"') }),
  },
  {
    rule: 'video',
    name: 'a film that plays by itself',
    apply: (s) => film(s, { attributes: `${FILM_ATTRIBUTES} autoplay muted` }),
  },
  {
    rule: 'video',
    name: 'a film that loops',
    apply: (s) => film(s, { attributes: `${FILM_ATTRIBUTES} loop` }),
  },
  {
    rule: 'video',
    name: 'a film with a sound track',
    apply: (s) => film(s, { file: mp4File(['vide', 'soun'], 3) }),
  },
  {
    rule: 'video',
    name: 'a film file that is not an MP4',
    apply: (s) => film(s, { file: pngHeader(1920, 1046) }),
  },
  {
    rule: 'video',
    name: 'a film whose caption does not link to its text version',
    apply: (s) => film(s, { caption: '<figcaption>The job, filmed.</figcaption>' }),
  },
  {
    rule: 'video',
    name: 'a film outside a figure',
    apply: (s) => film(s, { inFigure: false }),
  },
  {
    rule: 'link-preview',
    name: 'a link-preview picture that is not 1200 x 630',
    apply: (s) => s.writeFile('og/home.png', pngHeader(600, 315)),
  },
  {
    rule: 'link-preview',
    name: "an og:title that differs from the page's title",
    apply: (s) => s.editPage(HOME, (doc) => setMeta(doc, 'meta[property="og:title"]', 'Local PDF Studio')),
  },
  {
    rule: 'link-preview',
    name: 'no link-preview picture description',
    apply: (s) => s.editPage(HOME, (doc) => doc.querySelector('meta[property="og:image:alt"]')!.remove()),
  },
  {
    rule: 'font-coverage',
    name: 'a character the fonts do not carry (an arrow)',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, `<p>Open ${String.fromCodePoint(0x2192)} Save</p>`)),
  },
  {
    rule: 'font-budget',
    name: 'font files over 110 KB',
    apply: (s) => s.writeFile('fonts/newsreader-500-latin.woff2', Buffer.alloc(100_000, 1)),
  },
];

/** Changes that keep every rule: the checks must not fail them. */
export const passingPages: FixtureCase[] = [
  { name: 'the build, copied unchanged', apply: () => {} },
  { name: 'every page parsed and written back', apply: (s) => [HOME, NOT_FOUND].forEach((file) => s.editPage(file, () => {})) },
  {
    name: 'the counter script on every page',
    apply: (s) =>
      [HOME, NOT_FOUND].forEach((file) =>
        s.editPage(file, (doc) =>
          append(doc, `<script defer src="${site.counter.scriptUrl}" data-website-id="00000000-0000-0000-0000-000000000000" data-domains="${site.domain}"></script>`, 'head'),
        ),
      ),
  },
  {
    name: "a second store button with the page's campaign tag",
    apply: (s) => s.editPage(HOME, (doc) => append(doc, `<a class="button" href="${taggedStoreUrl('home')}">Add to Chrome, free</a>`)),
  },
  {
    name: 'code and keyboard text kept from translation',
    apply: (s) =>
      s.editPage(HOME, (doc) =>
        append(doc, '<p>Type <code translate="no">Yes</code> or open <kbd translate="no">Settings → Editor</kbd>.</p>'),
      ),
  },
  {
    name: 'code inside a block kept from translation',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<p translate="no">Type <code>Yes</code> in the cell.</p>')),
  },
  {
    name: "a menu path of Chrome's own, in keyboard text open to translation",
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<p>Open <kbd>Chrome settings → AI → On-device AI</kbd> in Chrome.</p>')),
  },
  {
    name: 'a film that plays on a click, with no sound, its caption linking to its steps',
    apply: (s) => film(s),
  },
  {
    name: 'a described picture with fixed dimensions',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<img src="/og/home.png" alt="The link preview" width="1200" height="630" loading="lazy">')),
  },
  {
    name: 'breadcrumb and article structured data',
    apply: (s) =>
      s.editPage(HOME, (doc) =>
        append(
          doc,
          jsonLd({
            '@context': 'https://schema.org',
            '@graph': [
              { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${site.url}/` }] },
              { '@type': 'Article', headline: 'A headline', author: { '@type': 'Person', name: site.maker.name } },
            ],
          }),
          'head',
        ),
      ),
  },
  {
    name: 'a link to an element that exists, a mail link and a link to another site',
    apply: (s) =>
      s.editPage(HOME, (doc) =>
        append(doc, `<p><a href="/#main">Top</a> <a href="mailto:${site.maker.email}">Mail</a> <a href="https://www.canada.ca/">IRCC</a></p>`),
      ),
  },
  {
    name: 'words close to the banned ones ("power", "lock", "less")',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<p>Power users lock files with less effort.</p>')),
  },
  {
    name: 'a question heading that keeps "really", as people ask it',
    apply: (s) =>
      s.editPage(HOME, (doc) =>
        append(doc, '<div data-part="question"><h3>Is the text really gone?</h3><p>Yes, and a search shows it.</p></div>'),
      ),
  },
  {
    name: 'text copied word for word (data-verbatim), which the word rules do not read',
    apply: (s) =>
      s.editPage(HOME, (doc) =>
        append(
          doc,
          `<div data-verbatim><p>We don’t sell data. It’s really seamless. A worker file loads IBANs, 34,040 bytes to 29,176, 0 times. ${site.name} has a <span translate="no">Find personal data</span> button. ${FORTY_WORDS}</p></div>`,
        ),
      ),
  },
  {
    name: 'an exempt name, and an exempt acronym joined to a word by a hyphen',
    apply: (s) => s.editPage(HOME, (doc) => append(doc, '<p>Turn off Wi-Fi and keep the PDF-ready copy.</p>')),
  },
  {
    name: 'possessives, an acronym spelled out, a range with both units, kept names',
    apply: (s) =>
      s.editPage(HOME, (doc) =>
        append(
          doc,
          `<p>Chrome’s guide and the letter’s own font. IBANs (international bank account numbers) are found. It went from 2.4&nbsp;MB to 1.2&nbsp;MB. Click <strong translate="no">Find personal data</strong> in <span translate="no">${site.name}</span>.</p>`,
        ),
      ),
  },
  {
    name: "the extension's words kept from translation, in the page's text and in copied text",
    apply: (s) =>
      s.editPage(HOME, (doc) =>
        append(
          doc,
          '<p>The dialog read “<span translate="no">Cleaned 1&nbsp;scanned page</span>”.</p><p data-verbatim>Turn on “<span translate="no">Use Studio for all PDFs</span>”, then <strong><span translate="no">Put it in the upload field</span></strong>.</p>',
        ),
      ),
  },
];
