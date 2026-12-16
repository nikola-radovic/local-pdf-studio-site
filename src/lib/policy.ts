/**
 * The extension's privacy policy as the /privacy/ page shows it: the HTML
 * Astro's own Markdown processor makes of `src/policy/PRIVACY.md`, with the
 * page's markup and the site's address. Not one word of the policy changes
 * here except the address it is published at.
 *
 * Every step matches exact words and throws when they are not there, so a later
 * copy of a changed policy fails the build until this module follows it,
 * instead of shipping a page that silently lost an anchor or an address.
 */

import { CONTROL_NAMES, EXTENSION_MESSAGES, spaced } from './words.ts';

/** The old published page's section anchors, each on the heading with these words. */
export const POLICY_ANCHORS: readonly { id: string; heading: string }[] = [
  { id: 'summary', heading: 'Summary' },
  { id: 'collection', heading: '1. Data We Collect' },
  { id: 'storage', heading: '2. Data Stored on Your Device' },
  { id: 'installed-fonts', heading: '2.1 Optional: “Use my installed fonts”' },
  { id: 'batch-recipes', heading: '2.2 Batch recipes' },
  { id: 'fill-from-spreadsheet', heading: '2.3 Fill from a spreadsheet' },
  { id: 'network', heading: '3. Outbound Network Connections' },
  { id: 'all-pdfs', heading: '3.1 Optional: “Use Studio for all PDFs”' },
  { id: 'context-menu', heading: '3.2 Right-click menu' },
  { id: 'translate', heading: '3.3 Translate' },
  { id: 'ask', heading: '3.4 Ask this document' },
  { id: 'read-aloud', heading: '3.5 Read aloud' },
  { id: 'sharing', heading: '4. Data Sharing' },
  { id: 'limited-use', heading: '5. Limited Use' },
  { id: 'permissions', heading: '6. Chrome Permissions' },
  { id: 'children', heading: '7. Children’s Privacy' },
  { id: 'security', heading: '8. Security' },
  { id: 'changes', heading: '9. Changes to This Policy' },
  { id: 'contact', heading: '10. Contact' },
];

/**
 * The policy's menu paths, longest first. Neither site font draws the arrow,
 * so each path is set as keyboard text (`kbd`), in the system's monospace font,
 * which does: the owner's choice, words unchanged.
 */
const MENU_PATHS = [
  'Settings → Editor → “Offer to translate”',
  'Chrome settings → AI → On-device AI',
  'Settings → Browser',
  'Settings → Editor',
];

/**
 * The menu paths of Chrome's own, left open to page translation: Chrome shows its settings in the
 * language Chrome is set to. Every other path is the extension's, kept from translation, as its
 * menus are in English only.
 */
const CHROME_MENU_PATHS = new Set(['Chrome settings → AI → On-device AI']);

/** How many places the policy names its published address: the "Published at:" line and section 9. */
const PUBLISHED_AT_LINKS = 2;

/** A figure and its unit, kept on one line. */
const FIGURE_WITH_UNIT = /\b(\d+) (GB|MB|KB|hours?)\b/gu;

/**
 * An address in code; one of 20 characters or fewer is kept on one line (DESIGN.md's `.nowrap` rule).
 * At 320 px with the 20 px root the policy's body text holds 23 code characters a line (280 px at
 * 12.023 px each) and its lead 19; About's steps, which quote the policy, hold 19 in their text and
 * 17 in their lists (measured 16 December 2026). `chrome://extensions` (19) sits in body text. An
 * address of 18 to 20 characters in About's steps, or of 20 in the lead, would pass its line:
 * tests/job-page.test.ts fails on one.
 */
const CODE_ADDRESS = /<code>([a-z][a-z-]*:\/\/[^<\s]*)<\/code>/gu;
const SHORT_ADDRESS = 20;

/**
 * A code name in camel case: letters only, a lowercase letter followed by a capital somewhere inside.
 * At 320 px and a 20 px root a code character is 12.024 px and a line of About's permissions list
 * 185.0 px, so a name of 15 characters fits that line (180.4 px) and one of 16 does not (192.4 px).
 * Measured 11 December 2026; measure again after a change to the code size, the monospace fonts or
 * that list's column.
 */
const CAMEL_NAME = /<code>([A-Za-z]*[a-z][A-Z][A-Za-z]*)<\/code>/gu;
const LONGEST_WHOLE_NAME = 15;

export interface PolicyOptions {
  /** The page's headline, which must be the policy's own title: the page writes it as its H1. */
  title: string;
  /** The address the policy names as where it is published (the old one in the copy). */
  oldAddress: string;
  /** The address the page names instead: the page's own. */
  address: string;
}

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const escapeAttribute = (value: string): string => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/** The text of an HTML fragment: tags dropped, the entities the processor writes read back. */
function textOf(html: string): string {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Applies `change` to the text between tags, never to a tag or its attributes. */
function mapText(html: string, change: (text: string) => string): string {
  return html
    .split(/(<[^>]*>)/)
    .map((part, index) => (index % 2 === 1 ? part : change(part)))
    .join('');
}

/** Removes the policy's own H1 once it is checked against the page's headline. */
function dropTitle(html: string, title: string): string {
  const titles = [...html.matchAll(/<h1(?:\s[^>]*)?>([\s\S]*?)<\/h1>\n?/g)];
  if (titles.length !== 1) throw new Error(`policyHtml: the policy has ${titles.length} H1 headings, not one.`);
  const [match] = titles;
  if (!match || textOf(match[1] ?? '') !== title) {
    throw new Error(`policyHtml: the policy's title "${textOf(match?.[1] ?? '')}" is not the page's headline "${title}".`);
  }
  return html.replace(match[0], '');
}

/** Puts each old anchor on the heading with its words; every heading needs one. */
function setAnchors(html: string): string {
  const used = new Set<string>();
  const result = html.replace(/<(h[2-6])(?:\s[^>]*)?>([\s\S]*?)<\/\1>/g, (_whole, tag: string, inner: string) => {
    const words = textOf(inner);
    const anchor = POLICY_ANCHORS.find((entry) => entry.heading === words);
    if (!anchor) throw new Error(`policyHtml: the heading "${words}" has no anchor in POLICY_ANCHORS.`);
    if (used.has(anchor.id)) throw new Error(`policyHtml: two headings read "${words}".`);
    used.add(anchor.id);
    return `<${tag} id="${anchor.id}">${inner}</${tag}>`;
  });
  const missing = POLICY_ANCHORS.filter((entry) => !used.has(entry.id)).map((entry) => entry.heading);
  if (missing.length > 0) throw new Error(`policyHtml: no heading reads ${missing.map((heading) => `"${heading}"`).join(', ')}.`);
  return result;
}

/** Names the page's own address wherever the policy says where it is published. */
function moveAddress(html: string, oldAddress: string, address: string): string {
  const link = new RegExp(`<a href="${escapeRegExp(oldAddress)}">${escapeRegExp(oldAddress)}</a>`, 'g');
  const found = html.match(link)?.length ?? 0;
  if (found !== PUBLISHED_AT_LINKS) {
    throw new Error(`policyHtml: the policy names its address ${found} times, not ${PUBLISHED_AT_LINKS}.`);
  }
  const moved = html.replace(link, `<a href="${address}">${address}</a>`);
  if (moved.includes(oldAddress)) throw new Error('policyHtml: the old address is still on the page.');
  return moved;
}

/** Sets each menu path as keyboard text, the extension's kept from page translation; an arrow left outside one throws. */
function markMenuPaths(html: string): string {
  const path = new RegExp(MENU_PATHS.map(escapeRegExp).join('|'), 'gu');
  const kbd = (match: string): string =>
    CHROME_MENU_PATHS.has(match) ? `<kbd>${match}</kbd>` : `<kbd translate="no">${match}</kbd>`;
  const marked = mapText(html, (text) => text.replace(path, kbd));
  const outside = marked.replace(/<kbd\b[^>]*>[\s\S]*?<\/kbd>/g, '');
  if (outside.split(/<[^>]*>/).some((text) => text.includes('→'))) {
    throw new Error('policyHtml: an arrow outside a known menu path; add the path to MENU_PATHS.');
  }
  return marked;
}

/**
 * Keeps each of the extension's names and messages the policy quotes from page translation (a
 * setting such as “Use Studio for all PDFs”, a control such as Batch recipes): the lists in
 * `src/lib/words.ts`, whose words the suite's `extension-message` rule holds in copied text too.
 * Only the `translate` attribute is added; no word changes.
 */
function keepNames(html: string): string {
  const names = new RegExp(
    [...EXTENSION_MESSAGES, ...CONTROL_NAMES].map((pattern) => `(?:${spaced(pattern).source})`).join('|'),
    'gu',
  );
  return mapText(html, (text) => text.replace(names, (name) => `<span translate="no">${name}</span>`));
}

/** Wraps each table in a scroll box, and names both by the heading above it, so it never widens the page. */
function scrollTables(html: string): string {
  return html.replace(/<table>[\s\S]*?<\/table>/g, (table, offset: number) => {
    const before = html.slice(0, offset);
    const heading = [...before.matchAll(/<h[2-6][^>]*>([\s\S]*?)<\/h[2-6]>/g)].at(-1);
    if (!heading) throw new Error('policyHtml: a table with no heading above it.');
    const label = escapeAttribute(textOf(heading[1] ?? ''));
    const named = table.replace('<table>', `<table aria-label="${label}">`);
    return `<div class="table-scroll" role="region" tabindex="0" aria-label="${label}">${named}</div>`;
  });
}

/** Keeps a figure with its unit, and a short code address whole, on one line. */
function keepUnits(html: string): string {
  const units = mapText(html, (text) => text.replace(FIGURE_WITH_UNIT, '<span class="nowrap">$1 $2</span>'));
  return units.replace(CODE_ADDRESS, (whole, address: string) =>
    [...address].length <= SHORT_ADDRESS ? `<code class="nowrap">${address}</code>` : whole,
  );
}

/**
 * Gives a camel-case code name longer than LONGEST_WHOLE_NAME a `<wbr>` before each capital that
 * follows a lowercase letter: without one, `overflow-wrap: anywhere` (base.css) breaks it at whichever
 * letter reaches the edge. A shorter name gets none, so it moves to the next line whole instead of
 * splitting at a join mid-sentence. A code name in a table cell is kept on one line, so the table
 * gives its column at least the name's width (the table sits in a scroll box).
 */
function breakCodeNames(html: string): string {
  const tables = html.replace(/<table[\s\S]*?<\/table>/g, (table) => table.replace(/<code>/g, '<code class="nowrap">'));
  return tables.replace(CAMEL_NAME, (whole, name: string) =>
    name.length > LONGEST_WHOLE_NAME ? `<code>${name.replace(/(?<=[a-z])(?=[A-Z])/gu, '<wbr>')}</code>` : whole,
  );
}

/**
 * Keeps each code span from page translation: a permission, an address or a file name reads as
 * Chrome and the extension write it, in any language. It runs last, as `keepUnits` and
 * `breakCodeNames` match a bare `<code>`.
 */
function keepCode(html: string): string {
  return html.replace(/<code(?=[\s>])/g, '<code translate="no"');
}

/**
 * The policy's HTML for the page: anchors, address, menu paths, the extension's names kept from page
 * translation, the table's scroll box, code names' breaks, and code kept from page translation.
 */
export function policyHtml(compiled: string, options: PolicyOptions): string {
  const titled = dropTitle(compiled, options.title);
  const anchored = setAnchors(titled);
  const moved = moveAddress(anchored, options.oldAddress, options.address);
  const marked = keepNames(markMenuPaths(moved));
  return keepCode(breakCodeNames(keepUnits(scrollTables(marked))));
}

/**
 * One section's body, for a page that quotes it: the HTML after the heading with
 * this id, up to the next heading of the same or a higher level. The heading
 * itself is left out, so the quoting page carries no second copy of its anchor.
 */
export function policySection(html: string, id: string): string {
  const heading = new RegExp(`<h([1-6])[^>]*\\bid="${escapeRegExp(id)}"[^>]*>[\\s\\S]*?</h\\1>`, 'u').exec(html);
  if (!heading) throw new Error(`policySection: no heading with the id "${id}".`);
  const rest = html.slice(heading.index + heading[0].length);
  const next = new RegExp(`<h[1-${heading[1]}][\\s>]`, 'u').exec(rest);
  const body = (next ? rest.slice(0, next.index) : rest).trim();
  if (body === '') throw new Error(`policySection: the section "${id}" has no body.`);
  return body;
}

/** The opening paragraph of one section, for a page that quotes only that: the first element of its body. */
export function policyOpening(html: string, id: string): string {
  const first = /^<p\b[^>]*>[\s\S]*?<\/p>/u.exec(policySection(html, id));
  if (!first) throw new Error(`policyOpening: the section "${id}" does not open with a paragraph.`);
  return first[0];
}
