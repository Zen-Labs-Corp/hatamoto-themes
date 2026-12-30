#!/usr/bin/env bash
# Dev only. Fails when the product page loses the ratings form call, the empty fallback, or a
# template names a plugin_ratings_* function (a parse error on sites without the ratings plugin).
# Needs no site. Usage: bash themes/ichi-go-ichi-e/dev/check-ratings.sh
set -euo pipefail
cd "$(dirname "$0")/.."
bad=0
grep -qF '{{template "plugin/ratings/form" .}}' layouts/single-product.html || { echo "single-product.html does not place the ratings form"; bad=1; }
grep -qF '{{define "plugin/ratings/form"}}{{end}}' partials/plugin-fallbacks.html || { echo "no empty fallback for plugin/ratings/form"; bad=1; }
if grep -rn 'plugin_ratings' layouts partials sections; then echo "plugin_ratings_* named in a template"; bad=1; fi
[ "$bad" = 0 ] && echo "check-ratings: OK"
exit "$bad"
