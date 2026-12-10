#!/usr/bin/env bash
# Dev only. Shoots the retail site type with the theme's own product_grid and
# category_tiles sections on the home page (the retail kit uses them), plus a
# product with a zero price and no photo. Writes a temporary dev/seed.json, which
# dev-site.sh prefers over the site type's seed, and deletes it on exit.
# Usage: bash themes/ichi-go-ichi-e/dev/shoot-kit.sh [--serve]   (from the repo root)
set -euo pipefail
root=$(git rev-parse --show-toplevel)
cd "$root"
seed=themes/ichi-go-ichi-e/dev/seed.json
trap 'rm -f "$root/$seed"' EXIT
python3 - "$seed" <<'PY'
import json, sys
s = json.load(open('site-types/retail/seed.json'))
home = next(p for p in s['pages'] if p.get('home'))
blocks = home['sections'] if 'sections' in home else None
if blocks is None:
    raise SystemExit('shoot-kit: no home sections in the retail seed')
for b in blocks:
    if b.get('id') == 'new-in':
        b.clear(); b.update({'type': 'product_grid', 'id': 'new', 'content': {'anchor': 'new-in', 'heading': 'New in', 'linkLabel': 'Shop all', 'linkUrl': '/shop'}})
    elif b.get('id') == 'categories':
        b.clear(); b.update({'type': 'category_tiles', 'id': 'categories', 'content': {'heading': 'Shop by category'}})
# a grid on an unknown category must print nothing
blocks.append({'type': 'product_grid', 'id': 'unknown', 'content': {'heading': 'Nothing here', 'term': 'no-such-category'}})
s['entries']['product'].append({'name': 'Bare product', 'slug': 'bare-product', 'days_ago': 0, 'category_slug': 'gifts', 'description': 'No price, no photo.', 'attributes': {'price': 0}})
json.dump(s, open(sys.argv[1], 'w'))
PY
args=(--shots build/shots/ichi-go-ichi-e-kit)
[ "${1:-}" = --serve ] && args=(--serve)
scripts/dev-site.sh retail themes/ichi-go-ichi-e "${args[@]}"
