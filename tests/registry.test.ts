/** The page registry holds every page of the plan, and its helpers link live pages only. */
import { describe, expect, it } from 'vitest';
import { notFoundPage, pages, type PageEntry } from '../src/config/pages.ts';
import {
  getPage,
  isLive,
  liveJobPages,
  livePages,
  relatedLivePages,
} from '../src/lib/registry.ts';

describe('the page registry', () => {
  it('holds the nine pages: home, six jobs, about and privacy', () => {
    expect(pages.map((page) => page.id)).toEqual([
      'home',
      'fill-from-excel',
      'redact',
      'edit-text',
      'compress-visa-canada',
      'clean-scan',
      'remove-personal-info',
      'about',
      'privacy',
    ]);
    expect(pages.filter((page) => page.kind === 'job')).toHaveLength(6);
  });

  it('gives every page a unique address, campaign tag and title', () => {
    for (const key of ['id', 'path', 'campaign', 'title', 'headline'] as const) {
      const values = pages.map((page) => page[key]);
      expect(new Set(values).size, key).toBe(values.length);
    }
    expect(pages.map((page) => page.campaign)).not.toContain(notFoundPage.campaign);
  });

  it('writes every address short, lowercase and with a trailing slash', () => {
    for (const page of pages) expect(page.path).toMatch(/^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)?$/);
  });

  it('keeps titles to 60 characters and descriptions to 155, planned pages too', () => {
    for (const page of [...pages, notFoundPage]) {
      expect([...page.title].length, page.title).toBeLessThanOrEqual(60);
      expect([...page.description].length, page.description).toBeLessThanOrEqual(155);
      expect(page.headline.trim()).not.toBe('');
    }
  });

  it('uses campaign tags a store address can carry as they are', () => {
    for (const page of [...pages, notFoundPage]) expect(page.campaign).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  });

  it('relates each job page to two or three other job pages', () => {
    const jobIds = pages.filter((page) => page.kind === 'job').map((page) => page.id);
    for (const page of pages) {
      expect(page.related, page.id).not.toContain(page.id);
      expect(new Set(page.related).size).toBe(page.related.length);
      for (const id of page.related) expect(jobIds, `${page.id} relates to ${id}`).toContain(id);
      if (page.kind === 'job') {
        expect(page.related.length).toBeGreaterThanOrEqual(2);
        expect(page.related.length).toBeLessThanOrEqual(3);
      }
    }
  });

  it('has the home page live', () => {
    expect(isLive('home')).toBe(true);
  });
});

describe('the registry helpers', () => {
  const entry = (id: PageEntry['id'], kind: PageEntry['kind'], status: PageEntry['status'], related: PageEntry['id'][] = []): PageEntry => ({
    id,
    kind,
    path: id === 'home' ? '/' : `/${id}/`,
    label: id,
    title: id,
    description: id,
    headline: id,
    campaign: id,
    related,
    status,
  });
  const registry: PageEntry[] = [
    entry('home', 'home', 'live'),
    entry('redact', 'job', 'live', ['remove-personal-info', 'edit-text']),
    entry('edit-text', 'job', 'planned', ['redact']),
    entry('remove-personal-info', 'job', 'live', ['redact']),
    entry('about', 'info', 'live'),
  ];

  it('lists live pages only', () => {
    expect(livePages(registry).map((page) => page.id)).toEqual(['home', 'redact', 'remove-personal-info', 'about']);
  });

  it('lists live job pages in registry order', () => {
    expect(liveJobPages(registry).map((page) => page.id)).toEqual(['redact', 'remove-personal-info']);
  });

  it("keeps a page's related pages that are live, in the page's order", () => {
    expect(relatedLivePages(getPage('redact', registry), registry).map((page) => page.id)).toEqual([
      'remove-personal-info',
    ]);
    expect(relatedLivePages(getPage('edit-text', registry), registry).map((page) => page.id)).toEqual(['redact']);
  });

  it('knows which pages are live', () => {
    expect(isLive('about', registry)).toBe(true);
    expect(isLive('edit-text', registry)).toBe(false);
    expect(isLive('privacy', registry)).toBe(false);
  });

  it('refuses a page that is not in the registry', () => {
    expect(() => getPage('privacy', registry)).toThrow(/privacy/);
  });
});
