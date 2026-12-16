/**
 * The home page reads the registry: a page that goes live later appears in
 * "Pick your job" (and About in "Who makes it") without the home page being
 * edited. Each test renders the real src/pages/index.astro with Astro's
 * Container API over a copy of the registry changed one way.
 */
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { pages as registryPages, type PageEntry, type PageId } from '../src/config/pages.ts';
import { parseHtml } from './lib/html.ts';
import { ROOT } from './lib/paths.ts';

type Registry = typeof import('../src/config/pages.ts');

/**
 * A job page the registry still has planned, taken by its status (never by
 * name, so the day it goes live the tests take the next one), and the change
 * its page run would make: live, with its row and its icon. Once every
 * job page is live, the last one stands in: every render sets it planned first
 * (`BASE`), so the tests keep their meaning.
 */
const PLANNED_JOB =
  registryPages.find((entry) => entry.kind === 'job' && entry.status !== 'live') ??
  registryPages.findLast((entry) => entry.kind === 'job');
if (!PLANNED_JOB) throw new Error('home-jobs: the registry has no job page to turn live.');
const BASE: Partial<Record<PageId, Partial<PageEntry>>> = { [PLANNED_JOB.id]: { status: 'planned' } };
const PLANNED_SHEET = readdirSync(join(ROOT, 'src/assets/captures', PLANNED_JOB.campaign)).find((file) =>
  /^after-sheet\.(?:png|jpe?g|webp)$/.test(file),
);
const GOES_LIVE: Partial<PageEntry> = {
  status: 'live',
  published: '2026-12-10',
  ...(PLANNED_SHEET ? { previewSheet: `src/assets/captures/${PLANNED_JOB.campaign}/${PLANNED_SHEET}` } : {}),
  jobRow: {
    result: 'One sentence on what the job gives, from the page run.',
    sheetAlt: 'The after sheet of the page that went live.',
    icon: 'stamp',
  },
};

async function renderHome(changes: Partial<Record<PageId, Partial<PageEntry>>>): Promise<Document> {
  vi.resetModules();
  const real = await vi.importActual<Registry>('../src/config/pages.ts');
  const merged = { ...BASE, ...changes };
  const pages = real.pages.map((entry) => ({ ...entry, ...merged[entry.id] }));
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

/** The job pages the real registry has live, and those it has planned, the one the tests turn live aside. */
async function registryJobs(): Promise<{ live: PageEntry[]; planned: PageEntry[] }> {
  const { pages } = await vi.importActual<Registry>('../src/config/pages.ts');
  const jobs = pages.filter((entry) => entry.kind === 'job' && entry.id !== PLANNED_JOB?.id);
  return { live: jobs.filter((entry) => entry.status === 'live'), planned: jobs.filter((entry) => entry.status !== 'live') };
}

const turnLive = (): Partial<Record<PageId, Partial<PageEntry>>> => ({ [PLANNED_JOB.id]: GOES_LIVE });

describe('the home job list, driven by the registry', () => {
  it('shows a job page that goes live as a row after the ones before it in the registry', async () => {
    const doc = await renderHome(turnLive());
    const { pages } = await vi.importActual<Registry>('../src/config/pages.ts');
    const expected = pages
      .filter((entry) => entry.kind === 'job' && (entry.status === 'live' || entry.id === PLANNED_JOB.id))
      .map((entry) => entry.path);
    expect(expected, `${PLANNED_JOB.label} is among the rows`).toContain(PLANNED_JOB.path);
    expect(rowLinks(doc), `the live jobs and ${PLANNED_JOB.label}, in registry order`).toEqual(expected);
    const row = doc.querySelector(`#jobs li[data-part="job-row"]:nth-child(${expected.indexOf(PLANNED_JOB.path) + 1})`);
    expect(row?.querySelector('a')?.textContent?.trim(), "the row's link is the page's label").toBe(PLANNED_JOB.label);
    expect(row?.textContent, "the row says what the job gives, from the page's registry entry").toContain(
      GOES_LIVE.jobRow?.result,
    );
    expect(row?.querySelector('img'), 'a job card shows no sheet picture').toBeNull();
    expect(
      row?.querySelector('svg[data-icon]')?.getAttribute('data-icon'),
      "the card shows the icon from the page's registry entry",
    ).toBe(GOES_LIVE.jobRow?.icon);
  });

  it('leaves planned job pages out', async () => {
    // Nothing turned live: every job page the registry has planned, the one the other tests turn live included.
    const doc = await renderHome({});
    const { planned } = await registryJobs();
    const all = [PLANNED_JOB, ...planned];
    for (const { path } of all) {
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
    await expect(renderHome({ [PLANNED_JOB.id]: { ...GOES_LIVE, jobRow: undefined } })).rejects.toThrow(
      new RegExp(PLANNED_JOB.id),
    );
  });

  it('links Who makes it to About once About is live, and not before', async () => {
    const planned = await renderHome({ about: { status: 'planned' } });
    expect(planned.querySelector('main [data-block="who-makes-it"] a[href="/about/"]')).toBeNull();
    const live = await renderHome({ about: { status: 'live' } });
    expect(
      live.querySelector('main [data-block="who-makes-it"] a[href="/about/"]'),
      'About is live: Who makes it links to it',
    ).not.toBeNull();
  });

  it('links no item of What else it does, whatever the registry says; the scan page has its card', async () => {
    // The test sets the page's status both ways, so it holds whatever the real registry says.
    const planned = await renderHome({ 'clean-scan': { status: 'planned' } });
    expect(planned.querySelector('main [data-block="what-else"] a'), 'the list holds no link').toBeNull();
    const live = await renderHome({
      'clean-scan': {
        status: 'live',
        previewSheet: 'src/assets/captures/clean-scan/after-sheet.jpg',
        jobRow: {
          result: 'A crooked grey scan comes out straight and white.',
          sheetAlt: 'A cleaned notice.',
          icon: 'scan-text',
        },
      },
    });
    expect(live.querySelector('main [data-block="what-else"] a'), 'the list holds no link').toBeNull();
    expect(
      live.querySelector('#jobs li[data-part="job-row"] a[href="/clean-up-scanned-pdf/"]'),
      'the scan page is linked from its job card',
    ).not.toBeNull();
  });
});
