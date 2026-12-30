#!/usr/bin/env bash
# dev/check.sh [SHOTS_DIR] - kyouka-suigetsu's own checks, run by scripts/check.sh after the saas run:
# the conference site type (with the event seed filter) and shoot-conference.mjs, light and dark, 1440 and 390,
# the plugin fixtures injected (agenda break links, CFP sections) and the same pages with JavaScript off.
set -euo pipefail
root=$(git rev-parse --show-toplevel); cd "$root"
node themes/kyouka-suigetsu/dev/check-a11y.mjs
t=themes/kyouka-suigetsu out=${1:-build/shots/kyouka-suigetsu-dev}
export HATAMOTO_BIN=${HATAMOTO_BIN:-$(scripts/hatamoto-bin.sh)}
w=$(mktemp -d); pid=""
stop() { [ -n "$pid" ] && kill "$pid" 2>/dev/null; wait 2>/dev/null || true; rm -rf "$w"; }
trap stop EXIT
jq -f $t/dev/conference-event.jq site-types/conference/seed.json >"$w/conf.json"
DEV_SITE_SEED=$w/conf.json scripts/dev-site.sh conference $t --serve >"$w/log" 2>&1 & pid=$!
base=$(timeout 600 tail -n +1 -f "$w/log" --pid=$pid 2>/dev/null | grep -m1 -o 'dev-site: http://127\.0\.0\.1:[0-9]*' | cut -d' ' -f2) || true
[ -n "$base" ] || { cat "$w/log" >&2; exit 1; }
node $t/dev/shoot-conference.mjs "$base" "$out/fx"
node $t/dev/shoot-conference.mjs "$base" "$out/nojs" --no-js
echo "ok   conference fixtures"
