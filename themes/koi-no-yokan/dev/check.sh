#!/usr/bin/env bash
# dev/check.sh [SHOTS_DIR] - koi-no-yokan's own checks, run by scripts/check.sh after the generic run:
#   1. theme CSS uses var(--kn-accent) (the brand clamped for AA), never var(--hm-primary) outside kn-tokens.css
#   2. two band sites (dark seed, light seed; both with the site type's brand colour) and dev/shoot-band.mjs on them
#      (SKIP_H1=1: the h1 count stays in the manual run, see dev/README.md)
set -euo pipefail
root=$(git rev-parse --show-toplevel); cd "$root"
t=themes/koi-no-yokan out=${1:-build/shots/koi-no-yokan-band}
if grep -n 'var(--hm-primary)' $t/assets/band.css $t/assets/css/*.css | grep -v '/kn-tokens.css:'; then
  echo "dev/check: use var(--kn-accent) for brand text and fills (AA on any owner colour)" >&2; exit 1
fi
echo "ok   accent token"
g=$t/assets/css/koi-no-yokan-gallery.css
if ! grep -q 'hm-section:has(> \.cg\[data-cg-mode\]) { padding-block: 0; }' $g || ! grep -q 'last-child > \.cg\[data-cg-mode\]) + \.kn-footer { margin-block-start: 0; }' $g || ! grep -q ':is(h1, h2) {' $g; then
  echo "dev/check: a section around a dark gallery has no block padding and the footer after it no gap, and .cg h2 is styled like h1 (no light band, find heading)" >&2; exit 1
fi
echo "ok   gallery sections flush"
export HATAMOTO_BIN=${HATAMOTO_BIN:-$(scripts/hatamoto-bin.sh)}
w=$(mktemp -d); pids=()
stop() { for p in "${pids[@]}"; do kill "$p" 2>/dev/null || true; done; wait 2>/dev/null || true; rm -rf "$w"; }
trap stop EXIT
OUT=$w/dark.json bash $t/dev/band-seed.sh >/dev/null
OUT=$w/light.json bash $t/dev/band-seed.sh --light >/dev/null
for m in dark light; do DEV_SITE_SEED=$w/$m.json scripts/dev-site.sh band $t --serve >"$w/$m.log" 2>&1 & pids+=($!); done
# base <mode> <pid>: wait for the site's base URL line (printed once the theme is active)
base() {
  local b
  for _ in $(seq 300); do
    b=$(grep -o 'dev-site: http://127\.0\.0\.1:[0-9]*' "$w/$1.log" | head -1 | cut -d' ' -f2) || true
    [ -n "$b" ] && { echo "$b"; return 0; }
    kill -0 "$2" 2>/dev/null || break
    sleep 1
  done
  cat "$w/$1.log" >&2; return 1
}
dark=$(base dark "${pids[0]}"); light=$(base light "${pids[1]}")
SKIP_H1=1 node $t/dev/shoot-band.mjs "$dark" "$out" "$light"
echo "ok   band pages (light and dark, tour window)"
