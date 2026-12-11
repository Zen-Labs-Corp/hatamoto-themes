#!/usr/bin/env bash
# Dev only. Fails when the theme styles or the fixture prints a cart-* class that is not
# in the cart plugin's contract (CONTRACT.md §§ 16.3 and 30.2, cart 0.4), or when a
# template names a plugin_cart_* function (a parse error on sites without the cart plugin).
# Needs no site. Usage: bash themes/ichi-go-ichi-e/dev/check-classes.sh
set -euo pipefail
cd "$(dirname "$0")/.."
allowed="cart cart-buy cart-buy__price cart-buy__variants cart-buy__stock cart-buy__qty cart-buy__add cart-buy__incart cart-buy__rule
cart-lines cart-line cart-line__qty cart-summary cart-gap cart-note cart-methods cart-method cart-ticks cart-total cart-pay cart-order
cart-steps cart-step cart-withdraw cart-notice cart-testmode cart-pickup cart-badge cart-button cart-specs cart-specs__row cart-region cart-flag
cart-opt cart-opt__group cart-opt__value cart-pairs cart-filter cart-sort cart-pager cart-code cart-code__applied cart-email cart-lookup
cart-postcode cart-remind cart-alert cart-dl cart-gc cart-gc__balance cart-account"
allowed=$(tr -s ' \n' '\n\n' <<<"$allowed")
used=$( { grep -rhoE '\.cart-[a-z0-9_]+(__[a-z0-9]+)?' assets layouts partials sections dev/*.mjs dev/cart-fixture.html | sed 's/^\.//' || true
          grep -rhoE 'class="[^"]*"' layouts partials sections dev/cart-fixture.html | grep -oE '(^|[ "])cart-[a-z0-9_]+(__[a-z0-9]+)?' | tr -d ' "' || true
          grep -rhoE "classList\.[a-z]+\([^)]*cart-[a-z0-9_]+" assets/js 2>/dev/null | grep -oE 'cart-[a-z0-9_]+(__[a-z0-9]+)?' || true; } | sort -u )
bad=0
for c in $used; do
  grep -qxF -- "$c" <<<"$allowed" || { echo "not in the contract: $c"; bad=1; }
done
if grep -rn 'plugin_cart' layouts partials sections; then echo "plugin_cart_* named in a template"; bad=1; fi
for h in "## Sections" "## Credits" "## Develop" "## License"; do
  grep -qxF -- "$h" README.md || { echo "README.md lost its \"$h\" section"; bad=1; }
done
[ "$bad" = 0 ] && echo "check-classes: OK ($(wc -w <<<"$used") names)"
exit "$bad"
