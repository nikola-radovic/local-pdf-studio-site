/**
 * The films on the job pages (feature tool-videos): each live job page's top
 * figure is a short film of the job in the extension, from where the tool is to
 * the result. It plays on a click only, with the browser's own controls, and has
 * no sound; nothing downloads before Play; it is a file on this site; its
 * caption points to the steps, which give it in words. Global setup has built
 * dist/; these checks read the built HTML and the built files.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { FilmEntry, PageEntry } from '../src/config/pages.ts';
import { absoluteUrl, getPage, liveJobPages } from '../src/lib/registry.ts';
import { parseHtml } from './lib/html.ts';
import { readMp4 } from './lib/mp4.ts';
import { DIST, ROOT } from './lib/paths.ts';
import { readPng } from './lib/png.ts';

const JOBS = liveJobPages();
/** How far a length may stand from the file's, in seconds. */
const LENGTH_TOLERANCE = 0.1;
/** The poster's size in pixels: 760 by 414 CSS pixels at twice the size, the films' 1920:1046 shape. */
const POSTER = { width: 1520, height: 828 };

const text = (element: Element | null | undefined): string => (element?.textContent ?? '').replace(/\s+/g, ' ').trim();

function built(page: PageEntry): Document {
  const file = join(DIST, page.path, 'index.html');
  expect(existsSync(file), `${page.id} must be built at dist${page.path}index.html`).toBe(true);
  return parseHtml(readFileSync(file, 'utf8'));
}

function film(page: PageEntry): FilmEntry {
  expect(page.film, `${page.id}: a live job page has its film in the registry`).toBeDefined();
  return page.film as FilmEntry;
}

/** A site address's built file, or null. */
function builtFile(address: string | null | undefined): string | null {
  if (!address) return null;
  const path = new URL(address, 'https://localpdfstudio.com/').pathname;
  const file = join(DIST, decodeURIComponent(path));
  return existsSync(file) ? file : null;
}

function pngSize(path: string): { width: number; height: number } | null {
  const bytes = readFileSync(path);
  if (bytes.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') return null;
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

function structuredData(doc: Document): Record<string, unknown>[] {
  const found: Record<string, unknown>[] = [];
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) value.forEach(visit);
    else if (value !== null && typeof value === 'object') {
      found.push(value as Record<string, unknown>);
      Object.values(value).forEach(visit);
    }
  };
  for (const script of Array.from(doc.querySelectorAll('script[type="application/ld+json"]'))) {
    visit(JSON.parse(script.textContent ?? ''));
  }
  return found;
}

/** An ISO 8601 duration of the form PT[nH][nM][n.nS], in seconds, or NaN. */
function isoSeconds(value: unknown): number {
  const match = typeof value === 'string' ? /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?$/.exec(value) : null;
  if (!match || value === 'PT') return Number.NaN;
  return Number(match[1] ?? 0) * 3600 + Number(match[2] ?? 0) * 60 + Number(match[3] ?? 0);
}

function topFigure(doc: Document): Element | null {
  return doc.querySelector('main [data-block="top"] figure');
}

describe('the films in the registry', () => {
  it('gives every live job page a film of its own, a file on this site named after the page', () => {
    expect(JOBS.length, 'six live job pages').toBe(6);
    for (const page of JOBS) {
      const entry = film(page);
      expect(entry.file, `${page.id}: the film's address`).toBe(`/videos/${page.id}.mp4`);
      expect(existsSync(join(ROOT, 'public', entry.file)), `${page.id}: public${entry.file} is committed`).toBe(true);
      expect(entry.published, `${page.id}: the day it went on the page`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(entry.description.trim(), `${page.id}: a sentence on what the film shows`).not.toBe('');
      expect(entry.where, `${page.id}: the poster says where the job starts`).toMatch(/^\S.*\*\*[^*]+\*\*/);
    }
  });

  it('reads each film file: one picture track, no sound track, and the length the registry gives', () => {
    for (const page of JOBS) {
      const entry = film(page);
      const path = join(ROOT, 'public', entry.file);
      const info = existsSync(path) ? readMp4(readFileSync(path)) : null;
      expect(info, `${page.id}: ${entry.file} is an MP4 file with a movie box`).not.toBeNull();
      expect(info?.handlers, `${page.id}: one picture track and no sound track`).toEqual(['vide']);
      expect(
        Math.abs((info?.seconds ?? Number.NaN) - entry.seconds),
        `${page.id}: the registry's ${entry.seconds} s against the file's ${info?.seconds} s`,
      ).toBeLessThanOrEqual(LENGTH_TOLERANCE);
    }
  });

  it('keeps each poster in the repository at 1520 x 828, and nothing else beside them', () => {
    for (const page of JOBS) {
      const entry = film(page);
      expect(entry.poster, `${page.id}: the poster's path`).toBe(`src/assets/films/${page.id}-poster.png`);
      expect(existsSync(join(ROOT, entry.poster)), `${page.id}: ${entry.poster} is committed`).toBe(true);
      expect(pngSize(join(ROOT, entry.poster)), `${page.id}: npm run posters makes it at twice 760 x 414`).toEqual(POSTER);
    }
    // The owner, 20 December 2026: the posters carry no screenshot, so no proof crop or sheet is kept for them.
    expect(readdirSync(join(ROOT, 'src/assets/films')).sort(), 'src/assets/films holds the six posters only').toEqual(
      JOBS.map((page) => `${page.id}-poster.png`).sort(),
    );
  });

  it('keeps each poster’s words above the player’s bar on every film from 768 px windows', () => {
    // Chrome's bar shades a film's bottom 104 px at every width (headless Chrome 152, 16 px root, measured
    // 21 December 2026). The smallest film from 768 px windows is 600 x 327, at 960 px. Below 768 px the bar
    // covers the lower words, by the owner's choice (21 December 2026).
    const SHADOW_PX = 104;
    const SMALLEST_FILM_HEIGHT = (600 * 1046) / 1920;
    const lowestShare = 1 - SHADOW_PX / SMALLEST_FILM_HEIGHT;
    const DESK = [0xf3, 0xf1, 0xec];
    for (const page of JOBS) {
      const png = readPng(readFileSync(join(ROOT, film(page).poster)));
      expect(png, `${page.id}: the poster reads as an 8-bit PNG`).not.toBeNull();
      if (!png) continue;
      let lowest = -1;
      for (let row = png.height - 1; row >= 0 && lowest < 0; row -= 1) {
        for (let column = 0; column < png.width; column += 1) {
          const at = (row * png.width + column) * png.channels;
          if (DESK.some((value, channel) => Math.abs((png.data[at + channel] ?? value) - value) > 24)) {
            lowest = row;
            break;
          }
        }
      }
      expect(lowest, `${page.id}: the poster has words on the desk colour`).toBeGreaterThan(0);
      const limit = Math.floor(lowestShare * png.height);
      expect(lowest + 1, `${page.id}: its lowest word ends ${lowest + 1} of ${png.height} rows down; the shadow starts at row ${limit}`).toBeLessThanOrEqual(
        limit,
      );
    }
  });

  it('serves no film that no page shows', () => {
    const folder = join(ROOT, 'public', 'videos');
    const files = existsSync(folder) ? readdirSync(folder).sort() : [];
    expect(files, 'public/videos holds the six films, one per live job page').toEqual(
      JOBS.map((page) => `${page.id}.mp4`).sort(),
    );
  });
});

describe('the film at the top of each job page', () => {
  for (const page of JOBS) {
    describe(page.label, () => {
      it('is the top figure: one video and no picture beside it', () => {
        const doc = built(page);
        const top = doc.querySelector('main [data-block="top"]');
        const figures = Array.from(top?.querySelectorAll('figure') ?? []);
        expect(figures.length, 'one figure at the top').toBe(1);
        expect(figures[0]?.querySelectorAll('video').length, 'the figure holds the film').toBe(1);
        expect(top?.querySelectorAll('img').length, 'no sheet or picture is left at the top').toBe(0);
      });

      it('plays on a click only, with the browser’s controls, and downloads nothing before Play', () => {
        const entry = film(page);
        const doc = built(page);
        const video = topFigure(doc)?.querySelector('video') ?? null;
        expect(video, 'the film').not.toBeNull();
        expect(video?.hasAttribute('controls'), "the browser's own controls").toBe(true);
        expect(video?.getAttribute('preload'), 'nothing downloads before Play').toBe('none');
        expect(video?.hasAttribute('playsinline'), 'it plays in the page on a phone').toBe(true);
        expect(video?.hasAttribute('autoplay'), 'it never plays by itself').toBe(false);
        expect(video?.hasAttribute('loop'), 'it does not loop').toBe(false);
        expect(video?.hasAttribute('muted'), 'nothing to mute: it has no sound').toBe(false);
        expect([video?.getAttribute('width'), video?.getAttribute('height')], 'the file’s size, so the box holds before the poster loads').toEqual(
          [String(entry.width), String(entry.height)],
        );
        const preloads = Array.from(doc.querySelectorAll('link[href]')).filter((link) =>
          (link.getAttribute('href') ?? '').endsWith('.mp4'),
        );
        expect(preloads.length, 'no link in the head fetches the film early').toBe(0);
      });

      it('is one MP4 file on this site with no sound track, as long as the registry says', () => {
        const entry = film(page);
        const video = topFigure(built(page))?.querySelector('video');
        expect(video?.getAttribute('src'), 'the file is given by its one source').toBeNull();
        const sources = Array.from(video?.querySelectorAll('source') ?? []);
        expect(sources.map((source) => [source.getAttribute('src'), source.getAttribute('type')])).toEqual([
          [entry.file, 'video/mp4'],
        ]);
        const file = builtFile(entry.file);
        expect(file, `${entry.file} is built`).not.toBeNull();
        const info = file ? readMp4(readFileSync(file)) : null;
        expect(info?.handlers, 'one picture track, no sound track').toEqual(['vide']);
        expect(Math.abs((info?.seconds ?? Number.NaN) - entry.seconds)).toBeLessThanOrEqual(LENGTH_TOLERANCE);
      });

      it('shows its poster, a picture on this site, until it is played', () => {
        const poster = topFigure(built(page))?.querySelector('video')?.getAttribute('poster');
        expect(poster ?? '', 'a poster').not.toBe('');
        expect(poster ?? '', 'served from this site').toMatch(/^\/[^/]/);
        expect(builtFile(poster), `${poster} is built`).not.toBeNull();
      });

      it('has a caption that gives its length, says it has no sound and links to the steps, and a mark label', () => {
        const entry = film(page);
        const doc = built(page);
        const figure = topFigure(doc);
        const caption = figure?.querySelector(':scope > figcaption');
        expect(caption, 'a caption under the film').not.toBeNull();
        expect(caption?.textContent ?? '', 'its length, in whole seconds, the figure joined to its unit').toContain(`${Math.round(entry.seconds)}\u00a0seconds`);
        expect(text(caption), 'it has no sound').toMatch(/no sound/);
        const link = caption?.querySelector('a[href="#steps-heading"]');
        expect(link, 'a link to the steps, the film in words').not.toBeNull();
        expect(doc.getElementById('steps-heading'), 'the steps are on the page').not.toBeNull();
        const mark = figure?.querySelector('[data-part="mark"]');
        expect(text(mark), 'the coral line on the poster, with the poster’s words for screen readers').toContain(
          page.label,
        );
      });

      it('describes the film in its structured data: name, description, poster, file, length and day', () => {
        const entry = film(page);
        const doc = built(page);
        const videos = structuredData(doc).filter((item) => item['@type'] === 'VideoObject');
        expect(videos.length, 'one video entry').toBe(1);
        const video = videos[0] ?? {};
        expect(String(video.name ?? '').trim(), 'a name').not.toBe('');
        expect(video.description, 'the registry’s sentence').toBe(entry.description);
        expect(video.contentUrl, 'the film file').toBe(absoluteUrl(entry.file));
        const poster = topFigure(doc)?.querySelector('video')?.getAttribute('poster') ?? '-';
        expect(video.thumbnailUrl, 'the poster the page shows').toBe(absoluteUrl(poster));
        expect(video.uploadDate, 'the day it went on the page').toBe(entry.published);
        expect(Math.abs(isoSeconds(video.duration) - entry.seconds), `duration ${String(video.duration)}`).toBeLessThanOrEqual(
          LENGTH_TOLERANCE,
        );
      });
    });
  }
});

describe('the words that follow the films', () => {
  it('gives the Edit text page’s figures from the run that typed $1,535, as the film does', () => {
    const main = text(built(getPage('edit-text')).querySelector('main'));
    expect(main, 'the rent the film types').toContain('$1,535');
    expect(main, 'not the earlier run’s rent').not.toContain('$1,450');
  });

  it('gives the Remove personal information page’s figures from the courtyard proposal, as the film does', () => {
    const doc = built(getPage('remove-personal-info'));
    const main = text(doc.querySelector('main'));
    expect(main, 'the film’s proposal').toMatch(/courtyard proposal/i);
    expect(main, 'not the earlier garden proposal').not.toMatch(/garden proposal/i);
    for (const name of ['what-you-get', 'why-not']) {
      const block = text(doc.querySelector(`main [data-block="${name}"]`));
      expect(block, `${name}: the courtyard proposal has no box over its text`).not.toMatch(/\bbox\b/);
    }
  });

  it('points at the film, not at pictures the pages no longer show', () => {
    for (const page of JOBS) {
      const main = text(built(page).querySelector('main'));
      expect(main, `${page.id}: no "pictures above" or "as the pictures show"`).not.toMatch(
        /\bpictures (?:above|show)\b|\bin the pictures\b/,
      );
    }
  });
});
