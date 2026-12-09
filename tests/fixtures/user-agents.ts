/**
 * Browser identification strings and the install state each should get. The
 * strings follow the shape each browser sends; version numbers do not matter to
 * the rule. Brave sends Chrome's string, and an iPad that asks for desktop sites
 * sends Safari-on-Mac's.
 */
import type { InstallState } from '../../src/lib/install-state.ts';

export interface UserAgentCase {
  name: string;
  ua: string;
  mobile?: boolean;
  state: InstallState;
}

const CHROME_MAC =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.0.0 Safari/537.36';
const SAFARI_MAC =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15';

export const SAFARI_ON_A_MAC = SAFARI_MAC;

export const USER_AGENTS: readonly UserAgentCase[] = [
  { name: 'Chrome on a Mac', ua: CHROME_MAC, mobile: false, state: 'computer' },
  {
    name: 'Chrome on Windows',
    ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.0.0 Safari/537.36',
    mobile: false,
    state: 'computer',
  },
  {
    name: 'Chrome on Linux',
    ua: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.0.0 Safari/537.36',
    state: 'computer',
  },
  {
    name: 'Chrome on a Chromebook',
    ua: 'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.0.0 Safari/537.36',
    state: 'computer',
  },
  {
    name: 'Edge on Windows',
    ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.0.0 Safari/537.36 Edg/152.0.0.0',
    mobile: false,
    state: 'computer',
  },
  { name: 'Brave on a Mac (sends Chrome’s string)', ua: CHROME_MAC, mobile: false, state: 'computer' },
  {
    name: 'Opera on Windows',
    ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.0.0 Safari/537.36 OPR/115.0.0.0',
    state: 'computer',
  },
  {
    name: 'Vivaldi on Linux',
    ua: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.0.0 Safari/537.36 Vivaldi/7.5',
    state: 'computer',
  },
  {
    name: 'Firefox on a Mac',
    ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:146.0) Gecko/20100101 Firefox/146.0',
    state: 'other-browser',
  },
  {
    name: 'Firefox on Windows',
    ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0',
    state: 'other-browser',
  },
  {
    name: 'Firefox on Linux',
    ua: 'Mozilla/5.0 (X11; Linux x86_64; rv:146.0) Gecko/20100101 Firefox/146.0',
    state: 'other-browser',
  },
  { name: 'Safari on a Mac', ua: SAFARI_MAC, state: 'other-browser' },
  { name: 'Safari on an iPad asking for desktop sites', ua: SAFARI_MAC, state: 'other-browser' },
  {
    name: 'Safari on an iPhone',
    ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
    state: 'phone',
  },
  {
    name: 'Chrome on an iPhone',
    ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/152.0.0.0 Mobile/15E148 Safari/604.1',
    state: 'phone',
  },
  {
    name: 'Firefox on an iPhone',
    ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/146.0 Mobile/15E148 Safari/605.1.15',
    state: 'phone',
  },
  {
    name: 'Chrome on an iPad',
    ua: 'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/152.0.0.0 Mobile/15E148 Safari/604.1',
    state: 'phone',
  },
  {
    name: 'Chrome on an Android phone',
    ua: 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.0.0 Mobile Safari/537.36',
    mobile: true,
    state: 'phone',
  },
  {
    name: 'Chrome on an Android tablet',
    ua: 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.0.0 Safari/537.36',
    mobile: false,
    state: 'phone',
  },
  {
    name: 'Firefox on an Android phone',
    ua: 'Mozilla/5.0 (Android 15; Mobile; rv:146.0) Gecko/146.0 Firefox/146.0',
    state: 'phone',
  },
  {
    name: 'Samsung Internet on an Android phone',
    ua: 'Mozilla/5.0 (Linux; Android 14; SAMSUNG SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/28.0 Chrome/130.0.0.0 Mobile Safari/537.36',
    state: 'phone',
  },
  { name: 'a desktop string from a browser that says it is mobile', ua: CHROME_MAC, mobile: true, state: 'phone' },
  { name: 'no string at all', ua: '', state: 'computer' },
  { name: 'a string naming no browser', ua: 'curl/8.7.1', state: 'computer' },
];

/** Each token the plain rule reads as a phone. */
export const PHONE_TOKENS = ['Mobi', 'Android', 'iPhone', 'iPad', 'iPod'] as const;

/** Tokens every Chromium browser sends besides "Safari/". */
export const CHROMIUM_TOKENS = ['Chrome/152.0.0.0', 'Chromium/152.0.0.0'] as const;
