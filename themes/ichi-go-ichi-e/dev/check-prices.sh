#!/usr/bin/env bash
# Dev only. Checks the price the theme prints against the cart plugin's rule: a
# variant sells at its own price when the key is set (0 is free), else at the
# product's price; "from" shows only when those prices differ. Boots the retail
# seed plus five priced products through a temporary dev/seed.json (deleted on
# exit), then reads the product page and the category page card of each.
# Usage: bash themes/ichi-go-ichi-e/dev/check-prices.sh   (from the repo root)
set -euo pipefail
root=$(git rev-parse --show-toplevel)
cd "$root"
seed=themes/ichi-go-ichi-e/dev/seed.json
log=$(mktemp)
cat=$(mktemp)
SRV=""
cleanup() {
  if [ -n "$SRV" ]; then kill "$SRV" 2>/dev/null || true; wait "$SRV" 2>/dev/null || true; fi
  rm -f "$root/$seed" "$log" "$cat"
}
trap cleanup EXIT
python3 - "$seed" <<'PY'
import json, sys
s = json.load(open('site-types/retail/seed.json'))
s['categories'].append({'slug': 'price-test', 'name': 'Price test'})
def v(key, price=None):
    d = {'key': key, 'label': key.upper()}
    if price is not None: d['price'] = price
    return d
cases = {
    'p-base-diff': (20, [v('a', 25), v('b', 25), v('c', 30)]),
    'p-same': (20, [v('a', 25), v('b', 25)]),
    'p-zero-base': (0, [v('a', 5), v('b', 10)]),
    'p-free-variant': (20, [v('a'), v('b', 0)]),
    'p-plain': (20, []),
}
for slug, (base, variants) in cases.items():
    attrs = {'price': base, 'summary': slug}
    if variants: attrs['variants'] = variants
    s['entries']['product'].append({'name': slug, 'slug': slug, 'days_ago': 0, 'category_slug': 'price-test', 'description': slug, 'attributes': attrs})
json.dump(s, open(sys.argv[1], 'w'))
PY
scripts/dev-site.sh retail themes/ichi-go-ichi-e --serve >"$log" 2>&1 &
SRV=$!
# dev-site prints its address once the site answers; more lines follow, so the pipe closes.
base=$(timeout 300 tail -n +1 -F "$log" | sed -n 's/^dev-site: \(http:[^ ]*\) .*/\1/p;/^dev-site: Ctrl-C/q' | head -1) || true
[ -n "$base" ] || { cat "$log" >&2; echo "check-prices: site did not start" >&2; exit 2; }
curl -fs "$base/category/price-test" >"$cat"
fail=0
expect() { # slug text
  local got
  got=$(curl -fs "$base/products/$1" | python3 -c 'import re,sys;h=sys.stdin.read();m=re.search(r"<p class=\"ig-price[^>]*>(.*?)</p>",h,re.S);print(re.sub(r"\s+"," ",re.sub(r"<[^>]+>"," ",m.group(1))).strip() if m else "NONE")')
  [ "$got" = "$2" ] || { echo "FAIL page $1: want '$2', got '$got'"; fail=1; }
  got=$(python3 - "$1" "$cat" <<'PY'
import re, sys
h = open(sys.argv[2]).read()
i = h.find('/products/%s"' % sys.argv[1])
m = re.search(r'<p class="ig-price[^>]*>(.*?)</p>', h[i:], re.S) if i >= 0 else None
print(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', m.group(1))).strip() if m else 'NONE')
PY
)
  [ "$got" = "$2" ] || { echo "FAIL card $1: want '$2', got '$got'"; fail=1; }
}
expect p-base-diff "from 25"
expect p-same "25"
expect p-zero-base "from 5"
expect p-free-variant "from 0"
expect p-plain "20"
[ $fail = 0 ] && echo "check-prices: OK"
exit $fail
