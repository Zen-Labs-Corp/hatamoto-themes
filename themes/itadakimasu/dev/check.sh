#!/usr/bin/env bash
# dev/check.sh [SHOTS_DIR] - itadakimasu's own checks, run by scripts/check.sh after the restaurant run:
#   1. dev/check-sections.sh; no theme `section-*` define and no plugin_* name in layouts/partials
#   2. the winery site type with drinks settings: every seed page (shoot.mjs) plus four events from dev/winery-event.jq, then dark shots, the plugin fixtures, the event pages and the age form with JavaScript off
set -euo pipefail
root=$(git rev-parse --show-toplevel); cd "$root"
t=themes/itadakimasu out=${1:-build/shots/itadakimasu-dev}
bash $t/dev/check-sections.sh
if grep -rnE 'define "section-|plugin_' $t/layouts $t/partials; then
  echo "dev/check: theme defines a section or names plugin internals" >&2; exit 1
fi
echo "ok   sections"
export HATAMOTO_BIN=${HATAMOTO_BIN:-$(scripts/hatamoto-bin.sh)}
w=$(mktemp -d); pid=""
stop() { [ -n "$pid" ] && kill "$pid" 2>/dev/null; wait 2>/dev/null || true; rm -rf "$w"; }
trap stop EXIT
jq -f $t/dev/winery-event.jq site-types/winery/seed.json | jq '.theme_settings = {"itadakimasu": {"booking_url": "/tastings", "book_label": "Book a tasting", "lines_style": "list", "footer_note": "Please enjoy responsibly. 18+"}}' >"$w/winery.json"
DEV_SITE_SEED=$w/winery.json scripts/dev-site.sh winery $t --shots "$out/winery" --serve >"$w/log" 2>&1 & pid=$!
# dev-site prints the base URL once shoot.mjs has passed
base=$(timeout 600 tail -n +1 -f "$w/log" --pid=$pid 2>/dev/null | grep -m1 -o 'dev-site: http://127\.0\.0\.1:[0-9]*' | cut -d' ' -f2) || true
[ -n "$base" ] || { cat "$w/log" >&2; exit 1; }
bash $t/dev/check-h1.sh "$base" / /tasting-notes /tastings /pouring /private-events /subscribe /cart /about /visit /trade /faq /terms /privacy
node $t/dev/shoot-dark.mjs "$base" "$out/winery-dark" "$w/winery.json"
node $t/dev/shoot-winery.mjs "$base" "$out/winery-fixtures"
node $t/dev/event-page.mjs "$base" "$out/winery-event"
# last: it leaves the age gate on
node $t/dev/age-gate.mjs "$base" "$w/winery.json" "$out/age"
echo "ok   winery site and age form"
