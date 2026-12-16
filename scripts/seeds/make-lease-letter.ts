/**
 * Writes lease-letter.pdf, a fictional one-page lease renewal letter for the
 * "Edit PDF text in the same font" captures: headless Chrome prints
 * lease-letter.html to a Letter PDF with no header or footer, so the page
 * holds real text in Georgia, with the rent paragraph near the middle.
 *
 *   node scripts/seeds/make-lease-letter.ts
 *
 * Needs Google Chrome or Chromium; set CHROME_PATH if it is not found.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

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

const source = join(here, 'lease-letter.html');
const output = join(here, 'lease-letter.pdf');

execFileSync(
  findChrome(),
  [
    '--headless',
    '--disable-gpu',
    '--no-pdf-header-footer',
    `--print-to-pdf=${output}`,
    pathToFileURL(source).href,
  ],
  { stdio: 'ignore' },
);

console.log(`Wrote ${output} (${statSync(output).size} bytes).`);
