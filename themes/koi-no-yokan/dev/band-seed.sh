#!/usr/bin/env bash
# Builds the band dev seed: site-types/band/seed.json + dev/band-events.json (calendar-event schema and 12 shows)
# + the theme in dark (or light with --light, which also darkens the brand colour so white button text keeps AA) + an allowed Spotify player on Salt Year. Prints the output path.
# Use: DEV_SITE_SEED=build/band-seed.json scripts/dev-site.sh band themes/koi-no-yokan
set -euo pipefail
root=$(git rev-parse --show-toplevel)
out=${OUT:-$root/build/band-seed.json}
mode=dark
[ "${1:-}" = --light ] && mode=light
mkdir -p "$(dirname "$out")"
jq --slurpfile ev "$root/themes/koi-no-yokan/dev/band-events.json" --arg mode "$mode" '
  .schemas += $ev[0].schemas | .entries += $ev[0].entries
  | (if $mode == "light" then .site.colour = "#2b6a6e" else . end)
  | .theme_settings = {"koi-no-yokan": {"color_mode": $mode}}
  | (.entries.release[] | select(.slug=="salt-year") | .attributes.player_url) = "https://open.spotify.com/embed/album/0PHCdemoSaltYear0000000"' \
  "$root/site-types/band/seed.json" > "$out"
echo "$out"
