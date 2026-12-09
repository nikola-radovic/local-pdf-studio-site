/**
 * The home page reads the registry: a page that goes live later appears in
 * "Pick your job" (and About in "Who makes it") without the home page being
 * edited. Each test renders the real src/pages/index.astro with Astro's
 * Container API over a copy of the registry changed one way.
 */
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PageEntry, PageId } from '../src/config/pages.ts';
import { parseHtml } from './lib/html.ts';

type Registry = typeof import('../src/config/pages.ts');

/** The Edit text page as its page run would leave it: live, with its row and its after sheet. */
const EDIT_TEXT_LIVE: Partial<PageEntry> = {
  status: 'live',
  published: '2026-12-10',
  previewSheet: 'src/assets/captures/edit-text/after-sheet.png',
  jobRow: {
    result: 'Click a paragraph, retype it, and the new words keep the font of the letter.',
    sheetAlt: 'A lease renewal letter after the rent in its third paragraph was retyped.',
  },
};

async function renderHome(changes: Partial<Record<PageId, Partial<PageEntry>>>): Promise<Document> {
  vi.resetModules();
  const real = await vi.importActual<Registry>('../src/config/pages.ts');
  const pages = real.pages.map((entry) => ({ ...entry, ...changes[entry.id] }));
  vi.doMock('../src/config/pages.ts', () => ({ ...real, pages }));
  const { default: Home } = await import('../src/pages/index.astro');
  const container = await AstroContainer.create();
  return parseHtml(await container.renderToString(Home));
}

afterEach(() => {
  vi.doUnmock('../src/config/pages.ts');
  vi.resetModules();
});

const rowLinks = (doc: Document): (string | null)[] =>
  Array.from(doc.querySelectorAll('#jobs li[data-part="job-row"] a')).map((a) => a.getAttribute('href'));

/** The job pages the real registry has live, and those it has planned, Edit text aside (the tests set it). */
async function registryJobs(): Promise<{ live: PageEntry[]; planned: PageEntry[] }> {
  const { pages } = await vi.importActual<Registry>('../src/config/pages.ts');
  const jobs = pages.filter((entry) => entry.kind === 'job' && entry.id !== 'edit-text');
  return { live: jobs.filter((entry) => entry.status === 'live'), planned: jobs.filter((entry) => entry.status !== 'live') };
}

describe('the home job list, driven by the registry', () => {
  it('shows a job page that goes live as a row after the ones before it in the registry', async () => {
    const doc = await renderHome({ 'edit-text': EDIT_TEXT_LIVE });
    const { pages } = await vi.importActual<Registry>('../src/config/pages.ts');
    const expected = pages
      .filter((entry) => entry.kind === 'job' && (entry.status === 'live' || entry.id === 'edit-text'))
      .map((entry) => entry.path);
    expect(expected, 'Edit text is among the rows').toContain('/edit-pdf-text-same-font/');
    expect(rowLinks(doc), 'the live jobs and Edit text, in registry order').toEqual(expected);
    const row = doc.querySelector(`#jobs li[data-part="job-row"]:nth-child(${expected.indexOf('/edit-pdf-text-same-font/') + 1})`);
    expect(row?.querySelector('a')?.textContent?.trim(), "the row's link is the page's label").toBe(
      'Edit text in the same font',
    );
    expect(row?.textContent, "the row says what the job gives, from the page's registry entry").toContain(
      EDIT_TEXT_LIVE.jobRow?.result,
    );
    expect(row?.querySelector('img')?.getAttribute('alt'), 'the row shows its after sheet, described').toBe(
      EDIT_TEXT_LIVE.jobRow?.sheetAlt,
    );
  });

  it('leaves planned job pages out', async () => {
    const doc = await renderHome({ 'edit-text': EDIT_TEXT_LIVE });
    const { planned } = await registryJobs();
    expect(planned.length, 'the registry still has planned job pages to leave out').toBeGreaterThan(0);
    for (const { path } of planned) {
      expect(doc.querySelector(`#jobs a[href="${path}"]`), `${path} is planned: no row`).toBeNull();
    }
  });

  it('shows no job list while no job page is live', async () => {
    const { live } = await registryJobs();
    const doc = await renderHome(Object.fromEntries(live.map((entry) => [entry.id, { status: 'planned' as const }])));
    expect(doc.querySelector('#jobs')).toBeNull();
    expect(doc.querySelector('main [data-block="end"]'), 'the rest of the page stays').not.toBeNull();
  });

  it('refuses to build a live job page without its row sentence', async () => {
    await expect(renderHome({ 'edit-text': { ...EDIT_TEXT_LIVE, jobRow: undefined } })).rejects.toThrow(/edit-text/);
  });

  it('links Who makes it to About once About is live, and not before', async () => {
    const planned = await renderHome({});
    expect(planned.querySelector('main [data-block="who-makes-it"] a[href="/about/"]')).toBeNull();
    const live = await renderHome({ about: { status: 'live' } });
    expect(
      live.querySelector('main [data-block="who-makes-it"] a[href="/about/"]'),
      'About is live: Who makes it links to it',
    ).not.toBeNull();
  });

  it('links an item of What else it does once its page is live', async () => {
    const planned = await renderHome({});
    expect(planned.querySelector('main [data-block="what-else"] a[href="/clean-up-scanned-pdf/"]')).toBeNull();
    const live = await renderHome({
      'clean-scan': {
        status: 'live',
        previewSheet: 'src/assets/captures/clean-scan/after-sheet.jpg',
        jobRow: { result: 'A crooked grey scan comes out straight and white.', sheetAlt: 'A cleaned notice.' },
      },
    });
    expect(
      live.querySelector('main [data-block="what-else"] a[href="/clean-up-scanned-pdf/"]'),
      'text recognition links to the scan page once it is live',
    ).not.toBeNull();
  });
});
