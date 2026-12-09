/**
 * "Send this page to my computer": the phone's share sheet first, the
 * clipboard when there is none (or it fails), and the address itself when
 * both fail, for the person to copy.
 */
export type SendPageResult = 'shared' | 'cancelled' | 'copied' | 'show-address';

export interface SharePayload {
  title: string;
  url: string;
}

export interface SendPageInput {
  url: string;
  title: string;
  /** `navigator.share`, where the browser has it. */
  share?: (data: SharePayload) => Promise<void>;
  /** `navigator.clipboard.writeText`, where the browser has it. */
  writeText?: (text: string) => Promise<void>;
}

/** A share sheet the person closed rejects with an AbortError: their choice, not a failure. */
function isAbort(error: unknown): boolean {
  return typeof error === 'object' && error !== null && (error as { name?: unknown }).name === 'AbortError';
}

export async function sendPage(input: SendPageInput): Promise<SendPageResult> {
  const { url, title, share, writeText } = input;
  if (share) {
    try {
      await share({ title, url });
      return 'shared';
    } catch (error) {
      if (isAbort(error)) return 'cancelled';
    }
  }
  if (writeText) {
    try {
      await writeText(url);
      return 'copied';
    } catch {
      // Copying was refused: the address is shown instead.
    }
  }
  return 'show-address';
}

/** The address to send: the page's canonical address, or the current one without its query and hash. */
export function pageAddress(canonical: string | null | undefined, location: string): string {
  if (canonical) return canonical;
  const url = new URL(location);
  url.search = '';
  url.hash = '';
  return url.href;
}
