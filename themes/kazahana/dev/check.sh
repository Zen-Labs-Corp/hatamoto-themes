#!/usr/bin/env bash
# dev/check.sh [SHOTS_DIR] - kazahana's own checks, run by scripts/check.sh after the seed run:
# the courses site type on a throwaway site, then dev/test-courses-ux.mjs against it.
set -euo pipefail
root=$(git rev-parse --show-toplevel); cd "$root"
export HATAMOTO_BIN=${HATAMOTO_BIN:-$(scripts/hatamoto-bin.sh)}
w=$(mktemp -d); pid=""
stop() { [ -n "$pid" ] && kill "$pid" 2>/dev/null; wait 2>/dev/null || true; rm -rf "$w"; }
trap stop EXIT
themes/kazahana/dev/courses-site.sh --serve >"$w/log" 2>&1 & pid=$!
base=""
for _ in $(seq 120); do
  base=$(grep -m1 -o 'dev-site: http://127\.0\.0\.1:[0-9]*' "$w/log" 2>/dev/null | cut -d' ' -f2) && [ -n "$base" ] && break
  kill -0 "$pid" 2>/dev/null || break
  sleep 1
done
[ -n "$base" ] || { cat "$w/log" >&2; exit 1; }
node themes/kazahana/dev/test-courses-ux.mjs "$base"
