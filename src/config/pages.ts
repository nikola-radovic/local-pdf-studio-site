/**
 * The page registry: every page of the site, live or planned. The header,
 * footer, home job list, related links, 404 page, sitemap and the test suite
 * read it, and they link live pages only.
 *
 * A page run adds its page under `src/pages/` and sets its `status` to 'live'
 * in the same change. The suite fails if a built page is not live here, or a
 * live page is not built.
 */

import type { IconName } from '../lib/icons.ts';

export type PageId =
  | 'home'
  | 'fill-from-excel'
  | 'redact'
  | 'edit-text'
  | 'compress-visa-canada'
  | 'clean-scan'
  | 'remove-personal-info'
  | 'about'
  | 'privacy';

export type PageStatus = 'planned' | 'live';

/** `job` pages use the job page template and appear in every job list. */
export type PageKind = 'home' | 'job' | 'info';

export interface PageEntry {
  id: PageId;
  kind: PageKind;
  /** Address with a trailing slash. Never changes once live. */
  path: string;
  /** Short name used in the footer, job lists and related links. */
  label: string;
  /** `<title>`, at most 60 characters. */
  title: string;
  /** Meta description, at most 155 characters. */
  description: string;
  /** The H1. */
  headline: string;
  /** `utm_campaign` value on this page's store buttons. */
  campaign: string;
  /** Two or three other pages this page links to (job pages). */
  related: readonly PageId[];
  status: PageStatus;
  /**
   * Repository path of the after-sheet picture the link preview shows beside
   * the headline. Until a page has one, its preview shows the headline alone.
   */
  previewSheet?: string;
  /**
   * The day a job page went live (YYYY-MM-DD): its article entry's
   * `datePublished`. Never changed once set.
   */
  published?: string;
  /**
   * A job page's card in the home page's job list, written when the page goes
   * live (the build fails without it): one sentence on the result, and the
   * job's icon, the one the extension draws on that tool's button. The related
   * links show the icon too.
   */
  jobRow?: JobRow;
  /**
   * A job page's film, its top figure: the job done in the extension, from
   * where the tool is to the result. The page's template requires it.
   */
  film?: FilmEntry;
}

/**
 * A film of a job, as the owner recorded it and the films were cut (20 December
 * 2026), and its poster (template A), which `npm run posters` makes.
 */
export interface FilmEntry {
  /** The film's address on this site: `/videos/<page id>.mp4`, a file in `public/videos/`. */
  file: string;
  /** The film's length in seconds, as its file reads (its movie header), to a hundredth. */
  seconds: number;
  /** The film's size in pixels, as its file reads. */
  width: number;
  height: number;
  /** The day the film went on the page (YYYY-MM-DD): its video entry's `uploadDate`. */
  published: string;
  /** One sentence on what the film shows, for its video entry. */
  description: string;
  /**
   * Repository path of the poster, `src/assets/films/<page id>-poster.png`
   * (`npm run posters`): words only, no screenshot (the owner, 20 December 2026).
   */
  poster: string;
  /**
   * The poster's "Where" line: where the job starts, control names marked as
   * in `Words`. Screen readers read it with the page's label, as the label of
   * the figure's mark, the coral line under the job's name on the poster.
   */
  where: string;
}

export interface JobRow {
  /** One sentence on what the job gives, traced to the extension's README. */
  result: string;
  /**
   * The after sheet's description (alt text), from when the job's row showed
   * its after sheet small. No page shows that picture now: the job card shows
   * the job's icon instead (DECISIONS.md, 2026-12-15).
   */
  sheetAlt: string;
  /** The job's icon: the extension's own icon for that tool (`src/components/icons/icons.json`). */
  icon: IconName;
}

export const pages: readonly PageEntry[] = [
  {
    id: 'home',
    kind: 'home',
    path: '/',
    label: 'Home',
    title: 'Local PDF Studio: Offline PDF Editor for Chrome, No Upload',
    description:
      'Edit PDF text, fill and sign forms, redact, compress and clean up scans in Chrome. Files stay on your computer: no upload, no account. Free.',
    headline: 'An offline PDF editor, inside Chrome.',
    campaign: 'home',
    related: [],
    status: 'live',
    previewSheet: 'src/assets/captures/home/after-sheet.png',
  },
  {
    id: 'fill-from-excel',
    kind: 'job',
    path: '/fill-pdf-forms-from-excel/',
    label: 'Fill forms from a spreadsheet',
    title: 'Fill PDF Forms from an Excel List (CSV): One PDF per Row',
    description:
      'Turn an Excel or Google Sheets list into filled PDF forms. Save it as CSV, match columns to fields, and every row becomes its own PDF. Free, offline.',
    headline: 'Fill a PDF form from a spreadsheet: one filled PDF for every row.',
    campaign: 'fill-from-excel',
    related: ['edit-text', 'remove-personal-info', 'redact'],
    status: 'live',
    previewSheet: 'src/assets/captures/fill-from-excel/after-sheet.png',
    published: '2026-12-09',
    jobRow: {
      result:
        'Save a list as CSV (comma-separated values), match its columns to a form’s fields, and each row becomes its own filled PDF.',
      sheetAlt:
        'A key receipt filled from row 2 of a tenant list: Priya Nair, apartment 2A, 2 keys, 1 December 2026, and the parking fob box ticked.',
      icon: 'file-spreadsheet',
    },
    film: {
      file: '/videos/fill-from-excel.mp4',
      seconds: 19.17,
      width: 1920,
      height: 1046,
      published: '2026-12-20',
      description:
        'A tenant list saved as a CSV file fills a key receipt form in Local PDF Studio: each of the form’s five fields is matched to a column, and Save to folder saves one filled PDF for each of the list’s three rows.',
      poster: 'src/assets/films/fill-from-excel-poster.png',
      where: 'Home screen, then **Fill from a spreadsheet**',
    },
  },
  {
    id: 'redact',
    kind: 'job',
    path: '/redact-pdf-without-adobe/',
    label: 'Redact a PDF',
    title: 'Redact a PDF Without Adobe Acrobat Pro: Free, Offline',
    description:
      'Draw a black box, save, and the words under it are removed from the file, not just covered. It runs offline in Chrome, so the PDF stays with you.',
    headline: 'Redact a PDF without Acrobat Pro, so the text is gone from the file.',
    campaign: 'redact',
    related: ['remove-personal-info', 'edit-text'],
    status: 'live',
    previewSheet: 'src/assets/captures/redact/reference-after-sheet.png',
    published: '2026-12-09',
    jobRow: {
      result: 'Draw a box over what must go and save: the words under it are removed from the file, not just covered.',
      sheetAlt:
        'A tenant reference after Save, with three black boxes where its two email addresses and its phone number were.',
      icon: 'eye-off',
    },
    film: {
      file: '/videos/redact.mp4',
      seconds: 30.13,
      width: 1920,
      height: 1046,
      published: '2026-12-20',
      description:
        'A tenant reference in Local PDF Studio: a search finds its email address, Find personal data finds three items, Mark 3 for redaction boxes them, and in the saved copy the same search finds no match.',
      poster: 'src/assets/films/redact-poster.png',
      where: 'Toolbar, then **Redact**',
    },
  },
  {
    id: 'edit-text',
    kind: 'job',
    path: '/edit-pdf-text-same-font/',
    label: 'Edit PDF text in the same font',
    title: 'Edit PDF Text in the Same Font: Free, No Sign-Up',
    description:
      "Click a paragraph and retype it. New words use the document's own font when the file holds the letters, and you are told as you type if not.",
    headline: 'Edit the text in a PDF and keep its font.',
    campaign: 'edit-text',
    related: ['fill-from-excel', 'redact'],
    status: 'live',
    previewSheet: 'src/assets/captures/edit-text/lease-1535-after-sheet.png',
    published: '2026-12-09',
    jobRow: {
      result:
        'Click a paragraph and retype it: the new words keep the document’s own font when the file holds their letters.',
      sheetAlt:
        'A full page of a lease renewal letter from Harbor Lane Property Co. after the edit: its rent, in the middle of the page, now reads $1,535, in the letter’s own Georgia.',
      icon: 'text-cursor-input',
    },
    film: {
      file: '/videos/edit-text.mp4',
      seconds: 21.17,
      width: 1920,
      height: 1046,
      published: '2026-12-20',
      description:
        'A lease renewal letter in Local PDF Studio: Edit text outlines each block of text, the rent is retyped from $1,495 to $1,535, the bar names the font and reads Verified, and the letter is saved.',
      poster: 'src/assets/films/edit-text-poster.png',
      where: 'Toolbar, then **Edit text**',
    },
  },
  {
    id: 'compress-visa-canada',
    kind: 'job',
    path: '/compress-pdf-for-canada-visa/',
    label: 'Compress for a Canada visa upload',
    title: 'Compress a PDF for a Canada Visa (IRCC) Upload, Offline',
    description:
      'Too large for the IRCC portal? Pick a size, see an estimate before you save, and shrink its photos to fit. Your passport scan never leaves your computer.',
    headline: 'Compress a PDF to fit the Canada visa (IRCC) upload limit.',
    campaign: 'compress-visa-canada',
    related: ['clean-scan', 'remove-personal-info', 'redact'],
    status: 'live',
    previewSheet: 'src/assets/captures/compress-visa-canada/after-sheet.jpg',
    published: '2026-12-10',
    jobRow: {
      result:
        'Pick a size to fit under and read the estimate before you save: the PDF’s photos are stored more tightly, and the menu says when that is not enough.',
      sheetAlt:
        'A scanned diploma from the Harbor Lane Institute of Design, awarded to Jordan Ellis, after Save with Fit under set to 2 MB.',
      icon: 'shrink',
    },
    film: {
      file: '/videos/compress-visa-canada.mp4',
      seconds: 19.17,
      width: 1920,
      height: 1046,
      published: '2026-12-20',
      description:
        'A diploma scan of about 5 MB in Local PDF Studio: in the Save menu, Compress images and Fit under 2 MB estimate about 1.4 MB, and Save brings the file under 2 MB.',
      poster: 'src/assets/films/compress-visa-canada-poster.png',
      where: 'Save menu, then **Fit under**',
    },
  },
  {
    id: 'clean-scan',
    kind: 'job',
    path: '/clean-up-scanned-pdf/',
    label: 'Clean up a scan',
    title: 'Clean Up a Scanned PDF: Straighten Pages, Whiten Paper',
    description:
      'Straighten a crooked colour or grey scan in Chrome, whiten its yellowed paper and make its text searchable. Free, offline, no account.',
    headline: 'Clean up a scanned PDF: straighten the page and whiten the paper.',
    campaign: 'clean-scan',
    related: ['compress-visa-canada', 'edit-text'],
    status: 'live',
    previewSheet: 'src/assets/captures/clean-scan/full-after-sheet.jpg',
    published: '2026-12-10',
    jobRow: {
      result:
        'A crooked grey scan comes out level on white paper, with a text layer you can search, select and copy.',
      sheetAlt:
        'A notice from Harbor Lane Property Co. about a boiler service, after Straighten and Whiten paper: level, on white paper.',
      icon: 'scan-text',
    },
    film: {
      file: '/videos/clean-scan.mp4',
      seconds: 21.73,
      width: 1920,
      height: 1046,
      published: '2026-12-20',
      description:
        'A crooked, grey scan of a notice in Local PDF Studio: Recognize text, with Straighten and Whiten paper ticked, turns the page level and white and finds its words, and a search then finds boiler on it.',
      poster: 'src/assets/films/clean-scan-poster.png',
      where: 'Document tools, then **Recognize text**',
    },
  },
  {
    id: 'remove-personal-info',
    kind: 'job',
    path: '/remove-personal-information-from-pdf/',
    label: 'Remove personal information',
    title: 'Remove Personal Information from a PDF Before Sharing',
    description:
      'See what a PDF carries besides the page: author, properties, comments, attachments, text under a painted box. Then save a clean copy, offline.',
    headline: 'Remove personal information from a PDF before you share it.',
    campaign: 'remove-personal-info',
    related: ['redact', 'compress-visa-canada'],
    status: 'live',
    previewSheet: 'src/assets/captures/remove-personal-info/courtyard-after-sheet.png',
    published: '2026-12-10',
    jobRow: {
      result:
        'See what a PDF carries besides its page, such as the author’s name or text under a black box, and save a clean copy without it.',
      sheetAlt:
        'The clean copy of a courtyard planting proposal from Lindqvist Design Studio: its page as it was, the note beside the total gone.',
      icon: 'scan-search',
    },
    film: {
      file: '/videos/remove-personal-info.mp4',
      seconds: 38.17,
      width: 1920,
      height: 1046,
      published: '2026-12-20',
      description:
        'A courtyard planting proposal in Local PDF Studio: its properties name the author, Check before sharing lists nine items, the note is ticked as well, Save clean copy leaves seven out, and the clean copy’s properties are empty.',
      poster: 'src/assets/films/remove-personal-info-poster.png',
      where: 'Document tools, then **Check before sharing**',
    },
  },
  {
    id: 'about',
    kind: 'info',
    path: '/about/',
    label: 'Who makes it',
    title: 'Is Local PDF Studio Private? Who Makes It, How to Check',
    description:
      'Who makes Local PDF Studio and three ways to check for yourself that your PDFs are never uploaded: go offline, watch the PDF’s tab, read the permissions.',
    headline: 'Who makes Local PDF Studio, and how to check that nothing is uploaded.',
    campaign: 'about',
    related: [],
    status: 'live',
  },
  {
    id: 'privacy',
    kind: 'info',
    path: '/privacy/',
    label: 'Privacy policy',
    // Written by hand in the page's run. The headline is the policy's own title (PRIVACY.md's first line).
    title: 'Local PDF Studio Privacy Policy: Extension and Website',
    description:
      'The privacy policy of the Local PDF Studio Chrome extension, word for word, and what this website’s page counter records. The site sets no cookies.',
    headline: 'Privacy Policy for Local PDF Studio',
    campaign: 'privacy',
    related: [],
    status: 'live',
  },
];

/**
 * The not-found page. It is served for any missing address, so it is not in
 * the sitemap, carries no canonical address and asks not to be indexed.
 */
export const notFoundPage = {
  path: '/404.html',
  title: 'Page Not Found: Local PDF Studio',
  description:
    'This address does not lead to a page on this site. Here are the jobs Local PDF Studio does, and the way back to the home page.',
  headline: 'This page is not here.',
  campaign: 'not-found',
} as const;
