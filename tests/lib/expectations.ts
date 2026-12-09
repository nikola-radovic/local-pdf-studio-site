/** The rule set for this site, built from the page registry and the config. */
import { notFoundPage, pages, type PageEntry } from '../../src/config/pages.ts';
import { site } from '../../src/config/site.ts';
import { livePages, previewImagePath } from '../../src/lib/registry.ts';
import type { SiteRules } from './site-rules.ts';

/**
 * Gzip size of https://cloud.umami.is/script.js, which the build cannot read.
 * Measured 2026-12-09: 9,490 bytes raw, 4,242 gzip-compressed.
 */
export const COUNTER_SCRIPT_GZIP_BYTES = 4242;

/** DESIGN.md, "What the site will not have": no "seamless", "effortless", "powerful" or "unlock". */
export const BANNED_WORDS = /\b(?:seamless(?:ly)?|effortless(?:ly)?|powerful(?:ly)?|unlock(?:s|ed|ing)?)\b/;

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
  };
}
