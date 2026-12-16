/**
 * Which section an "On this page" list marks as the one being read: the last
 * whose heading has scrolled up to the reading line, or none while the reader
 * is still above the first. At the foot of the page the last section is marked,
 * as its heading may never reach the line.
 */
export interface ReadingPosition {
  /** Each section heading's top, in viewport pixels, in page order. */
  tops: readonly number[];
  /** How far down the viewport a heading counts as reached, in pixels. */
  line: number;
  /** True when the page is scrolled to its end. */
  atEnd: boolean;
}

/** The index of the section being read, or -1 for none. */
export function sectionInView({ tops, line, atEnd }: ReadingPosition): number {
  if (tops.length === 0) return -1;
  if (atEnd) return tops.length - 1;
  let found = -1;
  tops.forEach((top, index) => {
    if (top <= line) found = index;
  });
  return found;
}
