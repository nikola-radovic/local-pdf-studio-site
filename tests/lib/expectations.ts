/** The rule set for this site, built from the page registry and the config. */
import { notFoundPage, pages, type PageEntry } from '../../src/config/pages.ts';
import { site } from '../../src/config/site.ts';
import { livePages, previewImagePath } from '../../src/lib/registry.ts';
import { CONTROL_NAMES, EXTENSION_MESSAGES, PRODUCT_NAME } from '../../src/lib/words.ts';
import type { SiteRules } from './site-rules.ts';

/**
 * Gzip size of https://cloud.umami.is/script.js, which the build cannot read.
 * Measured 2026-12-09: 9,490 bytes raw, 4,242 gzip-compressed.
 */
export const COUNTER_SCRIPT_GZIP_BYTES = 4242;

/** DESIGN.md, "What the site will not have": no "seamless", "effortless", "powerful" or "unlock". */
export const BANNED_WORDS = /\b(?:seamless(?:ly)?|effortless(?:ly)?|powerful(?:ly)?|unlock(?:s|ed|ing)?)\b/;

/** DESIGN.md, item 14: "really" adds nothing; a question heading keeps it when people ask the question that way. */
export const FILLER_WORDS = /\breally\b/;

/** No contractions on any page (decided 9 December 2026): "don't", "it's", "you're", "we'll". Possessives pass. */
export const CONTRACTIONS =
  /\b[a-z]+n['’]t\b|\b(?:i|you|we|they|it|that|there|here|what|who|where|how|let|he|she)['’](?:s|re|ve|ll|d|m)\b/;

/**
 * Acronyms the pages use, each with the words that spell it out at its first
 * use, before it in brackets or after it. Add one here when a page first uses
 * it; a word with two capitals that is in neither this list nor
 * EXEMPT_ACRONYMS fails plain-words. UTF-8 spells out to nothing a reader
 * knows, so its words are the plain explanation the pages give it.
 */
export const ACRONYMS = [
  { acronym: 'IBAN', spelled: /international bank account numbers?/ },
  { acronym: 'OCR', spelled: /text recognition|recogni[sz]e text/ },
  { acronym: 'CSV', spelled: /comma-separated values/ },
  { acronym: 'UTF-8', spelled: /a way of storing text for every alphabet/ },
] as const;

/** Words with two capitals or more that the pages use without spelling them out, each with the reason. */
export const EXEMPT_ACRONYMS = [
  { acronym: 'PDF', reason: 'the word people search for, on every page' },
  { acronym: 'PNG', reason: 'a file-format name, as on the files people save (CLAUDE.md, Plain words)' },
  { acronym: 'JPEG', reason: 'a file-format name, as on the files people save (CLAUDE.md, Plain words)' },
  { acronym: 'WebP', reason: 'a file-format name, as on the files people save (CLAUDE.md, Plain words)' },
  { acronym: 'ZIP', reason: 'a file-format name, as on the files people save (CLAUDE.md, Plain words)' },
  { acronym: 'KB', reason: 'a unit, held by the figures rule' },
  { acronym: 'MB', reason: 'a unit, held by the figures rule' },
  { acronym: 'GB', reason: 'a unit, held by the figures rule' },
  {
    acronym: 'IRCC',
    reason:
      "spelled out in the Canada visa page's lead and held there by that page's own test; the registry headline uses it first (DECISIONS.md, 10 December 2026)",
  },
  { acronym: 'Wi-Fi', reason: 'a name, not an acronym: it stands for nothing' },
] as const;

/** A developer's words for what the extension does; a page says it in plain words ("one of its own files"). */
export const DEVELOPER_WORDS: readonly RegExp[] = [
  /\bworkers?\b/i,
  /\bAPIs?\b/,
  /\bWebAssembly\b|\bWASM\b/,
  /\b(?:client|server)-side\b/i,
  /\bendpoints?\b/i,
  /\bpayloads?\b/i,
];

/**
 * Code or keyboard text a page leaves open to page translation, by its whole text, each with the
 * reason. Every other `code`, `kbd`, `samp` and `pre` carries `translate="no"`: a file name, an address
 * or a value the reader types, and the extension's menu paths, as its menus are in English only.
 */
export const TRANSLATED_CODE = [
  {
    text: 'Chrome settings → AI → On-device AI',
    reason: "a menu path of Chrome's own, in the copied policy: Chrome shows its settings in the language Chrome is set to",
  },
] as const;

export function siteRules(registry: readonly PageEntry[] = pages): SiteRules {
  return {
    origin: site.url,
    storeUrl: site.store.url,
    utm: site.store.utm,
    counterHosts: site.counter.hosts,
    counterScriptUrl: site.counter.scriptUrl,
    counterScriptBytes: COUNTER_SCRIPT_GZIP_BYTES,
    pages: [
      ...livePages(registry).map((page) => ({
        path: page.path,
        title: page.title,
        description: page.description,
        campaign: page.campaign,
        indexed: true,
        kind: page.kind,
        preview: previewImagePath(page.id),
      })),
      {
        path: notFoundPage.path,
        title: notFoundPage.title,
        description: notFoundPage.description,
        campaign: notFoundPage.campaign,
        indexed: false,
      },
    ],
    maxTitle: 60,
    maxDescription: 155,
    maxScriptBytes: 10_000,
    maxFontBytes: 110_000,
    bannedWords: BANNED_WORDS,
    fillerWords: FILLER_WORDS,
    contractions: CONTRACTIONS,
    acronyms: ACRONYMS,
    exemptAcronyms: EXEMPT_ACRONYMS,
    developerWords: DEVELOPER_WORDS,
    productName: PRODUCT_NAME,
    controlNames: CONTROL_NAMES,
    translatedCode: TRANSLATED_CODE,
    extensionMessages: EXTENSION_MESSAGES,
    repeatedRun: 10,
    maxSentenceWords: 35,
    units: [
      'bytes',
      'KB',
      'MB',
      'GB',
      'pages',
      'page',
      'px',
      'pixels',
      'million',
      '%',
      'seconds',
      'second',
      'minutes',
      'minute',
      'degrees',
      'degree',
      'dots',
      'words',
    ],
    maxLeadWords: 30,
  };
}
