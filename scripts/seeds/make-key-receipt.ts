/**
 * Writes key-receipt.pdf, a one-page fillable form (four text fields and a check
 * box), and tenants.csv, a three-row list whose column names are the form's field
 * names, for the "Fill PDF forms from a spreadsheet" captures. Five fields, because
 * the extension's matching list shows five rows without scrolling. Everything in
 * both files is fictional.
 *
 *   node scripts/seeds/make-key-receipt.ts
 */
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PdfWriter, fileId, pdfText, ref, stream } from './pdf-writer.ts';

const here = dirname(fileURLToPath(import.meta.url));

const TEXT_FIELDS = ['Tenant name', 'Apartment', 'Keys issued', 'Date'];
const CHECK_BOX = 'Parking fob';

const ROWS = [
  ['Priya Nair', '2A', '2', '1 December 2026', 'Yes'],
  ['Tomas Brandt', '3C', '3', '1 December 2026', ''],
  ['Mei Okafor', '4B', '2', '1 December 2026', 'Yes'],
];

const pdf = new PdfWriter();
const catalog = pdf.reserve();
const pages = pdf.reserve();
const page = pdf.reserve();
const helvetica = pdf.add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
const helveticaBold = pdf.add(
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
);
const zapf = pdf.add('<< /Type /Font /Subtype /Type1 /BaseFont /ZapfDingbats >>');

const ink = '0 g';
const soft = '0.38 0.4 0.43 rg';
const content: string[] = [];
const text = (value: string, x: number, y: number, size: number, bold = false, colour = ink) =>
  content.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${colour} ${x} ${y} Td ${pdfText(value)} Tj ET`);
const box = (x: number, y: number, width: number, height: number) =>
  content.push(`0.45 G 0.75 w ${x} ${y} ${width} ${height} re S`);
const rule = (x0: number, x1: number, y: number) => content.push(`0 G 0.75 w ${x0} ${y} m ${x1} ${y} l S`);

text('HARBOR LANE PROPERTY CO.', 72, 730, 9, true, soft);
text('Key receipt', 72, 698, 22, true);
text('One receipt for each resident who collects keys at the office.', 72, 676, 10, false, soft);

const widgets: number[] = [];
TEXT_FIELDS.forEach((name, index) => {
  const y = 622 - index * 38;
  text(name, 72, y + 7, 11);
  box(200, y, 340, 24);
  widgets.push(
    pdf.add(
      `<< /Type /Annot /Subtype /Widget /FT /Tx /T ${pdfText(name)} ` +
        `/Rect [200 ${y} 540 ${y + 24}] /F 4 /P ${ref(page)} /DA (/Helv 11 Tf 0 g) >>`,
    ),
  );
});

const checkY = 622 - TEXT_FIELDS.length * 38 + 5;
text('Parking fob issued', 72, checkY + 3, 11);
box(200, checkY, 14, 14);
const tick = pdf.add(
  stream('/Type /XObject /Subtype /Form /BBox [0 0 14 14]', 'q 0 G 1.6 w 1 J 1 j 3 7.5 m 6 4 l 11.5 11 l S Q'),
);
const empty = pdf.add(stream('/Type /XObject /Subtype /Form /BBox [0 0 14 14]', ''));
widgets.push(
  pdf.add(
    `<< /Type /Annot /Subtype /Widget /FT /Btn /T ${pdfText(CHECK_BOX)} ` +
      `/Rect [200 ${checkY} 214 ${checkY + 14}] /F 4 /P ${ref(page)} /V /Off /AS /Off ` +
      `/MK << /CA (4) >> /DA (/ZaDb 0 Tf 0 g) /AP << /N << /Yes ${ref(tick)} /Off ${ref(empty)} >> >> >>`,
  ),
);

rule(72, 300, 360);
text('Signature of resident', 72, 347, 8, false, soft);
rule(380, 540, 360);
text('Received at the office by', 380, 347, 8, false, soft);
text(
  'Harbor Lane Property Co. keeps this receipt for the length of the lease.',
  72,
  300,
  8,
  false,
  soft,
);

const contents = pdf.add(stream('', content.join('\n')));
pdf.set(
  page,
  `<< /Type /Page /Parent ${ref(pages)} /MediaBox [0 0 612 792] ` +
    `/Resources << /Font << /F1 ${ref(helvetica)} /F2 ${ref(helveticaBold)} >> >> ` +
    `/Contents ${ref(contents)} /Annots [${widgets.map(ref).join(' ')}] >>`,
);
pdf.set(pages, `<< /Type /Pages /Kids [${ref(page)}] /Count 1 >>`);
pdf.set(
  catalog,
  `<< /Type /Catalog /Pages ${ref(pages)} /AcroForm << /Fields [${widgets.map(ref).join(' ')}] ` +
    `/DR << /Font << /Helv ${ref(helvetica)} /ZaDb ${ref(zapf)} >> >> /DA (/Helv 0 Tf 0 g) >> >>`,
);
const info = pdf.add(
  `<< /Title ${pdfText('Key receipt')} /Creator ${pdfText('Local PDF Studio website seed')} ` +
    `/CreationDate (D:20261209120000Z) >>`,
);

writeFileSync(join(here, 'key-receipt.pdf'), pdf.toBytes(catalog, info, fileId('key-receipt')));

const csvCell = (cell: string) => (/[",\n]/.test(cell) ? `"${cell.replaceAll('"', '""')}"` : cell);
const csv = [[...TEXT_FIELDS, CHECK_BOX], ...ROWS].map((row) => row.map(csvCell).join(',')).join('\r\n');
writeFileSync(join(here, 'tenants.csv'), `${csv}\r\n`, 'utf8');

console.log('key-receipt.pdf and tenants.csv written');
