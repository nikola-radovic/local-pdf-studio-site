/**
 * Writes garden-proposal.pdf, a one-page proposal that carries what a reader of
 * the page does not see, for the "Remove personal information from a PDF"
 * captures: the author's name and other document properties, a sticky note, a
 * filled form field, an attached file, a line of text under a black box drawn by
 * the page itself, and an email address and phone number on the page. Everything
 * in it is fictional; the email address ends in `.example` and the phone number
 * is in the 555-01xx range.
 *
 *   node scripts/seeds/make-garden-proposal.ts        (garden-proposal.pdf)
 *   node scripts/seeds/make-garden-proposal.ts full   (garden-proposal-full.pdf)
 *   node scripts/seeds/make-garden-proposal.ts film   (courtyard-proposal.pdf)
 *
 * `full` writes the same proposal as a full page of text, with sections on the
 * planting, the schedule and the first year's care, carrying the same hidden
 * things. Without it the script writes garden-proposal.pdf as it always has.
 *
 * `film` writes the full page for the tool video, with nothing drawn over its
 * text: no line under a black box and no form field. Its sticky note sits beside
 * the total price and reads as a note the client must not see, and its Creator
 * names a template instead of this script, as the film shows the properties.
 */
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PdfWriter, fileId, pdfText, ref, stream } from './pdf-writer.ts';

const here = dirname(fileURLToPath(import.meta.url));
const FILM = process.argv[2] === 'film';
const FULL = process.argv[2] === 'full' || FILM;
if (process.argv[2] !== undefined && !FULL) throw new Error(`Unknown variant: ${process.argv[2]}`);
const NAME = FILM ? 'courtyard-proposal' : FULL ? 'garden-proposal-full' : 'garden-proposal';

const pdf = new PdfWriter();
const catalog = pdf.reserve();
const pages = pdf.reserve();
const page = pdf.reserve();
const helvetica = pdf.add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
const helveticaBold = pdf.add(
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
);

const ink = '0.1 0.12 0.15 rg';
const soft = '0.38 0.4 0.43 rg';
const green = '0.16 0.36 0.27 rg';
const content: string[] = [];
const text = (value: string, x: number, y: number, size: number, bold = false, colour = ink) =>
  content.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${colour} ${x} ${y} Td ${pdfText(value)} Tj ET`);
const lines = (values: string[], x: number, y: number, size = 11, leading = 16) =>
  values.forEach((value, index) => text(value, x, y - index * leading, size));

text('Lindqvist Design Studio', 72, 720, 20, true, green);
text('Garden design and planting', 72, 702, 10, false, soft);
content.push('0.16 0.36 0.27 RG 0.75 w 72 690 m 540 690 l S');

// The page's own text. Each variant sets where the hidden line and the form field sit
// (the film's variant has neither) and where the note sits.
let hiddenY: number | undefined;
let approvedY: number | undefined;
let noteY: number;
let noteX = 380;

if (!FULL) {
  text('Proposal for Harbor Lane Property Co.', 72, 656, 14, true);
  text('Courtyard planting for Building B, 4 December 2026', 72, 638, 10, false, soft);

  lines(
    [
      'We propose to replant the courtyard of Building B with low, evergreen beds along',
      'both paths, four multi-stem trees by the benches, and a gravel strip that keeps',
      'water away from the walls. The work takes eight working days in March.',
    ],
    72,
    604,
  );

  text('Price', 72, 540, 12, true);
  lines(
    [
      'Plants, gravel and edging: $5,150',
      'Planting and two visits in the first summer: $6,750',
      'Total, fixed: $11,900',
    ],
    72,
    520,
  );

  // A line of internal cost, then a black box the page paints over it: the kind of
  // "redaction" that hides the words on screen and leaves them in the file.
  hiddenY = 456;
  text('Our cost on this job is $8,750, a margin of 26 percent.', 72, hiddenY, 11);
  content.push(`0 g 70 ${hiddenY - 4} 300 15 re f`);

  text('Questions', 72, 412, 12, true);
  lines(
    ['Dana Whitfield, Lindqvist Design Studio', 'dana.whitfield@lindqvist-design.example', '(212) 555-0142'],
    72,
    392,
  );

  approvedY = 312;
  text('Approved by', 72, 318, 11);
  content.push('0.45 G 0.75 w 160 312 180 22 re S');
  noteY = hiddenY;
} else if (!FILM) {
  text('Proposal for Harbor Lane Property Co.', 72, 656, 14, true);
  text('Courtyard planting for Building B, 4 December 2026', 72, 638, 10, false, soft);

  lines(
    [
      'We propose to replant the courtyard of Building B with low, evergreen beds along',
      'both paths, four multi-stem trees by the benches, and a gravel strip that keeps',
      'water away from the walls. The work takes eight working days in March.',
    ],
    72,
    604,
  );

  text('What we will plant', 72, 548, 12, true);
  lines(
    [
      'Low beds of lavender, hebe and dwarf box along both paths, with bulbs between',
      'them for colour in spring. Four multi-stem birches stand by the benches, and the',
      'gravel strip along the walls is edged in steel so that it keeps its line.',
    ],
    72,
    528,
  );

  text('Schedule', 72, 472, 12, true);
  lines(
    [
      'Week 1: clear the old beds, lay the drainage and set the steel edging.',
      'Week 2: plant the trees, the beds and the bulbs, then spread the gravel.',
      'The courtyard stays open; one path at a time is closed while we work on it.',
    ],
    72,
    452,
  );

  text('Price', 72, 396, 12, true);
  lines(
    [
      'Plants, gravel and edging: $5,150',
      'Planting and two visits in the first summer: $6,750',
      'Total, fixed: $11,900',
    ],
    72,
    376,
  );

  // The same internal cost line under a black box the page paints over it.
  hiddenY = 312;
  text('Our cost on this job is $8,750, a margin of 26 percent.', 72, hiddenY, 11);
  content.push(`0 g 70 ${hiddenY - 4} 300 15 re f`);

  text('Care in the first year', 72, 268, 12, true);
  lines(
    [
      'We water and weed every two weeks from April to September, and we replace any',
      'plant that fails in the first year at no cost.',
    ],
    72,
    248,
  );

  text('Questions', 72, 200, 12, true);
  lines(
    ['Dana Whitfield, Lindqvist Design Studio', 'dana.whitfield@lindqvist-design.example', '(212) 555-0142'],
    72,
    180,
  );

  approvedY = 100;
  text('Approved by', 72, approvedY + 6, 11);
  content.push(`0.45 G 0.75 w 160 ${approvedY} 180 22 re S`);
  noteY = hiddenY;
} else {
  text('Proposal for Harbor Lane Property Co.', 72, 656, 14, true);
  text('Courtyard planting for Building B, 4 December 2026', 72, 638, 10, false, soft);

  lines(
    [
      'We propose to replant the courtyard of Building B with low, evergreen beds along',
      'both paths, four multi-stem trees by the benches, and a gravel strip that keeps',
      'water away from the walls. The work takes eight working days in March.',
    ],
    72,
    604,
  );

  text('What we will plant', 72, 548, 12, true);
  lines(
    [
      'Low beds of lavender, hebe and dwarf box along both paths, with bulbs between',
      'them for colour in spring. Four multi-stem birches stand by the benches, and the',
      'gravel strip along the walls is edged in steel so that it keeps its line.',
    ],
    72,
    528,
  );

  text('Schedule', 72, 472, 12, true);
  lines(
    [
      'Week 1: clear the old beds, lay the drainage and set the steel edging.',
      'Week 2: plant the trees, the beds and the bulbs, then spread the gravel.',
      'The courtyard stays open; one path at a time is closed while we work on it.',
    ],
    72,
    452,
  );

  text('Price', 72, 396, 12, true);
  lines(
    [
      'Plants, gravel and edging: $5,150',
      'Planting and two visits in the first summer: $6,750',
      'Total, fixed: $11,900',
    ],
    72,
    376,
  );
  // The note stands right of the price lines, beside the total, clear of their text
  // (the longest of them ends near x 315).
  noteY = 344;
  noteX = 330;

  text('Care in the first year', 72, 320, 12, true);
  lines(
    [
      'We water and weed every two weeks from April to September, and we replace any',
      'plant that fails in the first year at no cost.',
    ],
    72,
    300,
  );

  text('Questions', 72, 260, 12, true);
  lines(
    ['Dana Whitfield, Lindqvist Design Studio', 'dana.whitfield@lindqvist-design.example', '(212) 555-0142'],
    72,
    240,
  );
}

// The filled form field, in every variant but the film's.
const approver = 'Jordan Ellis';
let field: number | undefined;
if (approvedY !== undefined) {
  const fieldLook = pdf.add(
    stream(
      `/Type /XObject /Subtype /Form /BBox [0 0 180 22] /Resources << /Font << /Helv ${ref(helvetica)} >> >>`,
      `/Tx BMC q BT /Helv 11 Tf 0 g 4 7 Td ${pdfText(approver)} Tj ET Q EMC`,
    ),
  );
  field = pdf.add(
    `<< /Type /Annot /Subtype /Widget /FT /Tx /T (approved_by) /TU ${pdfText('Approved by')} ` +
      `/V ${pdfText(approver)} /Rect [160 ${approvedY} 340 ${approvedY + 22}] /F 4 /P ${ref(page)} /DA (/Helv 11 Tf 0 g) ` +
      `/AP << /N ${ref(fieldLook)} >> >>`,
  );
}

// A sticky note with its own icon drawn in, as PDF editors write one, so it shows on the page.
const noteIcon = pdf.add(
  stream(
    '/Type /XObject /Subtype /Form /BBox [0 0 20 20]',
    'q 1 0.82 0.2 rg 0.55 0.42 0.05 RG 1 w 0.5 0.5 19 19 re B ' +
      '4 14.5 m 16 14.5 l 4 10.5 m 16 10.5 l 4 6.5 m 12 6.5 l S Q',
  ),
);
const note = pdf.add(
  `<< /Type /Annot /Subtype /Text /Rect [${noteX} ${noteY - 4} ${noteX + 20} ${noteY + 16}] /F 28 /P ${ref(page)} /Name /Comment ` +
    `/C [1 0.82 0.2] /T ${pdfText('Dana Whitfield')} ` +
    `/Contents ${pdfText(FILM ? 'We can go down to $10,900 if they push back.' : 'Take the cost line out before this goes to the client.')} ` +
    `/M (D:20261204093000Z) /Open false /AP << /N ${ref(noteIcon)} >> >>`,
);

const notes = 'Internal cost notes\nPlants and gravel: 3,900\nLabour: 4,850\nMargin: 26 percent\n';
const attachment = pdf.add(
  stream(`/Type /EmbeddedFile /Subtype /text#2Fplain /Params << /Size ${notes.length} >>`, notes),
);
const fileSpec = pdf.add(
  `<< /Type /Filespec /F (cost-notes.txt) /UF (cost-notes.txt) /EF << /F ${ref(attachment)} >> ` +
    `/Desc ${pdfText('Internal cost notes')} >>`,
);

const contents = pdf.add(stream('', content.join('\n')));
pdf.set(
  page,
  `<< /Type /Page /Parent ${ref(pages)} /MediaBox [0 0 612 792] ` +
    `/Resources << /Font << /F1 ${ref(helvetica)} /F2 ${ref(helveticaBold)} >> >> ` +
    `/Contents ${ref(contents)} /Annots [${[note, field].flatMap((n) => (n === undefined ? [] : [ref(n)])).join(' ')}] >>`,
);
pdf.set(pages, `<< /Type /Pages /Kids [${ref(page)}] /Count 1 >>`);
pdf.set(
  catalog,
  `<< /Type /Catalog /Pages ${ref(pages)} ` +
    (field === undefined
      ? ''
      : `/AcroForm << /Fields [${ref(field)}] /DR << /Font << /Helv ${ref(helvetica)} >> >> /DA (/Helv 0 Tf 0 g) >> `) +
    `/Names << /EmbeddedFiles << /Names [(cost-notes.txt) ${ref(fileSpec)}] >> >> >>`,
);
const info = pdf.add(
  `<< /Title ${pdfText('Courtyard planting proposal')} /Author ${pdfText('Dana Whitfield')} ` +
    `/Subject ${pdfText('Courtyard planting, Building B')} ` +
    `/Keywords ${pdfText('courtyard, planting, Building B')} ` +
    `/Creator ${pdfText(FILM ? 'Lindqvist proposal template' : 'Local PDF Studio website seed')} ` +
    `/CreationDate (D:20261204090000Z) >>`,
);

writeFileSync(join(here, `${NAME}.pdf`), pdf.toBytes(catalog, info, fileId(NAME)));
console.log(`${NAME}.pdf written`);
