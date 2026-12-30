#!/usr/bin/env bash
# dev/check-h1.sh BASE PATH... - every page answers 200 and prints exactly one <h1> (no JavaScript).
set -euo pipefail
base=${1%/}; shift
bad=0
for p in "$@"; do
  body=$(curl -s -L -w '\n%{http_code}' "$base$p"); code=${body##*$'\n'}
  n=$(grep -o '<h1[ >]' <<<"$body" | wc -l)
  if [ "$code" != 200 ] || [ "$n" != 1 ]; then echo "h1 check: $p answered $code with $n h1" >&2; bad=1; fi
done
exit $bad
