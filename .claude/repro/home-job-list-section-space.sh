#!/usr/bin/env bash
# The space under the home page's job list, measured in a browser.
#
# Builds the current source into a temporary folder (never dist/, which the
# suite owns), serves it on 127.0.0.1, and measures on the home page the space
# from the job list's last row to the hairline of "Why it stays on your
# computer" (that section's 1 px top border):
#   - at the 16 px root and at a 20 px root (a fresh Chrome profile with
#     webkit.webprefs.default_font_size 20, Chrome's Large);
#   - in a same-origin iframe resized from 320 to 1440 px in 8 px steps, plus
#     one pixel either side of each em breakpoint in the CSS, and at real
#     viewports either side of 48em.
# The rule (CLAUDE.md, "Measure before a page is done"): 72 px below 48em,
# 112 px from 48em, 90 and 140 px at the 20 px root, within 0.6 px. It also
# checks the list's own row spacing, 1.25rem from a hairline to a row's first
# content and from a row's last content to the next hairline.
#
# Exit 1 when any width misses either; 0 when every width holds; 2 when the
# repro could not run. Needs agent-browser, python3 and the repository's
# node_modules. Run from anywhere with bash: bash .claude/repro/<this file>
set -uo pipefail
REPO=$(cd "$(dirname "$0")" && git rev-parse --show-toplevel) || exit 2
command -v agent-browser >/dev/null || { echo "repro: agent-browser is not installed"; exit 2; }
command -v python3 >/dev/null || { echo "repro: python3 is not installed"; exit 2; }
RUN=$(mktemp -d) || exit 2
OUT="$RUN/site"
PROFILE20="$RUN/profile-20"
S16="repro-joblist16-$$"
S20="repro-joblist20-$$"
SRV=""

# agent-browser with a time ceiling per call (seconds in AB_TIMEOUT, default 45).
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

mkdir -p "$PROFILE20/Default"
printf '{"webkit":{"webprefs":{"default_font_size":20}}}' >"$PROFILE20/Default/Preferences"

(cd "$REPO" && npx astro build --outDir "$OUT" >"$RUN/build.log" 2>&1) || { echo "repro: build failed"; tail -20 "$RUN/build.log"; exit 2; }
[ -f "$OUT/index.html" ] || { echo "repro: no index.html built"; exit 2; }

# A marker only this run's build holds, so another server already on the port
# is never measured in its place: up to five ports are tried.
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
URL="http://127.0.0.1:$PORT/"

# The measurement. MODE "sweep" resizes an iframe; MODE "here" measures the
# top document at the browser's real viewport. A row's content is the union of
# its range's client rects, as the ticket's console line measures it.
MEASURE=$(cat <<'JS'
(async () => {
  const MODE = '__MODE__';
  const TOL = 0.6;
  const measure = (win, doc) => {
    const rem = parseFloat(win.getComputedStyle(doc.documentElement).fontSize);
    const box = (el) => {
      const r = doc.createRange();
      r.selectNodeContents(el);
      const rects = [...r.getClientRects()].filter((b) => b.height > 0);
      return { top: Math.min(...rects.map((b) => b.top)), bottom: Math.max(...rects.map((b) => b.bottom)) };
    };
    const why = doc.querySelector('[data-block="why-it-stays"]');
    const rows = [...doc.querySelectorAll('[data-block="jobs"] .job-rows > li')];
    if (!why || rows.length === 0) return { error: 'no job rows or no why-it-stays section' };
    const want = (win.matchMedia('(min-width: 48em)').matches ? 7 : 4.5) * rem;
    const gap = why.getBoundingClientRect().top - box(rows.at(-1)).bottom;
    const rowWant = 1.25 * rem;
    const rowGaps = [];
    rows.forEach((row, i) => {
      const r = row.getBoundingClientRect();
      const hair = parseFloat(win.getComputedStyle(row).borderTopWidth);
      rowGaps.push(+(box(row).top - (r.top + hair)).toFixed(2));
      if (i < rows.length - 1) rowGaps.push(+(rows[i + 1].getBoundingClientRect().top - box(row).bottom).toFixed(2));
    });
    return {
      width: win.innerWidth, rem, rows: rows.length, gap: +gap.toFixed(2), want,
      off: Math.abs(gap - want) > TOL, rowWant, rowOff: rowGaps.filter((g) => Math.abs(g - rowWant) > TOL),
    };
  };
  if (MODE === 'here') {
    await document.fonts.ready;
    return JSON.stringify([measure(window, document)]);
  }
  const f = document.createElement('iframe');
  f.style.cssText = 'position:absolute;left:0;top:0;border:0;height:1000px;width:320px;';
  document.body.append(f);
  await new Promise((resolve) => { f.onload = resolve; f.src = location.pathname; });
  const win = f.contentWindow;
  const doc = f.contentDocument;
  await doc.fonts.ready;
  const em = parseFloat(win.getComputedStyle(doc.documentElement).fontSize);
  const widths = new Set([1440]);
  for (let x = 320; x <= 1440; x += 8) widths.add(x);
  for (const bp of [22.5, 30, 48, 60, 75]) {
    for (const x of [bp * em - 1, bp * em, bp * em + 1]) if (x >= 320 && x <= 1440) widths.add(Math.round(x));
  }
  const out = [];
  for (const x of [...widths].sort((a, b) => a - b)) {
    f.style.width = `${x}px`;
    f.getBoundingClientRect();
    doc.documentElement.getBoundingClientRect();
    const m = measure(win, doc);
    m.asked = x;
    out.push(m);
  }
  f.remove();
  return JSON.stringify(out);
})();
JS
)
SWEEP=${MEASURE/__MODE__/sweep}
HEREJS=${MEASURE/__MODE__/here}

# measure <session> <root> <real viewport widths...>: appends to $RUN/results
measure() {
  local s=$1 root=$2; shift 2
  local raw
  ab "$s" set viewport 1440 900 >/dev/null || return 2
  ab "$s" open "$URL" >/dev/null || return 2
  ab "$s" wait 800 >/dev/null
  raw=$(AB_TIMEOUT=120 ab "$s" eval "$SWEEP") || return 2
  printf '%s\t%s\t%s\n' "$root" sweep "$raw" >>"$RUN/results"
  for w in "$@"; do
    ab "$s" set viewport "$w" 900 >/dev/null || return 2
    ab "$s" wait 300 >/dev/null
    raw=$(ab "$s" eval "$HEREJS") || return 2
    printf '%s\t%s\t%s\n' "$root" "viewport-$w" "$raw" >>"$RUN/results"
  done
}

: >"$RUN/results"
ab "$S16" open about:blank >/dev/null || { echo "repro: browser (16 px root) did not open"; exit 2; }
measure "$S16" 16 390 767 768 1440 || { echo "repro: measuring at the 16 px root failed"; exit 2; }
ab "$S20" --profile "$PROFILE20" open about:blank >/dev/null || { echo "repro: browser (20 px root) did not open"; exit 2; }
measure "$S20" 20 390 959 960 1440 || { echo "repro: measuring at the 20 px root failed"; exit 2; }

node - "$RUN/results" <<'NODE'
const fs = require('node:fs');
const lines = fs.readFileSync(process.argv[2], 'utf8').trim().split('\n');
let bad = 0, broken = 0, checked = 0;
const summary = {};
for (const line of lines) {
  const [root, where, raw] = line.split('\t');
  let v;
  try { v = JSON.parse(raw); if (typeof v === 'string') v = JSON.parse(v); } catch { console.log(`repro: ${root} px root, ${where}: unreadable result`); broken++; continue; }
  for (const m of v) {
    if (m.error) { console.log(`repro: ${root} px root, ${where}: ${m.error}`); broken++; continue; }
    if (m.rem !== Number(root)) { console.log(`repro: ${root} px root asked, ${m.rem} px found (${where})`); broken++; continue; }
    if (m.asked !== undefined && m.width !== m.asked) { console.log(`repro: the iframe kept a stale width (${m.width} for ${m.asked})`); broken++; continue; }
    checked++;
    const key = `${root} px root, want ${m.want} px`;
    summary[key] ??= { widths: 0, gaps: new Set(), off: 0, from: Infinity, to: 0 };
    const s = summary[key];
    s.widths++; s.gaps.add(m.gap); s.from = Math.min(s.from, m.width); s.to = Math.max(s.to, m.width);
    if (m.off) { s.off++; bad++; }
    if (m.rowOff.length) { console.log(`BUG: the job list's own row spacing moved at ${m.width} px (${root} px root): ${m.rowOff.join(', ')} px, want ${m.rowWant} px`); bad++; }
  }
}
for (const [k, s] of Object.entries(summary)) {
  console.log(`${k}: ${s.widths} widths from ${s.from} to ${s.to} px, measured ${[...s.gaps].join(' / ')} px, ${s.off} off`);
}
if (broken) process.exit(2);
if (checked === 0) { console.log('repro: nothing measured'); process.exit(2); }
if (bad) {
  console.log(`BUG: the space under the job list misses the section rule or the row spacing at ${bad} measurement(s): the last row's bottom padding adds to the section's own space`);
  process.exit(1);
}
console.log("ok: every width holds the section rule under the job list, and the list keeps its 1.25rem row spacing");
NODE
