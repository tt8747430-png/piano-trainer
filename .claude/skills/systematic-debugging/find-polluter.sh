#!/usr/bin/env bash
set -euo pipefail

usage() {
  cat <<'USAGE'
Usage: find-polluter.sh <path the tests should not leave> <test glob> [--clean]

Bisects the test files matching the glob (a git pathspec glob, ** included) to the one
that leaves the path behind. Each round runs half of the remaining files together with
vitest, so n files take about log2(n) runs instead of n.

  --clean   remove the path after a round that made it, so the search can go on.
            Without it the search stops at the first half that leaves the path, and
            says which files it holds.

Example: find-polluter.sh .tmp-audio 'src/**/*.test.ts' --clean
USAGE
}

[ $# -ge 2 ] || { usage; exit 2; }
target="$1"
pattern="$2"
clean="${3:-}"

if [ -e "$target" ]; then
  echo "$target is there before any test runs; remove it first." >&2
  exit 2
fi

mapfile -t files < <(git ls-files --cached --others --exclude-standard -- ":(glob)$pattern" | sort)
[ ${#files[@]} -gt 0 ] || { echo "No test files match $pattern"; exit 2; }
echo "Bisecting ${#files[@]} test files for the one that leaves $target"

pollutes() {
  npx vitest run --reporter=dot "$@" >/dev/null 2>&1 || true
  if [ -e "$target" ]; then
    if [ "$clean" = "--clean" ]; then rm -rf -- "$target"; fi
    return 0
  fi
  return 1
}

if ! pollutes "${files[@]}"; then
  echo "No polluter: all ${#files[@]} files together leave nothing at $target."
  exit 0
fi
if [ "$clean" != "--clean" ]; then
  echo "All ${#files[@]} files together leave $target; rerun with --clean to narrow it down."
  exit 1
fi

round=0
while [ ${#files[@]} -gt 1 ]; do
  round=$((round + 1))
  half=$(( ${#files[@]} / 2 ))
  first=("${files[@]:0:half}")
  second=("${files[@]:half}")
  echo "[round $round] ${#files[@]} files left; running ${#first[@]}"
  if pollutes "${first[@]}"; then
    files=("${first[@]}")
  elif pollutes "${second[@]}"; then
    files=("${second[@]}")
  else
    echo "Neither half alone leaves $target: it takes two files together. Candidates:"
    printf '  %s\n' "${files[@]}"
    exit 1
  fi
done

echo "Polluter: ${files[0]}"
echo "  npx vitest run ${files[0]}"
exit 1
