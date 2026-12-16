/**
 * Writes notice-scan.pdf, a fictional notice that looks like a crooked, grey office
 * scan, for the "Clean up a scanned PDF" captures:
 * 1. headless Chrome photographs notice-scan.html at 1700 x 2200 as a JPEG (a Letter
 *    page at 200 dots per inch; the page turns the paper 2 degrees and greys it);
 * 2. the JPEG is drawn over the whole of a one-page Letter PDF, with no text.
 *
 *   node scripts/seeds/make-notice-scan.ts                    (notice-scan.html)
 *   node scripts/seeds/make-notice-scan.ts notice-scan-full   (the full-page notice)
 *
 * The name, if given, is the source's base name: <name>.html becomes <name>.pdf,
 * titled with the page's own <title>.
 *
 * Needs Google Chrome or Chromium; set CHROME_PATH if it is not found.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { PdfWriter, fileId, pdfText, ref, stream } from './pdf-writer.ts';

const here = dirname(fileURLToPath(import.meta.url));
const NAME = process.argv[2] ?? 'notice-scan';
if (!/^[a-z0-9-]+$/.test(NAME)) throw new Error(`Not a seed name: ${NAME}`);
const SOURCE = join(here, `${NAME}.html`);
const TITLE = /<title>([^<]*)<\/title>/.exec(readFileSync(SOURCE, 'utf8'))?.[1] ?? NAME;
const WIDTH = 1700;
const HEIGHT = 2200;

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

/** Width, height and colour components from a baseline or progressive JPEG's frame header. */
function jpegFrame(bytes: Uint8Array): { width: number; height: number; components: number } {
  let at = 2;
  while (at < bytes.length) {
    if (bytes[at] !== 0xff) throw new Error('Not a JPEG marker.');
    const marker = bytes[at + 1];
    const length = (bytes[at + 2] << 8) | bytes[at + 3];
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      return {
        height: (bytes[at + 5] << 8) | bytes[at + 6],
        width: (bytes[at + 7] << 8) | bytes[at + 8],
        components: bytes[at + 9],
      };
    }
    at += 2 + length;
  }
  throw new Error('No JPEG frame header found.');
}

const workDir = mkdtempSync(join(tmpdir(), 'lps-notice-scan-'));
try {
  const shot = join(workDir, `${NAME}.jpeg`);
  execFileSync(
    findChrome(),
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
      `--screenshot=${shot}`,
      pathToFileURL(SOURCE).href,
    ],
    { stdio: 'pipe' },
  );
  const jpeg = new Uint8Array(readFileSync(shot));
  const frame = jpegFrame(jpeg);
  if (frame.width !== WIDTH || frame.height !== HEIGHT) {
    throw new Error(`The scan is ${frame.width} x ${frame.height}, not ${WIDTH} x ${HEIGHT}.`);
  }

  const pdf = new PdfWriter();
  const catalog = pdf.reserve();
  const pages = pdf.reserve();
  const page = pdf.reserve();
  const colourSpace = frame.components === 1 ? '/DeviceGray' : '/DeviceRGB';
  const image = pdf.add(
    stream(
      `/Type /XObject /Subtype /Image /Width ${frame.width} /Height ${frame.height} ` +
        `/ColorSpace ${colourSpace} /BitsPerComponent 8 /Filter /DCTDecode`,
      jpeg,
    ),
  );
  const contents = pdf.add(stream('', 'q 612 0 0 792 0 0 cm /Scan Do Q'));
  pdf.set(
    page,
    `<< /Type /Page /Parent ${ref(pages)} /MediaBox [0 0 612 792] ` +
      `/Resources << /XObject << /Scan ${ref(image)} >> >> /Contents ${ref(contents)} >>`,
  );
  pdf.set(pages, `<< /Type /Pages /Kids [${ref(page)}] /Count 1 >>`);
  pdf.set(catalog, `<< /Type /Catalog /Pages ${ref(pages)} >>`);
  const info = pdf.add(
    `<< /Title ${pdfText(TITLE)} /Creator ${pdfText('Local PDF Studio website seed')} ` +
      `/CreationDate (D:20261209120000Z) >>`,
  );
  const bytes = pdf.toBytes(catalog, info, fileId(NAME));
  writeFileSync(join(here, `${NAME}.pdf`), bytes);
  console.log(`${NAME}.pdf written: ${bytes.length} bytes, ${frame.width} x ${frame.height} JPEG`);
} finally {
  rmSync(workDir, { recursive: true, force: true });
}
