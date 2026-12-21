/**
 * The writing review's copy edits (.claude/bugs/writing-review-copy-edits.md):
 * each sentence the review found needing a second read, telling again what an
 * earlier block said, or using a term before the page explains it, now reads
 * once, and keeps every fact it carried. Each check names the review's entry
 * (P1, E3, ...) and, where the extension's README is silent, the source file
 * of the extension (version 1.6.1) the new wording is traced to. Global setup
 * has built dist/; these checks read the built HTML.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseHtml } from './lib/html.ts';
import { DIST } from './lib/paths.ts';

function built(address: string): Document {
  const file = join(DIST, address, 'index.html');
  expect(existsSync(file), `${file} is built`).toBe(true);
  return parseHtml(existsSync(file) ? readFileSync(file, 'utf8') : '<!DOCTYPE html><html><body></body></html>');
}

/** An element's words, its no-break spaces read as spaces. */
const text = (element: Element | null | undefined): string => (element?.textContent ?? '').replace(/\s+/g, ' ').trim();

/** A list item's own words, without the list it holds. */
function ownText(element: Element | null | undefined): string {
  if (!element) return '';
  const copy = element.cloneNode(true) as Element;
  for (const inner of Array.from(copy.querySelectorAll('ul, ol'))) inner.remove();
  return text(copy);
}

function block(doc: Document, name: string): Element {
  const found = doc.querySelector(`main [data-block="${name}"]`);
  expect(found, `the "${name}" block`).not.toBeNull();
  return found ?? doc.createElement('section');
}

function question(doc: Document, heading: string): string {
  const entry = Array.from(doc.querySelectorAll('[data-part="question"]')).find(
    (element) => text(element.querySelector('h3')) === heading,
  );
  expect(entry, `the question "${heading}"`).toBeDefined();
  return text(entry?.querySelector('[data-part="answer"]'));
}

function step(doc: Document, number: number): { heading: string; body: string } {
  const items = Array.from(block(doc, 'steps').querySelectorAll('[data-part="step"]'));
  expect(items.length, `step ${number} exists`).toBeGreaterThanOrEqual(number);
  const item = items[number - 1];
  return { heading: text(item?.querySelector('h3')), body: text(item?.querySelector('[data-part="step-body"]')) };
}

const inShort = (doc: Document): string[] =>
  Array.from(block(doc, 'in-short').querySelectorAll('ol > li')).map((item) => text(item));

/**
 * The limits list's own items, in order, each card's text under its title (`.card-text`; the
 * owner made each limit a card on 15 December 2026); an item's nested list stays inside it.
 */
const limits = (doc: Document): Element[] =>
  Array.from(block(doc, 'limits').querySelectorAll('ul.limits > li')).map((li) => li.querySelector('.card-text') ?? li);

const paragraphs = (doc: Document, name: string): string[] =>
  Array.from(block(doc, name).querySelectorAll('p')).map((paragraph) => text(paragraph));

const lead = (doc: Document): string => text(block(doc, 'top').querySelector('.lead'));

describe('Home', () => {
  const doc = built('');

  it('H1/C2: the caption sets no colon after a control name that holds one', () => {
    const caption = text(block(doc, 'top').querySelector('figcaption'));
    expect(caption, 'not "Verified: nothing": the name before it carries its own colon').not.toMatch(/Verified: nothing/);
    expect(caption, 'the same fact, joined so it reads once').toContain(
      'The bar above it reads Original font: Georgia and Verified, which means nothing on the page changed outside the edited text.',
    );
  });
});

describe('Redact a PDF', () => {
  const doc = built('redact-pdf-without-adobe');

  it('C6: a step that has the reader save names the button, Save PDF', () => {
    expect(inShort(doc)[2], 'In short 3').toBe('Click Save PDF: what the boxes covered is removed from the file.');
    expect(step(doc, 3).heading, 'step 3’s heading').toContain('Click Save PDF.');
    const bold = Array.from(block(doc, 'steps').querySelectorAll('h3 strong[translate="no"]')).map((name) => text(name));
    expect(bold, 'the button is bold and kept from translation').toContain('Save PDF');
  });

  it('C3/R6: step 4 names who reads the file back, and its body does not say it again (README 36)', () => {
    const { heading, body } = step(doc, 4);
    expect(heading, 'not the passive "is read back and checked"').not.toMatch(/is read back and checked/);
    expect(heading).toContain('Local PDF Studio reads the saved file back and checks it.');
    expect(body, 'the body does not repeat the heading').not.toMatch(/reads it back/);
    expect(body, 'README 36: no letter body left under a box').toMatch(/no letter’s body, picture detail, shape or note is left under a box/);
    expect(body, 'README 36: a failing page is saved again as a picture, then nothing').toMatch(
      /saved again as a picture, and if the check still fails, nothing is saved/,
    );
  });

  it('R5: Limits 2 names the step, not "cut" or "clean in time" (README 34, 35)', () => {
    const item = text(limits(doc).find((li) => /saved as a picture instead/.test(text(li))));
    expect(item, 'not the metaphor "cut exactly"').not.toMatch(/cut exactly/);
    expect(item, 'not "clean in time"').not.toMatch(/clean in time/);
    expect(item, 'README 35: what lies under a box cannot be removed exactly').toContain(
      'When what lies under a box cannot be removed exactly, that page is saved as a picture instead, and the message after Save names it.',
    );
    expect(item, 'README 34: the sweep keeps only what the pages draw').toContain(
      'Before writing, Save also clears out of the file whatever its pages do not draw.',
    );
    expect(item, 'README 34: a file too large or unusual to sweep in time').toContain(
      'A file too large or unusual for that to finish in time is saved with every page as a picture, and the message says so.',
    );
  });

  it('R3: the Adobe paragraph answers the heading’s question (Adobe’s page, read 9 December 2026)', () => {
    const [cover = '', remove = ''] = paragraphs(doc, 'why-not');
    expect(cover, 'the first paragraph: a drawn box only covers').toMatch(/only covers the words on screen/);
    expect(cover, 'and names no other product').not.toMatch(/Adobe|Acrobat/);
    expect(remove, 'the second ties redaction to the heading').toMatch(
      /^Removing them is redaction, which is what Save does under each Redact box\. /,
    );
    expect(remove, 'and gives Adobe’s line as a list of the same tool').toContain(
      'Adobe’s plan comparison lists it, as “Redact sensitive information from PDFs”, among the tools Acrobat Pro adds to Acrobat Standard',
    );
  });

  it('R2: Questions 1 points back to the section above instead of telling it again', () => {
    const answer = question(doc, 'Is a black box over the text enough?');
    expect(answer, 'not the section above again').not.toMatch(/the words stay in the file under it/);
    expect(answer).toBe(
      'Not when the box is only drawn on top: the section above says why. A Redact box is different, because Save removes what lies under it (step 3).',
    );
  });

  it('R1: Questions 6 points to What you get for the name search', () => {
    const answer = question(doc, 'Is the rest of the page still searchable?');
    expect(answer, 'the Jordan Ellis figures are What you get’s').not.toMatch(/Jordan Ellis/);
    expect(answer).toContain('The text outside the boxes stays, so the page can still be searched (see What you get).');
    expect(answer, 'README 33: a covered note goes').toMatch(/A note a box covers is removed/);
    expect(answer, 'README 33: the thumbnail and private data go too').toMatch(/thumbnail/);
  });
});

describe('Fill forms from a spreadsheet', () => {
  const doc = built('fill-pdf-forms-from-excel');

  it('F8: the lead puts "not an Excel workbook" where it reads once', () => {
    expect(lead(doc)).toBe(
      'Save the list as CSV (comma-separated values), not an Excel workbook, and each row fills its own PDF. Nothing is uploaded.',
    );
  });

  it('F9, F3: In short 2 is a path of clicks, and In short 3 says which column is chosen, exactly (README 69)', () => {
    const [, open = '', match = ''] = inShort(doc);
    expect(open).toBe(
      'Open the form and the CSV in Local PDF Studio, a free Chrome extension, with Start a job, then Fill from a spreadsheet.',
    );
    expect(match, 'a name differing in case or spacing is not matched').toBe(
      'Give each field its column; a column named exactly like it is chosen already.',
    );
    const [first = ''] = paragraphs(doc, 'what-you-get');
    expect(first, 'What you get keeps "exactly" too').toContain('each named exactly as a column of the list');
  });

  it('F1: step 4 introduces the note beside a row’s file before Limits and Why not just use it (rowFill.ts 103)', () => {
    const { body } = step(doc, 4);
    expect(body, 'MANIFEST.md: after the run the dialog lists the files').toContain(
      'The dialog then lists the saved files, with a note beside any whose row left a field as the form has it.',
    );
    expect(text(doc.querySelector('main')), 'no "result" the page never shows').not.toMatch(/row’s result/);
    const items = limits(doc).map((li) => text(li));
    expect(items.join(' '), 'README 69: a cell that matches no choice is named').toContain(
      'leaves that field as the form has it, and the row’s note names the field.',
    );
    expect(items.join(' '), 'README 69: a letter shown as "?" is said').toContain('the row’s note says so.');
  });

  it('F2: Why not just says what happens to a cell that does not fit, in order (README 69)', () => {
    const why = text(block(doc, 'why-not'));
    expect(why, 'not "a field its cell does not fit"').not.toMatch(/field its cell does not fit/);
    expect(why).toContain(
      'When a cell does not fit its field, the field keeps what the form has, and the row’s note names the first three such fields and counts the rest.',
    );
  });

  it('F4: step 5 gives the file name in its order (README 69)', () => {
    const { body } = step(doc, 5);
    expect(body).toContain(
      'Each file takes the form’s name and its row number (the column names are row 1), or the row’s value in a column you pick.',
    );
  });

  it('F5: What you get and Questions 5 point back instead of telling the rule again', () => {
    const [matched = '', , ticks = ''] = paragraphs(doc, 'what-you-get');
    expect(matched, 'the matching rule is step 3’s').not.toMatch(/column names are the field names/);
    expect(matched).toContain('so every field had its column chosen already (step 3).');
    expect(ticks, 'row 3’s blank cell is the caption’s').not.toMatch(/Row 3 left that cell blank/);
    expect(ticks, 'the film shows no filled receipt: no "as the pictures show" (20 December 2026)').toBe(
      'Rows 2 and 4 read Yes under Parking fob, so their boxes are ticked; row 3’s stays unticked.',
    );
    const fillable = question(doc, 'Do the filled PDFs stay fillable?');
    expect(fillable, 'What you get gives the fields').toContain('Yes, as What you get shows: every field stays a field, so a value can still be changed.');
    expect(fillable, 'README 69: Batch recipes’ Flatten fuses them').toMatch(/Batch recipes with Flatten/);
  });

  it('F6: a form with no fields is described, not called a "printed form"', () => {
    expect(text(doc.querySelector('main')), 'to most readers "printed" means paper').not.toMatch(/printed form/);
    expect(limits(doc).map((li) => text(li))).toContain(
      'The form must have fields to type in. A form with none, only printed lines and boxes, is not taken: fill it one copy at a time with Fill and sign on the home screen.',
    );
    expect(question(doc, 'My form has no fields to type in.')).toMatch(
      /^Then Fill from a spreadsheet does not take it \(see Limits\)\. /,
    );
  });
});

describe('Edit PDF text in the same font', () => {
  const doc = built('edit-pdf-text-same-font');

  it('C3/E8: step 4 names who checks the page', () => {
    expect(step(doc, 4).heading).toContain('Local PDF Studio checks the page before it keeps the edit.');
  });

  it('E4: What you get 1 sets no colon after a name that holds one', () => {
    const [first = ''] = paragraphs(doc, 'what-you-get');
    expect(first, 'not "named its font: 16 Original font:"').not.toMatch(/named its font: \d/);
    expect(first).toContain(
      'Before the edit, 16 of the letter’s 17 outlined blocks of text read Original font: Georgia, and the heading read Original font: Georgia Bold.',
    );
  });

  it('E3, E7: Limits 1 says what a standard font is, without "often" (README 53, fontModel.ts 278 and 325)', () => {
    const first = text(limits(doc)[0]);
    expect(first, '"may": a PDF can also hold a whole font').toMatch(/^A PDF may carry only the letters its text uses\. /);
    expect(first, 'a font the file names but does not hold draws the new words too').toContain(
      'When its font is a standard one that the file names but does not hold, new words use it too.',
    );
    expect(first, 'the look-alike and the named letters stay').toContain(
      'When you type a letter the file lacks, a look-alike font that comes with the extension is used, and the missing letters are named.',
    );
    expect(question(doc, 'Why does the font change when I edit a PDF elsewhere?')).toMatch(
      /^A PDF may store only the letters that appear in it, not the whole font\. /,
    );
  });

  it('E6: Limits 2 says what Chrome asks (localFonts.ts 45, the local-fonts permission)', () => {
    expect(text(limits(doc)[1])).toContain('it is off at first, and Chrome asks your permission once');
  });

  it('E7: Limits 3 names its cases without "a few other kinds", and keeps that the list is not all (README 53)', () => {
    expect(text(limits(doc)[2])).toBe(
      'Some text cannot be edited yet, and its paragraph says so beforehand. That includes text at a slant other than a quarter turn, mirrored text, vertical writing, right-to-left scripts and some decorative text: outlined, clipped or invisible letters, or letters filled with a pattern.',
    );
  });

  it('E5: Limits 4 says that Recognize text, with its eight languages, is a second tool (README 66, 1.7.0)', () => {
    expect(text(limits(doc)[3])).toMatch(
      /^On a scanned page, Edit text reads the language set in Recognize text, which makes a scan searchable in eight languages, with Serbian in Latin or Cyrillic letters\. /,
    );
  });

  it('E2: Questions 2 points to Limits for the installed copy', () => {
    const answer = question(doc, 'What if a letter is missing from the font?');
    expect(answer, 'Limits 2 again, nearly clause for clause').not.toMatch(/is used instead when it can be/);
    expect(answer).toContain('Your own installed copy of the document’s font can take the look-alike’s place (see Limits).');
  });

  it('E1: Questions 4 says which match it left, and gives the shortcut with its "or" (README 53)', () => {
    const answer = question(doc, 'Can I change a word everywhere at once?');
    expect(answer, '"the first one" had no referent').not.toMatch(/the first one/);
    expect(answer).toContain('(the button in Edit text’s bar, or Ctrl+H, which is Cmd+Shift+H on a Mac)');
    expect(answer).toContain('Replace all changes every match, checking each one as Done does.');
    expect(answer, 'README 53: "says how many hits it could not write and why it left the first of them"').toContain(
      'It then says how many matches it could not change and why it skipped the first of those, and the whole run is undone in one step.',
    );
  });
});

describe('Compress for a Canada visa upload', () => {
  const doc = built('compress-pdf-for-canada-visa');

  it('K1: "Set Fit under to 2 MB", not "Under Fit under"', () => {
    expect(inShort(doc)[2]).toBe('Set Fit under to 2 MB, the lowest limit in IRCC’s help pages.');
    expect(step(doc, 3).heading).toContain('Set Fit under to 2 MB.');
  });

  it('K4: step 5 says click once, and the button’s name does not double as its verb (README 98)', () => {
    const { body } = step(doc, 5);
    expect(body, 'not "Put it in the upload field puts it there"').not.toMatch(/puts it there/);
    expect(body).toContain('Click Choose a PDF and, once it fits, Put it in the upload field; this route was not tried on IRCC’s portal.');
  });

  it('K9, K2, K3: What you get points to step 4’s estimate and splits its figures (MANIFEST.md)', () => {
    const [run = '', counted = '', others = ''] = paragraphs(doc, 'what-you-get');
    expect(run).toBe(
      'The diploma is a one-page scan. With Fit under set to 2 MB, the Save menu gave the estimate quoted in step 4, and Save took the file from 4,972,735 bytes to 1,496,134 bytes.',
    );
    expect(counted).toBe(
      'The 2 MB choice counts 2,000,000 bytes, and the saved file is under that. So it is under every figure IRCC’s help gives, from 2 MB to 5 MB, however its online accounts count a megabyte.',
    );
    expect(others, 'not "about 237.9 KB under 300 KB", which reads as a difference').not.toMatch(/237\.9 KB under/);
    expect(others).toContain('With 300 KB chosen, the menu estimated about 237.9 KB, and with 10 MB chosen it read “Already under 10 MB”.');
  });

  it('K5, K7: Limits 3 and 7 read once (README 52, 98)', () => {
    const items = limits(doc).map((li) => text(li));
    expect(items).toContain(
      'When the size you picked is out of reach, the menu says so before you save, and why: it names the part of the file that keeps it over.',
    );
    expect(items.join(' '), '"some" names the sites').toContain('is up to the site, and some sites check only files picked by hand');
  });

  it('K8: the safety answer answers its heading, then points to What you get for the request', () => {
    const answer = question(doc, 'Is it safe to compress a passport scan with an online tool?');
    expect(answer).toMatch(/^That depends on where the scan goes to be compressed\. /);
    expect(answer, 'the README: opened, not uploaded').toContain(
      'Local PDF Studio compresses it in Chrome on your own computer, where the PDF is opened, not uploaded, and it works with the internet off.',
    );
    expect(answer, 'What you get gives the request').toContain('What you get gives the one request the tab made while it saved.');
    expect(answer, 'not What you get’s request again').not.toMatch(/one of the extension’s own files/);
  });
});

describe('Clean up a scan', () => {
  const doc = built('clean-up-scanned-pdf');

  it('S1: step 3 introduces the Clean up row that Limits and Questions name (README 66)', () => {
    const { body } = step(doc, 3);
    expect(body).toMatch(/^In the dialog’s Clean up row, Straighten turns a crooked page level, /);
    const bold = Array.from(block(doc, 'steps').querySelectorAll('[data-part="step-body"] strong[translate="no"]')).map(
      (name) => text(name),
    );
    expect(bold, 'Clean up is bold and kept from translation where the steps name it').toContain('Clean up');
  });

  it('S4: step 4 gives its two facts as two sentences (MANIFEST.md)', () => {
    expect(step(doc, 4).body).toBe(
      'The button names how many pages it will read. The notice took about 3 seconds, and then the dialog read “Recognized text on 1 page · 237 words” and “Cleaned 1 scanned page”.',
    );
  });

  it('S5: What you get and Questions 4 point back instead of repeating step 4 and Limits', () => {
    const [first = ''] = paragraphs(doc, 'what-you-get');
    expect(first, 'the run’s time is step 4’s').not.toMatch(/3 seconds/);
    expect(first).toContain('along its left edge. It was run with Straighten and Whiten paper ticked.');
    expect(question(doc, 'Does it work on photos from a phone?')).toMatch(/Turn a sideways photo upright first \(see Limits\)\.$/);
  });

  it('S2, S3: Limits 1 and 4 name their subject and their consequence (README 66)', () => {
    const items = limits(doc).map((li) => text(li));
    expect(items[0], 'not "a scan stored in a way it cannot redraw"').not.toMatch(/a way it cannot redraw/);
    expect(items[0]).toContain(
      'Other pages with no text, and scans stored in a way Clean up cannot redraw, are still recognized but left as they were; the message after the run counts them.',
    );
    expect(items[3], 'a crop marks nothing: "they stay on what they mark" did not cover the list').not.toMatch(/what they mark/);
    expect(items[3]).toContain('is cleaned but not straightened, so the scan does not turn under them.');
  });
});

describe('Remove personal information', () => {
  const doc = built('remove-personal-information-from-pdf');

  it('P4: the lead’s two things to leave out read as two, not a choice', () => {
    expect(lead(doc)).toBe(
      'Save a clean copy of the PDF without its properties, such as the author’s name, and without the text hidden under a black box. Nothing is uploaded.',
    );
  });

  it('P1: step 2 says what the menu’s 7 counts (DocumentMenu.tsx 74, sanitize.types.ts 29 and 65)', () => {
    const { body } = step(doc, 2);
    expect(body).toContain(
      'Beside it, the menu counts the properties, attached files, scripts and metadata the file carries: 7 on the proposal (six properties and one attached file), none on its clean copy.',
    );
    expect(body, 'the line under the box is not in the menu’s count: riskyTotal adds no text under a box').not.toMatch(/line under the box/);
  });

  it('P2: What you get ties the attached file to the list’s foot (MANIFEST.md)', () => {
    const [found = ''] = paragraphs(doc, 'what-you-get');
    expect(found).toContain(
      'The attached file is not one of the 9: the foot of the list names it, “Left out of every saved copy: 1 file in the attachment list.”',
    );
  });

  it('P5: Limits 1 and Questions 2 point back instead of telling it again', () => {
    expect(text(limits(doc)[0])).toBe(
      'Share the clean copy, a new file named <name>-clean.pdf, not the original, which stays as it is (step 5). Save PDF on its own keeps the properties and notes.',
    );
    const answer = question(doc, 'How do I clear the details in a PDF’s properties?');
    expect(answer, 'Questions 1’s answer again').not.toMatch(/every property arrives ticked/);
    expect(answer).toContain('To clear them, save a clean copy with their rows ticked, as they arrive (see the question above).');
  });

  it('P6: Limits 3 explains "blended" and "a box in a layer" (README 60)', () => {
    expect(text(limits(doc)[2])).toBe(
      'A picture, a pattern or a gradient over text is not read as a box. Neither is a box you can see through or blended with the colours under it, a rotated box or a shape that is not a rectangle. Nor are two overlapping rectangles drawn as one shape, or a box in a layer that can be hidden, whether it is shown or not.',
    );
  });

  it('P3: Limits 4 lists its cases, and Limits 5 and 7 give one rule a sentence (README 60)', () => {
    const items = limits(doc);
    const noTick = items[3];
    expect(ownText(noTick)).toBe('Some rows come with no tick box, and the copy keeps what they name:');
    expect(Array.from(noTick?.querySelectorAll('ul > li') ?? []).map((li) => text(li))).toEqual([
      'text under a box with writing, a picture, a shape or a visible note on it;',
      'text under a box that the page cuts to the outline of a rounded card or another shape;',
      'personal data whose black box would touch a visible note or mark;',
      'a comment or attached file grouped with a box comment (a rectangle drawn as a comment) or a redaction mark not yet applied, or answered by one.',
    ]);
    expect(text(items[4])).toContain(
      'Nor are details, such as an author’s name, stored with a single page or picture. Nor is a file attached any other way than to a page or in the attachment list.',
    );
    expect(text(items[6])).toContain(
      'A script chained to run after another action, and some scripts set on a form field, are not counted and stay in the copy.',
    );
  });
});

describe('About', () => {
  const doc = built('about');

  it('A1: the lead and the checks’ lead-in do not repeat the sections they open', () => {
    expect(lead(doc), 'the maker is named once, under Who makes it').toBe(
      'This page gives three checks you can run yourself, then what the extension can contact, from its privacy policy, and whether that could change.',
    );
    const intro = text(block(doc, 'how-to-check').querySelector('.section-head > p'));
    expect(intro, '"three checks you can run yourself" is the lead’s').toBe('On your own computer:');
  });
});

describe('Privacy, This website', () => {
  const doc = built('privacy');
  const own = (): string[] => paragraphs(doc, 'this-website');

  it('V1: the anonymity caveat is a paragraph of its own, and each pronoun has one referent', () => {
    const caveat = own().find((paragraph) => paragraph.includes('not a guarantee of absolute anonymity'));
    expect(caveat, 'split after the cookie sentence: the caveat starts its own paragraph').toMatch(/^Umami adds that/);
    expect(caveat).toBe(
      'Umami adds that this code is not a guarantee of absolute anonymity. It also says it uses your internet address for that code and for the approximate location, and does not store the address with the counts. The address may still appear in the logs that Umami and its providers keep to run and secure the service.',
    );
  });

  it('V2: the fonts sentence has an antecedent', () => {
    expect(own()).toContain(
      'This website’s pages are set in two fonts. The fonts are served from this website, as is every other file its pages load. Apart from the counter, no page asks another website for anything.',
    );
  });
});

describe('Picture descriptions (picture-descriptions-over-35-words)', () => {
  /** Every built page's address under dist/, the 404 page included. */
  const addresses = (): string[] => {
    const found: string[] = [];
    const visit = (folder: string): void => {
      for (const entry of readdirSync(join(DIST, folder), { withFileTypes: true })) {
        if (entry.isDirectory()) visit(join(folder, entry.name));
        else if (entry.name.endsWith('.html')) found.push(join(folder, entry.name));
      }
    };
    visit('');
    return found;
  };
  /** A sentence ends at . ! or ? before a space and a capital; "Co. about" stays one sentence. */
  const sentencesOf = (value: string): string[] =>
    value
      .trim()
      .split(/(?<=[.!?]["”’)]?)\s+(?=[A-Z“"‘(])/)
      .filter((sentence) => sentence !== '');

  it('reads every alt and aria-label as sentences of 35 words or fewer, as CLAUDE.md asks of every sentence', () => {
    const files = addresses();
    expect(files.length, 'the built pages').toBeGreaterThan(9);
    for (const file of files) {
      const doc = parseHtml(readFileSync(join(DIST, file), 'utf8'));
      for (const element of Array.from(doc.querySelectorAll('[alt], [aria-label]'))) {
        for (const value of [element.getAttribute('alt'), element.getAttribute('aria-label')]) {
          for (const sentence of sentencesOf((value ?? '').replace(/\s+/g, ' '))) {
            const count = sentence.split(' ').filter((word) => word !== '').length;
            expect(count, `${file}: "${sentence}"`).toBeLessThanOrEqual(35);
          }
        }
      }
    }
  });
});
