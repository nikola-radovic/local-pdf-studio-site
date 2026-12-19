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
  commit: '69dc007d10232034fdc3617361d5a92a00a12146',
  /** SHA-256 of the copy's bytes (19,263 bytes). */
  sha256: '29aada6d6bccf42ea4de73d45540b9decae681e809d0869e12a3af8c961641f0',
  /** The policy's own "Last updated" day. */
  lastUpdated: '2026-12-19',
  /** The address the copy names as where it is published: the privacy page's own. */
  publishedAt: 'https://localpdfstudio.com/privacy/',
  /** The day the copy was taken (YYYY-MM-DD). */
  copiedOn: '2026-12-19',
} as const;
