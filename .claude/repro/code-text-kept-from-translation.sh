#!/usr/bin/env bash
# Whether Chrome's page translation would rewrite code and keyboard text.
#
# Builds the current source into a temporary folder (never dist/, which the
# suite owns), serves it on 127.0.0.1, and on every built page reads, in
# Chrome, each `code`, `kbd`, `samp` and `pre` element's `translate` property:
# true means Chrome's "Translate this page" rewrites its words.
#
# Every such element must read false (kept from translation), except a menu
# path of Chrome's own, which must read true: a reader's Chrome shows its own
# settings in their language, while the extension's menus are in English only.
#
# Exit 1 when any element is open to translation, or Chrome's own path is
# kept; 0 when every element holds; 2 when the repro could not run. Needs
# agent-browser, python3, node and the repository's node_modules. Run from
# anywhere with bash: bash .claude/repro/<this file>
set -uo pipefail
REPO=$(cd "$(dirname "$0")" && git rev-parse --show-toplevel) || exit 2
command -v agent-browser >/dev/null || { echo "repro: agent-browser is not installed"; exit 2; }
command -v python3 >/dev/null || { echo "repro: python3 is not installed"; exit 2; }
command -v node >/dev/null || { echo "repro: node is not installed"; exit 2; }
RUN=$(mktemp -d) || exit 2
OUT="$RUN/site"
S="repro-codetext-$$"
SRV=""

# agent-browser with a time ceiling per call (seconds in AB_TIMEOUT, default 45).
ab() {
  perl -e 'alarm shift; exec @ARGV or exit 2' "${AB_TIMEOUT:-45}" agent-browser --session "$S" "$@"
}

cleanup() {
  ab close >/dev/null 2>&1
  [ -n "$SRV" ] && { kill "$SRV" 2>/dev/null; wait "$SRV" 2>/dev/null; }
  rm -rf "$RUN"
}
trap cleanup EXIT

(cd "$REPO" && npx astro build --outDir "$OUT" >"$RUN/build.log" 2>&1) || { echo "repro: build failed"; tail -20 "$RUN/build.log"; exit 2; }
[ -f "$OUT/index.html" ] || { echo "repro: no index.html built"; exit 2; }

# Every built page, as an address: ./about/index.html -> /about/, ./404.html -> /404.html
(cd "$OUT" && find . -name '*.html' | sed -e 's|^\.||' -e 's|index\.html$||' | sort) >"$RUN/pages"
[ -s "$RUN/pages" ] || { echo "repro: no page built"; exit 2; }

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
URL="http://127.0.0.1:$PORT"

# Each code-like element: its tag, its text and Chrome's own translate property.
READ_JS=$(cat <<'JS'
JSON.stringify(Array.from(document.querySelectorAll('code, kbd, samp, pre')).map((el) => ({
  tag: el.localName,
  text: (el.textContent ?? '').replace(/\s+/g, ' ').trim(),
  translate: el.translate,
})))
JS
)

ab open about:blank >/dev/null || { echo "repro: browser did not open"; exit 2; }
i=0
while IFS= read -r page; do
  i=$((i + 1))
  ab open "$URL$page" >/dev/null || { echo "repro: $page did not open"; exit 2; }
  ab eval "$READ_JS" >"$RUN/read-$i.json" || { echo "repro: reading $page failed"; exit 2; }
  printf '%s\t%s\n' "$i" "$page" >>"$RUN/index"
done <"$RUN/pages"

node - "$RUN" <<'NODE'
const fs = require('node:fs');
const path = require('node:path');
const run = process.argv[2];
// Chrome's own menu path in the copied policy: Chrome shows it in the reader's language.
const CHROME_OWN = new Set(['Chrome settings → AI → On-device AI']);
let open = 0, kept = 0, chromeKept = 0, chromeOpen = 0, broken = 0;

for (const line of fs.readFileSync(path.join(run, 'index'), 'utf8').trim().split('\n')) {
  const [i, page] = line.split('\t');
  let found;
  try {
    found = JSON.parse(fs.readFileSync(path.join(run, `read-${i}.json`), 'utf8'));
    if (typeof found === 'string') found = JSON.parse(found);
  } catch { console.log(`repro: ${page}: unreadable result`); broken++; continue; }
  if (!Array.isArray(found)) { console.log(`repro: ${page}: not a list`); broken++; continue; }
  if (found.length === 0) continue;
  const bad = [];
  for (const el of found) {
    if (typeof el.translate !== 'boolean') { console.log(`repro: ${page}: <${el.tag}> has no translate property`); broken++; continue; }
    if (CHROME_OWN.has(el.text)) {
      if (el.translate) chromeOpen++;
      else { chromeKept++; bad.push(`  <${el.tag}>${el.text}  <- Chrome's own path is kept from translation`); }
    } else if (el.translate) { open++; bad.push(`  <${el.tag}>${el.text}  <- open to translation`); }
    else kept++;
  }
  const mine = found.filter((el) => !CHROME_OWN.has(el.text));
  console.log(`${page}: ${mine.filter((el) => el.translate === false).length} of ${mine.length} kept`);
  for (const b of bad) console.log(b);
}

if (broken) process.exit(2);
const total = open + kept;
if (total === 0) { console.log('repro: nothing measured'); process.exit(2); }
if (chromeOpen + chromeKept === 0) { console.log("repro: Chrome's own menu path is not on any page"); process.exit(2); }
if (open || chromeKept) {
  console.log(`BUG: ${open} of ${total} code and keyboard elements are open to Chrome's page translation${chromeKept ? `, and Chrome's own menu path is kept (${chromeKept})` : ''}`);
  process.exit(1);
}
console.log(`ok: all ${total} code and keyboard elements are kept from translation; Chrome's own menu path stays translatable (${chromeOpen})`);
NODE
