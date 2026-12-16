/**
 * Names that page translation must leave in English: the product's name, and
 * the names of the extension's controls, whose menus are in English only. A
 * page sets a control name in bold and marks it `translate="no"` (`Control`,
 * or `**name**` in a string shown through `Words`), and the product's name
 * `translate="no"` (`ProductName`). The suite's `control-name` rule reads the
 * same lists.
 */
import { site } from '../config/site.ts';

export const PRODUCT_NAME = site.name;

/**
 * Control names of the extension a page names in its text, and the menu
 * names of another product a page quotes for a step the reader takes there
 * (Excel's and Google Sheets' names for a CSV file). A name that is also an
 * ordinary word or verb (Redact, Save, Translate, Flatten,
 * Everything, Verified, File, Download, Comma, Fit under, Choose a PDF,
 * Straighten, Greyscale, Clean up, Export as, Images, Text) is
 * not listed, so a sentence that uses the word is not held; where it names
 * the control, bold it by hand.
 */
export const CONTROL_NAMES: readonly RegExp[] = [
  /Start a job/,
  /Fill from a spreadsheet/,
  /Save to folder…?/,
  /Fill and sign/,
  /Batch recipes/,
  /CSV UTF-8 \(Comma delimited\)/,
  /Comma Separated Values \(\.csv\)/,
  /Find personal data…?/,
  /Check before sharing…?/,
  /Save clean copy/,
  /Properties and metadata…?/,
  /Mark \d+ for redaction/,
  /Redact all matches/,
  /Recognize text/,
  /Document tools/,
  /Whiten paper/,
  /Find in document/,
  /Photos to PDF/,
  /Ask this document/,
  /Edit text/,
  /Original font: [A-Z][\w -]*[\w]/,
  /Restore original/,
  /Find and replace/,
  /Replace all/,
  /Use my installed fonts/,
  /Booklet or N-up…?/,
  /Compare with another PDF…?/,
  /Compress images/,
  /Save PDF/,
  /Greyscale photos/,
  /Fit a PDF for an upload on this page/,
  /Put it in the upload field/,
];

/**
 * Words the extension shows on screen that a page quotes and that are not control names: a
 * dialog's message, a row's label, a setting's name in the copied policy. A page keeps each one
 * from page translation (`Message`; the policy's through `src/lib/policy.ts`), so a translated
 * page still shows the words the reader finds on screen, as the extension's menus are in English
 * only. A space in a pattern matches any space, a no-break space or a line break included. The
 * suite's `extension-message` rule reads this list, copied text included, together with
 * `CONTROL_NAMES` in copied text.
 */
export const EXTENSION_MESSAGES: readonly RegExp[] = [
  /\d+ pages? has no text and will be recognized\./,
  /Recognized text on \d+ pages? · [\d,]+ words/,
  /Cleaned \d+ scanned pages?/,
  /About [\d.]+ [KM]B, under [\d.]+ [KM]B \(now [\d.]+ [KM]B\)/,
  /Already under [\d.]+ [KM]B/,
  /The page states no size/,
  /Whole file/,
  /Not set/,
  /Under a box/,
  /Untick anything you want to keep\./,
  /Left out of every saved copy: \d+ files? in the attachment list\./,
  /Read on this page — nothing is uploaded/,
  /No matches/,
  /Use Studio for all PDFs/,
  /Open side reader/,
  /Append image as page/,
  /Fill from my details/,
];

/** A pattern from the lists above with each space read as any run of spaces, for text as a page holds it. */
export const spaced = (pattern: RegExp): RegExp => new RegExp(pattern.source.replace(/ /g, '\\s+'), 'gu');

export interface Segment {
  kind: 'text' | 'name' | 'control';
  text: string;
}

const escape = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** One pattern for every kept name: a `**hand-marked**` control, a listed control, or the product's name. */
const KEPT = new RegExp(
  [
    String.raw`\*\*(.+?)\*\*`,
    `(${CONTROL_NAMES.map((pattern) => pattern.source).join('|')})`,
    `(${escape(PRODUCT_NAME)})`,
  ].join('|'),
  'gu',
);

/** Splits a sentence into plain text, the product's name and control names, for `Words` to mark. */
export function segments(text: string): Segment[] {
  const parts: Segment[] = [];
  let last = 0;
  for (const match of text.matchAll(KEPT)) {
    const start = match.index;
    if (start > last) parts.push({ kind: 'text', text: text.slice(last, start) });
    if (match[1] !== undefined) parts.push({ kind: 'control', text: match[1] });
    else if (match[2] !== undefined) parts.push({ kind: 'control', text: match[2] });
    else parts.push({ kind: 'name', text: match[0] });
    last = start + match[0].length;
  }
  if (last < text.length) parts.push({ kind: 'text', text: text.slice(last) });
  return parts;
}

/** The sentence as it reads on the page: hand marks dropped. */
export function plainText(text: string): string {
  return segments(text)
    .map((part) => part.text)
    .join('');
}
