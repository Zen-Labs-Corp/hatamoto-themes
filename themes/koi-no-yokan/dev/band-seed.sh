#!/usr/bin/env bash
# Builds the band dev seed: site-types/band/seed.json + dev/band-events.json (calendar-event schema and 13 shows)
# + 110 generated far shows (more than 100 upcoming, for the tour window) + the theme in dark (or light with --light;
# both keep the site type's brand colour, the theme clamps it for AA) + an allowed Spotify player on Salt Year. Prints the output path.
# Use: DEV_SITE_SEED=build/band-seed.json scripts/dev-site.sh band themes/koi-no-yokan
set -euo pipefail
root=$(git rev-parse --show-toplevel)
out=${OUT:-$root/build/band-seed.json}
mode=dark
[ "${1:-}" = --light ] && mode=light
mkdir -p "$(dirname "$out")"
jq --slurpfile ev "$root/themes/koi-no-yokan/dev/band-events.json" --arg mode "$mode" '
  .schemas += $ev[0].schemas | .entries += $ev[0].entries
  | .entries["calendar-event"] += [range(0;110) | {slug: "far-hall-\(.+1)", name: "Pale Harbour Club at Far Hall \(.+1)", days_ago: 30,
      excerpt: "Autumn tour date.", attributes: {start_at: "{{date:+\(70+.)}}T20:00:00Z", venue_name: "Far Hall \(.+1)",
      venue_city: "Farport", lineup: ["Pale Harbour Club"], ticket_url: "https://tickets.example.com/far-hall-\(.+1)", ticket_availability: "on_sale"}}]
  | .theme_settings = {"koi-no-yokan": {"color_mode": $mode}}
  | (.entries.release[] | select(.slug=="salt-year") | .attributes.player_url) = "https://open.spotify.com/embed/album/0PHCdemoSaltYear0000000"' \
  "$root/site-types/band/seed.json" > "$out"
echo "$out"
