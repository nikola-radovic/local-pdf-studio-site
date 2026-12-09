/**
 * Which of its three states the install button shows. The head runs this
 * function's own source as an inline script (components/InstallStateScript.astro),
 * so it must stay self-contained: no imports, no helpers outside its body, no
 * functions declared inside it.
 *
 * The rule, in its plainest form and in this order:
 * - phone: the browser says it is mobile, or its string holds Mobi, Android,
 *   iPhone, iPad or iPod;
 * - other-browser: Firefox (`Firefox/`, `FxiOS`), or Safari (`Safari/` with
 *   neither `Chrome/` nor `Chromium/`, which every Chromium browser also sends);
 * - computer: everything else, unknown browsers included.
 *
 * What it misreads: a browser that reports itself as another; a Chromium
 * browser that cannot use the Chrome Web Store (it gets the store button); an
 * iPad asking for desktop sites, which reads as Safari on a Mac and gets the
 * Firefox-or-Safari note, still true for it.
 */
export type InstallState = 'computer' | 'phone' | 'other-browser';

export interface InstallStateInput {
  /** `navigator.userAgent`. */
  ua: string;
  /** `navigator.userAgentData.mobile`, in browsers that have it. */
  mobile?: boolean;
}

export function installState(input: InstallStateInput): InstallState {
  const ua = input.ua;
  if (input.mobile === true || /Mobi|Android|iPhone|iPad|iPod/.test(ua)) return 'phone';
  if (/Firefox\/|FxiOS/.test(ua)) return 'other-browser';
  if (/Safari\//.test(ua) && !/Chrome\/|Chromium\//.test(ua)) return 'other-browser';
  return 'computer';
}
