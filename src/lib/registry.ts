import { pages, type PageEntry, type PageId } from '../config/pages.ts';
import { site } from '../config/site.ts';

/** Every function takes the registry as an argument so the tests can pass their own. */
type Registry = readonly PageEntry[];

export function getPage(id: PageId, registry: Registry = pages): PageEntry {
  const page = registry.find((entry) => entry.id === id);
  if (!page) throw new Error(`No page "${id}" in the registry.`);
  return page;
}

export function isLive(id: PageId, registry: Registry = pages): boolean {
  return registry.some((entry) => entry.id === id && entry.status === 'live');
}

export function livePages(registry: Registry = pages): PageEntry[] {
  return registry.filter((entry) => entry.status === 'live');
}

/** Live job pages, in registry order: the order of every job list. */
export function liveJobPages(registry: Registry = pages): PageEntry[] {
  return livePages(registry).filter((entry) => entry.kind === 'job');
}

/** The page's related pages that are live, in the order the page lists them. */
export function relatedLivePages(page: PageEntry, registry: Registry = pages): PageEntry[] {
  return page.related
    .map((id) => registry.find((entry) => entry.id === id))
    .filter((entry): entry is PageEntry => entry !== undefined && entry.status === 'live');
}

/** Absolute address on the live site, e.g. `https://localpdfstudio.com/about/`. */
export function absoluteUrl(path: string): string {
  return new URL(path, site.url).href;
}

/** Site path of a page's 1200 x 630 link-preview picture (made by `npm run previews`). */
export function previewImagePath(id: PageId): string {
  return `/og/${id}.png`;
}
