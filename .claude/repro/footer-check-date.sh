#!/usr/bin/env bash
# Footer check date against each page's first day.
#
# Exit 1 while some live page's footer ("pages checked on <time>") gives a day
# earlier than the day that page first existed: the registry's `published` for
# a job page, otherwise the day its page file was first committed. Exit 0 once
# none does; exit 2 when it could not run. Builds into a temporary folder, never
# into the suite's `dist/`.
#
# Ticket: .claude/bugs/footer-check-date-predates-pages-published-later.md
# On f005692 (2026-12-14) it failed on 5 of 9 live pages.
set -u
here=$(cd "$(dirname "$0")" && pwd) || exit 2
repo=$(git -C "$here" rev-parse --show-toplevel) || exit 2
out=$(mktemp -d) || exit 2
log=$(mktemp) || exit 2
trap 'rm -rf "$out" "$log"' EXIT
if ! (cd "$repo" && npx astro build --outDir "$out" >"$log" 2>&1); then
  echo "repro: the build failed:"
  tail -20 "$log"
  exit 2
fi

REPO="$repo" OUT="$out" node --input-type=module -e '
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const repo = process.env.REPO;
const out = process.env.OUT;
const { pages } = await import(pathToFileURL(join(repo, "src/config/pages.ts")).href);

function firstCommitDay(file) {
  const days = execFileSync("git", ["-C", repo, "log", "--diff-filter=A", "--format=%ad", "--date=short", "--", file], {
    encoding: "utf8",
  })
    .trim()
    .split("\n")
    .filter(Boolean);
  const first = days.at(-1);
  if (!first) {
    console.error(`repro: no commit adds ${file}`);
    process.exit(2);
  }
  return first;
}

let failures = 0;
let checked = 0;
for (const page of pages.filter((p) => p.status === "live")) {
  const html = join(out, page.path, "index.html");
  if (!existsSync(html)) {
    console.error(`repro: ${page.path} was not built`);
    process.exit(2);
  }
  const text = readFileSync(html, "utf8");
  const footer = text.slice(text.indexOf("<footer"));
  const match = /pages checked on\s*<time datetime="(\d{4}-\d{2}-\d{2})"/.exec(footer);
  if (!match) {
    console.error(`repro: no "pages checked on <time>" in the footer of ${page.path}`);
    process.exit(2);
  }
  const shown = match[1];
  const source = page.path === "/" ? "src/pages/index.astro" : `src/pages${page.path}index.astro`;
  const firstDay = page.published ?? firstCommitDay(source);
  const from = page.published ? "published" : "first committed";
  checked += 1;
  if (shown < firstDay) {
    failures += 1;
    console.log(`FAIL ${page.path}: footer says checked on ${shown}, but the page was ${from} on ${firstDay}`);
  } else {
    console.log(`ok   ${page.path}: footer ${shown}, ${from} ${firstDay}`);
  }
}
console.log(`${failures} of ${checked} live pages give a check day before the page existed`);
process.exit(failures > 0 ? 1 : 0);
'
