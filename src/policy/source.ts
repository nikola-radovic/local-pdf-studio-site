/**
 * Where `PRIVACY.md` in this folder came from. The file is a byte-for-byte copy
 * of the extension's privacy policy, never edited here: the privacy page shows
 * it word for word. A newer policy comes in as a new copy with a new record,
 * and the suite checks the copy against `sha256`.
 */
export const policySource = {
  /** The extension's repository, `local-pdf-studio`, and the file in it. */
  repository: 'local-pdf-studio',
  file: 'PRIVACY.md',
  /** The extension's commit the copy was taken from. */
  commit: 'c4a956cf88e906d04110ae3920953d1d5580f87a',
  /** SHA-256 of the copy's bytes (19,043 bytes). */
  sha256: '884374f31a53c77ceb5ac4f3164c65c8c75b41d812cb83c850a6616c129e75a8',
  /** The policy's own "Last updated" day. */
  lastUpdated: '2026-12-08',
  /** The address the copy names as where it is published; the page names the site's own instead. */
  publishedAt: 'https://nikola-radovic.github.io/local-pdf-studio/',
  /** The day the copy was taken (YYYY-MM-DD). */
  copiedOn: '2026-12-10',
} as const;
