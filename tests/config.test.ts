/** The config's derived values: store addresses, the counter, the checked date. */
import { describe, expect, it } from 'vitest';
import { site, taggedStoreUrl } from '../src/config/site.ts';
import { counterScript, storeClickAttributes } from '../src/lib/counter.ts';
import { formatDay } from '../src/lib/dates.ts';

describe('the site config', () => {
  it('serves the bare domain over HTTPS', () => {
    expect(site.url).toBe(`https://${site.domain}`);
    expect(site.domain).not.toMatch(/^www\./);
  });

  it('tags a store address as section 5 sets out', () => {
    expect(taggedStoreUrl('redact')).toBe(
      `${site.store.url}?utm_source=website&utm_medium=site&utm_campaign=redact`,
    );
    expect(site.store.url).not.toContain('?');
  });

  it('records the version and the day the pages were checked', () => {
    expect(site.extension.version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(site.extension.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(formatDay('2026-12-09')).toBe('9 December 2026');
    expect(() => formatDay('9 December')).toThrow();
  });
});

describe('the page counter', () => {
  const counter = { ...site.counter };

  it('writes no script while the website ID is empty', () => {
    expect(counterScript({ ...counter, websiteId: '' })).toBeNull();
    expect(counterScript({ ...counter, websiteId: '   ' })).toBeNull();
  });

  it('writes the Umami script, counting the live domain only, once an ID is set', () => {
    expect(counterScript({ ...counter, websiteId: 'abc-123' }, 'localpdfstudio.com')).toEqual({
      src: 'https://cloud.umami.is/script.js',
      websiteId: 'abc-123',
      domains: 'localpdfstudio.com',
    });
  });

  it('names the page and the position of every store click', () => {
    expect(storeClickAttributes('redact', 'top')).toEqual({
      'data-umami-event': 'store-click',
      'data-umami-event-page': 'redact',
      'data-umami-event-position': 'top',
    });
  });
});
