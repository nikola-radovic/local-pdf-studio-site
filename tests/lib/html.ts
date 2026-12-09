import { Window } from 'happy-dom';

/**
 * One inert window for parsing built HTML: no script runs, no file loads, and
 * any request it would make is refused, so a check never reaches the network.
 */
const window = new Window({
  settings: {
    disableJavaScriptEvaluation: true,
    disableJavaScriptFileLoading: true,
    disableCSSFileLoading: true,
    disableIframePageLoading: true,
    disableComputedStyleRendering: true,
    handleDisabledFileLoadingAsSuccess: true,
    navigation: {
      disableMainFrameNavigation: true,
      disableChildFrameNavigation: true,
      disableChildPageNavigation: true,
      disableFallbackToSetURL: true,
    },
    fetch: {
      interceptor: {
        beforeAsyncRequest: async () => {
          throw new Error('The HTML checks make no requests.');
        },
        beforeSyncRequest: () => {
          throw new Error('The HTML checks make no requests.');
        },
      },
    },
  },
});

export function parseHtml(html: string): Document {
  return new window.DOMParser().parseFromString(html, 'text/html') as unknown as Document;
}

export function serializeHtml(doc: Document): string {
  return `<!DOCTYPE html>${doc.documentElement.outerHTML}`;
}
