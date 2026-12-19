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
export type StoreLinkPosition = 'header' | 'top' | 'steps' | 'end' | 'footer' | 'badge';

/** Where an install button sits on a page: the top, after the steps, or the final band. */
export type InstallPosition = 'top' | 'steps' | 'end';

/**
 * Umami counts a click on a link or button that carries `data-umami-event`, and
 * records each `data-umami-event-<key>` with it, as a string
 * (docs.umami.is/docs/track-events).
 */
function clickAttributes(event: string, campaign: string, position: string): Record<string, string> {
  return {
    'data-umami-event': event,
    'data-umami-event-page': campaign,
    'data-umami-event-position': position,
  };
}

/** Umami's `data-umami-event` attributes for a store link. Harmless when no counter is loaded. */
export function storeClickAttributes(
  campaign: string,
  position: StoreLinkPosition,
): Record<string, string> {
  return clickAttributes('store-click', campaign, position);
}

/** Umami's `data-umami-event` attributes for a "Send to my computer" button. */
export function sendPageClickAttributes(
  campaign: string,
  position: InstallPosition,
): Record<string, string> {
  return clickAttributes('send-page-click', campaign, position);
}
