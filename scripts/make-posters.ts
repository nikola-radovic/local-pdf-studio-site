/**
 * Makes the poster of each job page's film (template A, the owner's choice of
 * 19 December 2026): on the desk colour, centred, the job's icon and "How it
 * works", the page's label in the serif with a short coral line under it (the
 * figure's mark), and where the job starts. Words only: no screenshot and no
 * painted Play button (the owner, 20 and 21 December 2026), since the
 * browser's own bar, drawn over the film's foot, starts the film. Only the
 * tool's icon, its name and its "Where" line change from one poster to the
 * next.
 *
 * The words are centred in the poster's top 278 px of 414 (67 %), above
 * Chrome's bar: its shadow covers a film's bottom 104 px at every width
 * (headless Chrome 152, measured 21 December 2026), and the smallest film
 * from 768 px windows is 600 x 327 (at 960 px), whose shadow starts 68 %
 * down. Below 768 px the bar covers the lower words (the owner, 21 December
 * 2026); tests/tool-videos.test.ts reads each poster's lowest word.
 *
 * 760 x 414 CSS pixels at twice the size (1520 x 828), the films' 1920:1046
 * shape. Writes src/assets/films/<page id>-poster.png, which is committed, so
 * the build only converts it.
 *
 *   npm run posters                     every live page with a film
 *   npm run posters -- redact edit-text the named pages
 *
 * Needs Google Chrome or Chromium; set CHROME_PATH if it is not found.
 */
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pages, type FilmEntry, type PageEntry } from '../src/config/pages.ts';
import { livePages } from '../src/lib/registry.ts';
import { dataUrl, escapeHtml, findChrome, screenshot } from './lib/headless-picture.ts';

const WIDTH = 760;
const HEIGHT = 414;
const SCALE = 2;
/** The height, from the top, the words are centred in: the part of the poster above the player's bar. */
const WORDS_AREA = 278;
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

type IconNode = [string, Record<string, string>][];
const icons = JSON.parse(readFileSync(join(root, 'src/components/icons/icons.json'), 'utf8')) as Record<string, IconNode>;

function iconSvg(name: string): string {
  const nodes = icons[name];
  if (!nodes) throw new Error(`No icon named ${name} in src/components/icons/icons.json.`);
  const shapes = nodes
    .map(([tag, attributes]) => `<${tag} ${Object.entries(attributes).map(([key, value]) => `${key}="${escapeHtml(value)}"`).join(' ')}/>`)
    .join('');
  return `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${shapes}</svg>`;
}

/** The "Where" line: `**Name**` marks a control name, drawn in bold. */
function whereHtml(where: string): string {
  return escapeHtml(where).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
}

function posterHtml(page: PageEntry, film: FilmEntry): string {
  // Fonts are inlined: Chrome refuses font files from file:// pages.
  const serif = dataUrl(join(root, 'public/fonts/newsreader-500-latin.woff2'), 'font/woff2');
  const sans = dataUrl(join(root, 'public/fonts/atkinson-hyperlegible-next-latin.woff2'), 'font/woff2');
  if (!page.jobRow) throw new Error(`${page.id}: a film's page needs its job row, for the icon.`);

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><style>
@font-face { font-family: 'Newsreader'; font-weight: 500; src: url(${serif}) format('woff2'); }
@font-face { font-family: 'Atkinson Hyperlegible Next'; font-weight: 400 700; src: url(${sans}) format('woff2'); }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; }
body { display: grid; place-items: center; padding-bottom: ${HEIGHT - WORDS_AREA}px; background: #f3f1ec; color: #0b1220;
  font-family: 'Atkinson Hyperlegible Next', sans-serif; text-align: center; }
.stack { display: grid; justify-items: center; width: 700px; }
.row { display: flex; align-items: center; gap: 12px; }
.tile { width: 48px; height: 48px; border-radius: 10px; background: #ffffff; display: grid; place-items: center; }
.label { font-size: 14px; font-weight: 700; letter-spacing: 0.09em; text-transform: uppercase; color: #4a5265; }
h1 { margin-top: 22px; font-family: 'Newsreader', serif; font-weight: 500; font-size: 48px; line-height: 1.08; text-wrap: balance; }
.line { margin-top: 16px; width: 56px; height: 3px; border-radius: 2px; background: #ff385c; }
.where { margin-top: 16px; font-size: 22px; line-height: 1.4; color: #4a5265; }
.where b { color: #0b1220; }
</style></head><body>
<div class="stack">
  <div class="row"><span class="tile">${iconSvg(page.jobRow.icon)}</span><span class="label">How it works</span></div>
  <h1>${escapeHtml(page.label)}</h1>
  <span class="line"></span>
  <p class="where">Where: ${whereHtml(film.where)}</p>
</div>
</body></html>`;
}

function selectPages(ids: string[]): PageEntry[] {
  const chosen = ids.length === 0 ? livePages() : ids.map((id) => {
    const page = pages.find((entry) => entry.id === id);
    if (!page) throw new Error(`No page "${id}" in the registry.`);
    return page;
  });
  return chosen.filter((page) => {
    if (!page.film && ids.length > 0) throw new Error(`${page.id} has no film in the registry.`);
    return page.film !== undefined;
  });
}

const chrome = findChrome();
const workDir = mkdtempSync(join(tmpdir(), 'lps-posters-'));
try {
  for (const page of selectPages(process.argv.slice(2))) {
    const film = page.film as FilmEntry;
    const outPath = join(root, film.poster);
    screenshot({ chrome, workDir, name: `${page.id}.html`, html: posterHtml(page, film), outPath, width: WIDTH, height: HEIGHT, scale: SCALE });
    console.log(`${page.id}: ${film.poster} (${WIDTH * SCALE} x ${HEIGHT * SCALE})`);
  }
} finally {
  rmSync(workDir, { recursive: true, force: true });
}
