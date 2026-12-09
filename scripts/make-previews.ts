/**
 * Makes the 1200 x 630 link-preview picture of each live page: paper
 * background, the headline, and the page's after sheet once it has one
 * (`previewSheet` in the registry). Writes public/og/<page id>.png, which is
 * committed, so the build needs no image-rendering package.
 *
 *   npm run previews                 every live page
 *   npm run previews -- redact home  the named pages, live or planned
 *
 * Needs Google Chrome or Chromium; set CHROME_PATH if it is not found. Chrome
 * runs headless with a throwaway profile.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { pages, type PageEntry } from '../src/config/pages.ts';
import { site } from '../src/config/site.ts';
import { livePages, previewImagePath } from '../src/lib/registry.ts';

const WIDTH = 1200;
const HEIGHT = 630;
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function findChrome(): string {
  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ];
  const found = candidates.find((path) => path && existsSync(path));
  if (!found) throw new Error('Chrome not found. Set CHROME_PATH to the Chrome or Chromium binary.');
  return found;
}

function dataUrl(path: string, type: string): string {
  return `data:${type};base64,${readFileSync(path).toString('base64')}`;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

const IMAGE_TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

function cardHtml(page: PageEntry): string {
  // Fonts are inlined: Chrome refuses font files from file:// pages.
  const serif = dataUrl(join(root, 'public/fonts/newsreader-500-latin.woff2'), 'font/woff2');
  const sans = dataUrl(
    join(root, 'public/fonts/atkinson-hyperlegible-next-latin.woff2'),
    'font/woff2',
  );
  const logo = readFileSync(join(root, 'public/favicon.svg'), 'utf8');

  let sheet = '';
  if (page.previewSheet) {
    const sheetPath = join(root, page.previewSheet);
    const type = IMAGE_TYPES[extname(sheetPath).toLowerCase()];
    if (!type) throw new Error(`${page.id}: previewSheet must be PNG, JPEG or WebP.`);
    sheet = `<div class="sheet"><img src="${dataUrl(sheetPath, type)}" alt=""></div>`;
  }

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><style>
@font-face { font-family: 'Newsreader'; font-weight: 500; src: url(${serif}) format('woff2'); }
@font-face { font-family: 'Atkinson Hyperlegible Next'; font-weight: 400 700; src: url(${sans}) format('woff2'); }
html, body { margin: 0; width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; }
body {
  box-sizing: border-box; display: grid; gap: 56px; padding: 64px 72px;
  grid-template-columns: ${sheet ? 'minmax(0, 1fr) 400px' : 'minmax(0, 1fr)'};
  background: #fbfaf7; color: #0b1220; font-family: 'Atkinson Hyperlegible Next', sans-serif;
}
.text { display: flex; flex-direction: column; justify-content: space-between; min-width: 0; }
.brand { display: flex; align-items: center; gap: 16px; font-size: 30px; font-weight: 700; }
.brand svg { width: 52px; height: 52px; }
h1 {
  margin: 0; font-family: 'Newsreader', serif; font-weight: 500; line-height: 1.08;
  font-size: ${sheet ? 56 : 72}px; text-wrap: balance;
}
.domain { color: #4a5265; font-size: 26px; }
.sheet {
  align-self: center; overflow: hidden; background: #ffffff; border-radius: 2px;
  box-shadow: 0 1px 2px rgb(11 18 32 / 0.08), 0 6px 20px rgb(11 18 32 / 0.08);
}
.sheet img { display: block; width: 100%; height: auto; }
</style></head><body>
<div class="text">
  <div class="brand">${logo}<span>${escapeHtml(site.name)}</span></div>
  <h1>${escapeHtml(page.headline)}</h1>
  <div class="domain">${escapeHtml(site.domain)}</div>
</div>
${sheet}
</body></html>`;
}

function pngSize(path: string): { width: number; height: number } {
  const bytes = readFileSync(path);
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

function render(chrome: string, page: PageEntry, workDir: string): string {
  const htmlPath = join(workDir, `${page.id}.html`);
  writeFileSync(htmlPath, cardHtml(page));
  const outPath = join(root, 'public', previewImagePath(page.id));
  mkdirSync(dirname(outPath), { recursive: true });
  execFileSync(
    chrome,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--no-first-run',
      '--no-default-browser-check',
      '--force-device-scale-factor=1',
      `--user-data-dir=${join(workDir, 'profile')}`,
      `--window-size=${WIDTH},${HEIGHT}`,
      '--virtual-time-budget=5000',
      `--screenshot=${outPath}`,
      pathToFileURL(htmlPath).href,
    ],
    { stdio: 'pipe' },
  );
  const size = pngSize(outPath);
  if (size.width !== WIDTH || size.height !== HEIGHT) {
    throw new Error(`${outPath} is ${size.width} x ${size.height}, not ${WIDTH} x ${HEIGHT}.`);
  }
  return outPath;
}

function selectPages(ids: string[]): PageEntry[] {
  if (ids.length === 0) return livePages();
  return ids.map((id) => {
    const page = pages.find((entry) => entry.id === id);
    if (!page) throw new Error(`No page "${id}" in the registry.`);
    return page;
  });
}

const chrome = findChrome();
const workDir = mkdtempSync(join(tmpdir(), 'lps-previews-'));
try {
  for (const page of selectPages(process.argv.slice(2))) {
    const out = render(chrome, page, workDir);
    console.log(`${page.id}: ${out.slice(root.length + 1)} (${WIDTH} x ${HEIGHT})`);
  }
} finally {
  rmSync(workDir, { recursive: true, force: true });
}
