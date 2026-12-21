/**
 * What the picture-making scripts share: finding Chrome, inlining a file as a
 * data address, escaping text for HTML, reading a PNG's size, and taking a
 * screenshot of a page of HTML with headless Chrome and a throwaway profile.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

export function findChrome(): string {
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

export function dataUrl(path: string, type: string): string {
  return `data:${type};base64,${readFileSync(path).toString('base64')}`;
}

export function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export const IMAGE_TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

export function pngSize(path: string): { width: number; height: number } {
  const bytes = readFileSync(path);
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

export interface Screenshot {
  chrome: string;
  /** A scratch folder: the page's HTML and Chrome's profile go in it. */
  workDir: string;
  /** The HTML file's name in the scratch folder. */
  name: string;
  html: string;
  outPath: string;
  /** The window in CSS pixels. */
  width: number;
  height: number;
  /** Device pixels per CSS pixel: the PNG is width x scale by height x scale. */
  scale: number;
}

/** Renders the HTML in headless Chrome, writes the PNG and checks its size. */
export function screenshot({ chrome, workDir, name, html, outPath, width, height, scale }: Screenshot): void {
  const htmlPath = join(workDir, name);
  writeFileSync(htmlPath, html);
  mkdirSync(dirname(outPath), { recursive: true });
  execFileSync(
    chrome,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--no-first-run',
      '--no-default-browser-check',
      `--force-device-scale-factor=${scale}`,
      `--user-data-dir=${join(workDir, 'profile')}`,
      `--window-size=${width},${height}`,
      '--virtual-time-budget=5000',
      `--screenshot=${outPath}`,
      pathToFileURL(htmlPath).href,
    ],
    { stdio: 'pipe' },
  );
  const size = pngSize(outPath);
  if (size.width !== width * scale || size.height !== height * scale) {
    throw new Error(`${outPath} is ${size.width} x ${size.height}, not ${width * scale} x ${height * scale}.`);
  }
}
