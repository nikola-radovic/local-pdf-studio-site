/**
 * "Send this page to my computer" on a phone: the share sheet first, a copied
 * link when there is none, and the address on screen when both fail. Every
 * click is counted with the page and the button's position.
 */
import { describe, expect, it, vi } from 'vitest';
import { sendPageClickAttributes } from '../src/lib/counter.ts';
import { pageAddress, sendPage, type SharePayload } from '../src/lib/send-page.ts';

const URL_ = 'https://localpdfstudio.com/redact-pdf-without-adobe/';
const TITLE = 'Redact a PDF Without Adobe Acrobat Pro: Free, Offline';

function abort(): DOMException {
  return new DOMException('The person closed the share sheet.', 'AbortError');
}

describe('sending the page', () => {
  it("opens the phone's share sheet with the page's title and address", async () => {
    const share = vi.fn(async (data: SharePayload) => void data);
    const writeText = vi.fn(async (text: string) => void text);
    await expect(sendPage({ url: URL_, title: TITLE, share, writeText })).resolves.toBe('shared');
    expect(share, 'the share sheet gets the page address').toHaveBeenCalledWith({ title: TITLE, url: URL_ });
    expect(writeText, 'nothing is copied when the share sheet worked').not.toHaveBeenCalled();
  });

  it('does nothing more when the person closes the share sheet', async () => {
    const writeText = vi.fn(async (text: string) => void text);
    const result = await sendPage({ url: URL_, title: TITLE, share: async () => Promise.reject(abort()), writeText });
    expect(result, 'closing the sheet is a choice, not a failure').toBe('cancelled');
    expect(writeText).not.toHaveBeenCalled();
  });

  it('copies the link when the share sheet fails or is missing', async () => {
    const refused = vi.fn(async (text: string) => void text);
    const failedShare = async (): Promise<void> => Promise.reject(new DOMException('Not allowed', 'NotAllowedError'));
    await expect(sendPage({ url: URL_, title: TITLE, share: failedShare, writeText: refused })).resolves.toBe('copied');
    expect(refused).toHaveBeenCalledWith(URL_);

    const noSheet = vi.fn(async (text: string) => void text);
    await expect(sendPage({ url: URL_, title: TITLE, writeText: noSheet })).resolves.toBe('copied');
    expect(noSheet, 'with no share sheet, the link is copied').toHaveBeenCalledWith(URL_);
  });

  it('shows the address when neither the share sheet nor copying works', async () => {
    await expect(
      sendPage({ url: URL_, title: TITLE, writeText: async () => Promise.reject(new Error('denied')) }),
      'a refused copy leaves the address for the person to copy',
    ).resolves.toBe('show-address');
    await expect(sendPage({ url: URL_, title: TITLE }), 'no share sheet and no clipboard').resolves.toBe('show-address');
    await expect(
      sendPage({ url: URL_, title: TITLE, share: async () => Promise.reject(new Error('broken')) }),
      'a failed share with no clipboard',
    ).resolves.toBe('show-address');
  });

  it("sends the page's canonical address, never a tracking query or a fragment", () => {
    expect(pageAddress(URL_, `${URL_}?utm_source=x#limits`), 'the canonical address wins').toBe(URL_);
    expect(pageAddress(null, `${URL_}?utm_source=x#limits`), 'without one, the query and hash are dropped').toBe(URL_);
    expect(pageAddress('', `${URL_}#top`)).toBe(URL_);
  });
});

describe('counting a Send click', () => {
  it("names the event, the page's campaign tag and the position, as Umami's data attributes", () => {
    expect(sendPageClickAttributes('redact', 'top')).toEqual({
      'data-umami-event': 'send-page-click',
      'data-umami-event-page': 'redact',
      'data-umami-event-position': 'top',
    });
    expect(sendPageClickAttributes('redact', 'end')['data-umami-event-position']).toBe('end');
  });
});
