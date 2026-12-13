#!/usr/bin/env bash
# What a screen reader hears of each numbered step, read from Chrome's
# accessibility tree.
#
# Builds the current source into a temporary folder (never dist/, which the
# suite owns), serves it on 127.0.0.1, and on every built page that holds a
# step (`li[data-part="step"]`) reads the tree with `agent-browser snapshot`.
# For each step, the heading of its list item (the one whose name is the step
# heading's text) must:
#   - start with "Step N", N being the step's place in its list, as the pages
#     point back to it ("(step 4)") and as the visible number shows it;
#   - read like the text: the name equals the heading's text, so no word is
#     glued to the number ("Step 4:The") in either (Chrome adds a space to the
#     name after a positioned span, so a glued text can still be named well);
# and the list item must not hear the number a second time, as a bare "N"
# outside the heading.
#
# Exit 1 when any step misses one; 0 when every step holds; 2 when the repro
# could not run. Needs agent-browser, python3, node and the repository's
# node_modules. Run from anywhere with bash: bash .claude/repro/<this file>
set -uo pipefail
REPO=$(cd "$(dirname "$0")" && git rev-parse --show-toplevel) || exit 2
command -v agent-browser >/dev/null || { echo "repro: agent-browser is not installed"; exit 2; }
command -v python3 >/dev/null || { echo "repro: python3 is not installed"; exit 2; }
command -v node >/dev/null || { echo "repro: node is not installed"; exit 2; }
RUN=$(mktemp -d) || exit 2
OUT="$RUN/site"
S="repro-stepnumbers-$$"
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

# Every built page with a step, as an address: ./about/index.html -> /about/
(cd "$OUT" && grep -rl --include=index.html 'data-part="step"' . | sed -e 's|^\.||' -e 's|index\.html$||' | sort) >"$RUN/pages"
[ -s "$RUN/pages" ] || { echo "repro: no built page holds a step"; exit 2; }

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

# Each step's place in its list, its visible number and its heading's text,
# read from the page itself.
STEPS_JS=$(cat <<'JS'
JSON.stringify(Array.from(document.querySelectorAll('li[data-part="step"]')).map((li) => {
  const list = Array.from(li.parentElement.children).filter((c) => c.matches('li[data-part="step"]'));
  const heading = li.querySelector('h3');
  return {
    n: list.indexOf(li) + 1,
    shown: (li.querySelector('.step-number')?.textContent ?? '').trim(),
    text: heading?.textContent ?? '',
  };
}))
JS
)

ab open about:blank >/dev/null || { echo "repro: browser did not open"; exit 2; }
i=0
while IFS= read -r page; do
  i=$((i + 1))
  ab open "$URL$page" >/dev/null || { echo "repro: $page did not open"; exit 2; }
  ab eval "$STEPS_JS" >"$RUN/steps-$i.json" || { echo "repro: reading the steps of $page failed"; exit 2; }
  ab snapshot >"$RUN/tree-$i.txt" || { echo "repro: reading the tree of $page failed"; exit 2; }
  printf '%s\t%s\n' "$i" "$page" >>"$RUN/index"
done <"$RUN/pages"

node - "$RUN" <<'NODE'
const fs = require('node:fs');
const path = require('node:path');
const run = process.argv[2];
const strip = (s) => s.replace(/\s+/g, '');
// The tree's name drops a no-break space ("choose 2&nbsp;MB." is named
// "choose 2MB."), so the text it is compared with drops it too.
const NBSP = String.fromCharCode(160);
const spoken = (s) => s.split(NBSP).join('').replace(/\s+/g, ' ').trim();
let bad = 0, broken = 0, checked = 0;

for (const line of fs.readFileSync(path.join(run, 'index'), 'utf8').trim().split('\n')) {
  const [i, page] = line.split('\t');
  let steps;
  try {
    steps = JSON.parse(fs.readFileSync(path.join(run, `steps-${i}.json`), 'utf8'));
    if (typeof steps === 'string') steps = JSON.parse(steps);
  } catch { console.log(`repro: ${page}: unreadable steps`); broken++; continue; }

  // The tree, one node a line: its depth (indent), and its role and name.
  const tree = fs.readFileSync(path.join(run, `tree-${i}.txt`), 'utf8').split('\n')
    .filter((l) => /^\s*- /.test(l))
    .map((l) => {
      const indent = l.match(/^\s*/)[0].length;
      const body = l.trim().slice(2);
      const role = body.match(/^[A-Za-z]+/)?.[0] ?? '';
      const quoted = body.match(/^[A-Za-z]+ "((?:[^"\\]|\\.)*)"/);
      const after = body.match(/^[A-Za-z]+(?: \[[^\]]*\])?: (.*)$/);
      const name = quoted ? quoted[1].replace(/\\(.)/g, '$1') : after ? after[1] : '';
      return { indent, role, name, level: body.match(/\blevel=(\d+)/)?.[1] };
    });
  const headings = tree.map((node, at) => ({ ...node, at })).filter((n) => n.role === 'heading' && n.level === '3');

  let from = 0;
  const heard = [];
  for (const step of steps) {
    if (step.shown && step.shown !== String(step.n)) { console.log(`repro: ${page} step ${step.n} shows "${step.shown}"`); broken++; continue; }
    // The step's heading in the tree: the next level-3 heading whose name holds
    // the heading's text, or is held by it (a part of it hidden from the tree).
    const want = strip(step.text);
    const found = headings.find((h) => h.at >= from && want && (strip(h.name).includes(want) || want.includes(strip(h.name))) && strip(h.name));
    if (!found) { console.log(`repro: ${page} step ${step.n}: no level-3 heading in the tree for "${spoken(step.text)}"`); broken++; continue; }
    from = found.at + 1;
    checked++;

    // Its list item: the nearest node above it at a lower depth.
    let item = found.at - 1;
    while (item >= 0 && tree[item].indent >= found.indent) item--;
    const problems = [];
    if (!new RegExp(`^step\\s+${step.n}(?!\\d)`, 'i').test(found.name)) problems.push('the heading does not start with its number');
    if (strip(found.name) === want && spoken(found.name) !== spoken(step.text)) problems.push(`the heading's name and its text part the words differently (text "${spoken(step.text)}"), so one of them runs two words together`);
    if (item >= 0 && tree[item].role === 'listitem') {
      // The heading and its own children are skipped; any other node of the
      // item that is just the number is heard a second time.
      let end = found.at + 1;
      while (end < tree.length && tree[end].indent > found.indent) end++;
      for (let k = item + 1; k < tree.length && tree[k].indent > tree[item].indent; k++) {
        if (k >= found.at && k < end) continue;
        if (tree[k].name.trim() === String(step.n)) problems.push(`the item also holds a bare "${step.n}" (${tree[k].role})`);
      }
    } else problems.push('the heading is not inside a list item');
    heard.push(`  step ${step.n}: "${found.name}"${problems.length ? `  <- ${problems.join('; ')}` : ''}`);
    if (problems.length) bad++;
  }
  console.log(`${page}: ${steps.length} steps`);
  for (const h of heard) console.log(h);
}

if (broken) process.exit(2);
if (checked === 0) { console.log('repro: nothing measured'); process.exit(2); }
if (bad) {
  console.log(`BUG: ${bad} of ${checked} steps are not heard as "Step N" once, in their heading, so a pointer such as "(step 4)" has nothing a screen reader announces to match`);
  process.exit(1);
}
console.log(`ok: every one of the ${checked} steps is heard as "Step N" in its heading, once`);
NODE
