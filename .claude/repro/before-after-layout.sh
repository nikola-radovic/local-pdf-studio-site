#!/usr/bin/env bash
# The before-and-after pair on the three job pages that show one (redact,
# Edit text, clean-scan), measured in two browsers.
#
# The defect (16 December 2026, an iPhone's Safari): the pair's caption and the
# next section's hairline ran under the two sheets. Safari 26 (WebKit 26.4)
# leaves the sheets out of the pair's row heights while they reach its rows
# through `grid-template-rows: subgrid`: the pair was 43 px tall around sheets
# 226 px tall at 430 px, at every width from 320 to 1440 px. WebKit 18.6 and
# 27.2, and Chrome, draw it right.
#
# The owner's layout (same day): below 48em the sheets stack, Before above
# After, each the pair's full width, the arrow not drawn (its label stays for
# screen readers), the caption under both. From 48em they sit side by side
# with the coral arrow between them, centred on the sheets' height.
#
# Legs:
#   - Chrome (agent-browser from PATH) at the 16 px root and a 20 px root (a
#     fresh profile with webkit.webprefs.default_font_size 20): an iframe
#     resized from 320 to 1440 px in 8 px steps plus one pixel either side of
#     each breakpoint, and the real viewport at 390 px;
#   - WebKit 26.4 (Playwright 1.60.0's build) at the 16 px root, the same sweep.
#     Playwright lives in REPRO_PW_DIR (default: $XDG_CACHE_HOME or ~/.cache,
#     /lpss-repro-playwright-1.60); installed there on the first run.
#
# Exit 1 when any width breaks a rule; 0 when every width holds; 2 when the
# repro could not run. Run from anywhere with bash: bash <this file>
set -uo pipefail
REPO=$(cd "$(dirname "$0")" && git rev-parse --show-toplevel) || exit 2
command -v agent-browser >/dev/null || { echo "repro: agent-browser is not installed"; exit 2; }
command -v python3 >/dev/null || { echo "repro: python3 is not installed"; exit 2; }
PW_DIR=${REPRO_PW_DIR:-${XDG_CACHE_HOME:-$HOME/.cache}/lpss-repro-playwright-1.60}
RUN=$(mktemp -d) || exit 2
OUT="$RUN/site"
PROFILE20="$RUN/profile-20"
S16="repro-pair16-$$"
S20="repro-pair20-$$"
SRV=""
PAGES="redact-pdf-without-adobe edit-pdf-text-same-font clean-up-scanned-pdf"

ab() {
  local s=$1; shift
  perl -e 'alarm shift; exec @ARGV or exit 2' "${AB_TIMEOUT:-45}" agent-browser --session "$s" "$@"
}

cleanup() {
  ab "$S16" close >/dev/null 2>&1
  ab "$S20" close >/dev/null 2>&1
  [ -n "$SRV" ] && { kill "$SRV" 2>/dev/null; wait "$SRV" 2>/dev/null; }
  rm -rf "$RUN"
}
trap cleanup EXIT

if [ ! -f "$PW_DIR/node_modules/playwright/package.json" ]; then
  mkdir -p "$PW_DIR" || exit 2
  (cd "$PW_DIR" && npm init -y >/dev/null && npm i playwright@1.60.0 >/dev/null 2>&1) || { echo "repro: could not install Playwright 1.60.0"; exit 2; }
fi
(cd "$PW_DIR" && npx playwright install webkit >/dev/null 2>&1) || { echo "repro: could not install WebKit 26.4"; exit 2; }

mkdir -p "$PROFILE20/Default"
printf '{"webkit":{"webprefs":{"default_font_size":20}}}' >"$PROFILE20/Default/Preferences"

(cd "$REPO" && npx astro build --outDir "$OUT" >"$RUN/build.log" 2>&1) || { echo "repro: build failed"; tail -20 "$RUN/build.log"; exit 2; }
for p in redact-pdf-without-adobe edit-pdf-text-same-font clean-up-scanned-pdf; do
  [ -f "$OUT/$p/index.html" ] || { echo "repro: $p not built"; exit 2; }
done

MARK="repro-mark-$$.txt"
echo "$$" >"$OUT/$MARK"
for _ in 1 2 3 4 5; do
  PORT=$((4500 + RANDOM % 400))
  python3 -m http.server "$PORT" --bind 127.0.0.1 --directory "$OUT" >/dev/null 2>&1 &
  SRV=$!
  for _ in $(seq 40); do
    kill -0 "$SRV" 2>/dev/null || break
    [ "$(curl -fs "http://127.0.0.1:$PORT/$MARK")" = "$$" ] && break 2
    sleep 0.25
  done
  kill "$SRV" 2>/dev/null; wait "$SRV" 2>/dev/null; SRV=""
done
[ -n "$SRV" ] || { echo "repro: server did not start"; exit 2; }
BASE="http://127.0.0.1:$PORT"

# The measurement, run in the page. MODE "sweep" resizes an iframe of the page;
# "here" measures the top document at the real viewport.
cat >"$RUN/measure.js" <<'JS'
(async () => {
  const MODE = '__MODE__';
  const TOL = 0.6;
  const box = (el) => el.getBoundingClientRect();
  const measure = (win, doc) => {
    const rem = parseFloat(win.getComputedStyle(doc.documentElement).fontSize);
    const fig = doc.querySelector('[data-part="before-after"]');
    if (!fig) return { error: 'no before-and-after figure' };
    const pair = fig.querySelector('.pair');
    const sheets = [...fig.querySelectorAll('[data-part="sheet"]')];
    const cap = fig.querySelector('figcaption');
    const mark = fig.querySelector('[data-part="mark"]');
    const svg = mark && mark.querySelector('svg');
    if (!pair || sheets.length !== 2 || !cap || !mark || !svg) return { error: 'the figure lacks its pair, two sheets, caption or arrow' };
    const [a, b] = sheets.map(box);
    const c = box(cap), f = box(fig), p = box(pair);
    const lowest = Math.max(a.bottom, b.bottom);
    const wide = win.matchMedia('(min-width: 48em)').matches;
    const s = box(svg);
    const drawn = s.width > 0 && s.height > 0 && win.getComputedStyle(svg).visibility !== 'hidden';
    const label = (mark.textContent || '').trim();
    const faults = [];
    if (c.top < lowest - TOL) faults.push(`caption starts ${(lowest - c.top).toFixed(1)} px above the sheets' bottom`);
    if (f.bottom < lowest - TOL) faults.push(`figure ends ${(lowest - f.bottom).toFixed(1)} px above the sheets' bottom`);
    if (!label) faults.push('the arrow lost its screen-reader label');
    if (wide) {
      if (Math.abs(a.top - b.top) > TOL) faults.push('sheets not side by side');
      if (!drawn) faults.push('arrow not drawn');
      else {
        if (!(s.left >= a.right - TOL && s.right <= b.left + TOL)) faults.push('arrow not between the sheets');
        const mid = (a.top + a.bottom) / 2;
        if (Math.abs((s.top + s.bottom) / 2 - mid) > 1) faults.push(`arrow ${((s.top + s.bottom) / 2 - mid).toFixed(1)} px off the sheets' middle`);
      }
    } else {
      if (b.top < a.bottom - TOL) faults.push('sheets not stacked: After does not start below Before');
      if (a.width < p.width - 1 || b.width < p.width - 1) faults.push(`sheets ${a.width.toFixed(0)} px in a ${p.width.toFixed(0)} px pair, not its full width`);
      if (drawn) faults.push('arrow drawn on a phone');
    }
    return { width: win.innerWidth, rem, wide, faults };
  };
  if (MODE === 'here') {
    await document.fonts.ready;
    await Promise.all([...document.images].filter((i) => i.loading !== 'lazy').map((i) => i.decode().catch(() => null)));
    return JSON.stringify([measure(window, document)]);
  }
  const fr = document.createElement('iframe');
  fr.style.cssText = 'position:absolute;left:0;top:0;border:0;height:1000px;width:320px;';
  document.body.append(fr);
  await new Promise((resolve) => { fr.onload = resolve; fr.src = location.pathname; });
  const win = fr.contentWindow;
  const doc = fr.contentDocument;
  await doc.fonts.ready;
  await Promise.all([...doc.images].filter((i) => i.loading !== 'lazy').map((i) => i.decode().catch(() => null)));
  const em = parseFloat(win.getComputedStyle(doc.documentElement).fontSize);
  const widths = new Set([1440]);
  for (let x = 320; x <= 1440; x += 8) widths.add(x);
  for (const bp of [22.5, 30, 48, 60, 75]) {
    for (const x of [bp * em - 1, bp * em, bp * em + 1]) if (x >= 320 && x <= 1440) widths.add(Math.round(x));
  }
  const out = [];
  for (const x of [...widths].sort((p, q) => p - q)) {
    fr.style.width = `${x}px`;
    doc.documentElement.getBoundingClientRect();
    const m = measure(win, doc);
    m.asked = x;
    out.push(m);
  }
  fr.remove();
  return JSON.stringify(out);
})()
JS
SWEEP=$(sed 's/__MODE__/sweep/' "$RUN/measure.js")
HEREJS=$(sed 's/__MODE__/here/' "$RUN/measure.js")

: >"$RUN/results"
# chrome <session> <root>
chrome() {
  local s=$1 root=$2 raw p
  for p in redact-pdf-without-adobe edit-pdf-text-same-font clean-up-scanned-pdf; do
    ab "$s" set viewport 1440 900 >/dev/null || return 2
    ab "$s" open "$BASE/$p/" >/dev/null || return 2
    ab "$s" wait 600 >/dev/null
    raw=$(AB_TIMEOUT=120 ab "$s" eval "$SWEEP") || return 2
    printf 'chrome\t%s\t%s sweep\t%s\n' "$root" "$p" "$raw" >>"$RUN/results"
    ab "$s" set viewport 390 844 >/dev/null || return 2
    ab "$s" wait 300 >/dev/null
    raw=$(ab "$s" eval "$HEREJS") || return 2
    printf 'chrome\t%s\t%s viewport-390\t%s\n' "$root" "$p" "$raw" >>"$RUN/results"
  done
}
ab "$S16" open about:blank >/dev/null || { echo "repro: Chrome (16 px root) did not open"; exit 2; }
chrome "$S16" 16 || { echo "repro: measuring in Chrome at the 16 px root failed"; exit 2; }
ab "$S20" --profile "$PROFILE20" open about:blank >/dev/null || { echo "repro: Chrome (20 px root) did not open"; exit 2; }
chrome "$S20" 20 || { echo "repro: measuring in Chrome at the 20 px root failed"; exit 2; }

cat >"$RUN/webkit.mjs" <<'NODE'
import { createRequire } from 'node:module';
import { readFileSync, appendFileSync } from 'node:fs';
const [pwDir, base, sweepFile, results, ...pages] = process.argv.slice(2);
const { webkit } = createRequire(`${pwDir}/package.json`)('playwright');
const sweep = readFileSync(sweepFile, 'utf8');
const browser = await webkit.launch();
const version = browser.version();
for (const p of pages) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`${base}/${p}/`, { waitUntil: 'load' });
  const raw = await page.evaluate(sweep);
  appendFileSync(results, `webkit-${version}\t16\t${p} sweep\t${raw}\n`);
  await ctx.close();
}
await browser.close();
NODE
printf '%s' "$SWEEP" >"$RUN/sweep.js"
perl -e 'alarm 240; exec @ARGV or exit 2' node "$RUN/webkit.mjs" "$PW_DIR" "$BASE" "$RUN/sweep.js" "$RUN/results" $PAGES \
  || { echo "repro: measuring in WebKit failed"; exit 2; }

node - "$RUN/results" <<'NODE'
const fs = require('node:fs');
const lines = fs.readFileSync(process.argv[2], 'utf8').trim().split('\n');
let bad = 0, broken = 0, checked = 0;
const summary = {};
for (const line of lines) {
  const [engine, root, where, raw] = line.split('\t');
  let v;
  try { v = JSON.parse(raw); if (typeof v === 'string') v = JSON.parse(v); } catch { console.log(`repro: ${engine} ${root} px, ${where}: unreadable result`); broken++; continue; }
  const key = `${engine}, ${root} px root, ${where}`;
  const s = (summary[key] = { widths: 0, off: 0, faults: {} });
  for (const m of v) {
    if (m.error) { console.log(`repro: ${key}: ${m.error}`); broken++; continue; }
    if (m.rem !== Number(root)) { console.log(`repro: ${key}: ${m.rem} px root found`); broken++; continue; }
    if (m.asked !== undefined && m.width !== m.asked) { console.log(`repro: ${key}: the iframe kept a stale width (${m.width} for ${m.asked})`); broken++; continue; }
    checked++; s.widths++;
    if (m.faults.length) {
      s.off++; bad++;
      for (const f of m.faults) {
        const k = f.replace(/-?\d+(\.\d+)? px/g, 'N px');
        (s.faults[k] ??= []).push(m.width);
      }
    }
  }
}
for (const [k, s] of Object.entries(summary)) {
  console.log(`${k}: ${s.widths} widths, ${s.off} off`);
  for (const [f, ws] of Object.entries(s.faults)) console.log(`    ${f}: ${ws.length} widths (${ws[0]} to ${ws[ws.length - 1]} px)`);
}
if (broken) process.exit(2);
if (checked === 0) { console.log('repro: nothing measured'); process.exit(2); }
if (bad) { console.log(`BUG: ${bad} measurement(s) break the pair's layout`); process.exit(1); }
console.log('ok: every width holds the pair: stacked below 48em, side by side from it, caption under the sheets');
NODE
