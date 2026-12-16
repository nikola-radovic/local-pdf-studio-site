/**
 * Writes reference-letter.pdf, a fictional one-page tenant reference for the
 * "Redact a PDF" captures: headless Chrome prints reference-letter.html to a
 * Letter PDF with no header or footer, so the page holds real text in its own
 * fonts, with three personal items (an email address near the top, a phone
 * number in the middle, an email address at the foot).
 *
 *   node scripts/seeds/make-reference-letter.ts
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

const source = join(here, 'reference-letter.html');
const output = join(here, 'reference-letter.pdf');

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
