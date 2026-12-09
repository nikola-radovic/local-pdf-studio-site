/**
 * The install button's state comes from the browser's identification string:
 * a phone gets "Send this page to my computer", Firefox and Safari get the
 * note that names the browsers it needs, and everything else, unknown
 * browsers included, gets the store button.
 */
import { describe, expect, it } from 'vitest';
import { installState } from '../src/lib/install-state.ts';
import { CHROMIUM_TOKENS, PHONE_TOKENS, SAFARI_ON_A_MAC, USER_AGENTS } from './fixtures/user-agents.ts';

describe('the install state', () => {
  it('reads every browser in the table as the page should treat it', () => {
    const wrong = USER_AGENTS.filter((entry) => installState({ ua: entry.ua, mobile: entry.mobile }) !== entry.state).map(
      (entry) => `${entry.name}: wants ${entry.state}, got ${installState({ ua: entry.ua, mobile: entry.mobile })}`,
    );
    expect(wrong, 'each browser must get the install state section 4 gives it').toEqual([]);
  });

  it('reads a phone token as a phone, whatever browser sends it', () => {
    const misses: string[] = [];
    for (const entry of USER_AGENTS.filter((candidate) => candidate.state !== 'phone' && candidate.mobile !== true)) {
      for (const token of PHONE_TOKENS) {
        const ua = `${entry.ua} ${token}`;
        if (installState({ ua }) !== 'phone') misses.push(`${entry.name} + ${token}`);
      }
    }
    expect(misses, 'a phone must get "Send this page to my computer" before any browser rule applies').toEqual([]);
  });

  it('gives Firefox and Safari the note, and a Chromium browser that also says Safari the store button', () => {
    expect(installState({ ua: SAFARI_ON_A_MAC }), 'Safari on a computer gets the Chrome, Edge or Brave note').toBe(
      'other-browser',
    );
    const misses = CHROMIUM_TOKENS.filter((token) => installState({ ua: `${SAFARI_ON_A_MAC} ${token}` }) !== 'computer');
    expect(misses, 'a string naming Chrome or Chromium is a Chromium browser, not Safari').toEqual([]);
  });
});
