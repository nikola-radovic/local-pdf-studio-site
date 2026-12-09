import { site } from '../config/site.ts';

export interface CounterConfig {
  websiteId: string;
  scriptUrl: string;
  hosts: readonly string[];
}

export interface CounterScript {
  src: string;
  websiteId: string;
  /** Counts only on the live domain, so local and preview visits are not recorded. */
  domains: string;
}

/** The Umami script to write into every page, or null while no website ID is configured. */
export function counterScript(
  counter: CounterConfig = site.counter,
  domain: string = site.domain,
): CounterScript | null {
  const websiteId = counter.websiteId.trim();
  if (websiteId === '') return null;
  return { src: counter.scriptUrl, websiteId, domains: domain };
}

/** Where a store link sits on the page; sent with every store click the counter records. */
export type StoreLinkPosition = 'header' | 'top' | 'steps' | 'end' | 'footer';

/** Umami's `data-umami-event` attributes for a store link. Harmless when no counter is loaded. */
export function storeClickAttributes(
  campaign: string,
  position: StoreLinkPosition,
): Record<string, string> {
  return {
    'data-umami-event': 'store-click',
    'data-umami-event-page': campaign,
    'data-umami-event-position': position,
  };
}
