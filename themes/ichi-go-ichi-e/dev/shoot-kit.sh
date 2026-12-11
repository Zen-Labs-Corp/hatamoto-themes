#!/usr/bin/env bash
# Dev only. Shoots the retail site type with a kit-shaped home page (split hero,
# the theme's own product_grid and category_tiles, contact_info), the shop_line and
# product_note settings, three facts on the tea towel, extra shots (search, delivery, about, faq, sorted shop,
# shop page 2) and a product with a zero price and no photo. Writes a temporary dev/seed.json, which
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
    elif b.get('id') == 'hero':
        b['content'].update({'layout': 'split', 'eyebrow': 'A shop on Harrow Lane',
                             'secondaryCta': 'Visit the shop', 'secondaryCtaUrl': '/visit'})
# the design has no reviews band and no closing call to action
home['sections'] = blocks = [b for b in blocks if b.get('id') != 'reviews' and b.get('type') != 'cta']
# a grid on an unknown category must print nothing
blocks.append({'type': 'product_grid', 'id': 'unknown', 'content': {'heading': 'Nothing here', 'term': 'no-such-category'}})
s['entries']['product'].append({'name': 'Bare product', 'slug': 'bare-product', 'days_ago': 0, 'category_slug': 'gifts', 'description': 'No price, no photo.', 'attributes': {'price': 0}})
towel = next(p for p in s['entries']['product'] if p['slug'] == 'waffle-tea-towel')
towel['attributes']['specs'] = [{'label': 'Size', 'value': '50 x 70 cm'}, {'label': 'Material', 'value': 'Cotton'}, {'label': 'Care', 'value': 'Wash at 40'}]
s['theme_settings'] = {'ichi-go-ichi-e': {
    'shop_line': 'Tuesday to Saturday, 10:00 to 18:00 · 14 Harrow Lane · Free UK delivery over £50 · Collect in shop, free',
    'product_note': 'Posted within two working days. Collect from the shop for free. 30 days to change your mind.'}}
s['shots'] += [{'name': 'search', 'path': '/search?q=linen'}, {'name': 'search-product', 'path': '/search?q=towel&type=product'},
               {'name': 'delivery', 'path': '/delivery-and-returns'}, {'name': 'about', 'path': '/about'},
               {'name': 'faq', 'path': '/faq'}, {'name': 'shop-sorted', 'path': '/shop?sort=price'},
               {'name': 'shop-page-2', 'path': '/shop?page=2'},
               {'name': 'shop-filter', 'path': '/shop#filter'},
               {'name': 'shop-sorted-2', 'path': '/shop?sort=price&page=2'}]
json.dump(s, open(sys.argv[1], 'w'))
PY
args=(--shots build/shots/ichi-go-ichi-e-kit)
[ "${1:-}" = --serve ] && args=(--serve)
scripts/dev-site.sh retail themes/ichi-go-ichi-e "${args[@]}"
