Development files, never packaged.

- `brief.md`: the design brief this theme was built from (site type, vibe,
  references, palette, fonts, must-haves).
- `seed.json` (optional): replaces `site-types/<type>/seed.json` for this theme
  in `scripts/dev-site.sh`. Same format, see `site-types/README.md`.
- `site-type`: one line, the site type the theme is checked against
  (`business`, `blog`, `portfolio`, `docs`, `landing`, `restaurant`, `hotel`, `publisher`, `realty`, `studio`, `retail`).

## Shot scripts (not run by check.sh)

Start a site first: `scripts/dev-site.sh retail themes/ichi-go-ichi-e --serve`.

- `node themes/ichi-go-ichi-e/dev/shoot-dark.mjs <base> <outdir>`: every retail seed page in dark mode, 1440 and 390 wide.
- `bash themes/ichi-go-ichi-e/dev/check-classes.sh`: fails when the CSS, templates, fixture or shot scripts use a `cart-*` class that is not in the cart plugin's contract, or a template names a `plugin_cart_*` function. Needs no site.
- `node themes/ichi-go-ichi-e/dev/shoot-cart.mjs <base> <outdir>`: `cart-fixture.html` (the cart plugin's markup, from its goldens) inside seed pages, light and dark, 1440 and 390 wide; checks focus rings and overflow. Ids: `buy-basic`, `buy-specs`, `buy-steps`, `buy-opt`, `buy-alert`, `lines`, `lines-code`, `lines-empty`, `notice`, `checkout`, `checkout-pickup`, `checkout-region`, `checkout-email`, `checkout-postcode`, `pay`, `pay-restart`, `order`, `order-address`, `order-pending`, `order-dl`, `withdraw`, `collection`, `gift-card`, `lookup`, `account`, `badge-*`. The 0.2 to 0.4 ids are the contract's section 30 samples, hosted in existing seed pages. `AXE_JS=<path to axe.min.js>` (any axe-core 4.x) adds an axe run that fails on critical or serious violations. `ONLY=id,id` shoots just those ids.
- `node themes/ichi-go-ichi-e/dev/check-filter.mjs <base>`: the phone filter sheet with its script: focus moves in, Tab never reaches the page behind, Escape closes and returns focus to the Filter button; also the no-script fallback.
- `node themes/ichi-go-ichi-e/dev/check-drawer.mjs <base>`: the cart drawer with the cart plugin stubbed (its stylesheet link and `/p/cart/summary`): header count, modal dialog, focus kept inside, Escape returns focus to the opener (also from the phone menu), text only, the only request is `GET /p/cart/summary`, fallback to `/cart` when it fails, nothing without the plugin or without scripts. `AXE_JS=<path to axe.min.js>` adds an axe run on the open drawer.
- `node themes/ichi-go-ichi-e/dev/check-header.mjs <base> [outdir]`: gives the phone header a 33 character name and a header button, then fails when the menu, search, mode toggle or button leave the screen at 390 or 320 wide (writes header shots). Also fails when a pinned buy bar covers the open menu sheet on a product page.
- `bash themes/ichi-go-ichi-e/dev/shoot-kit.sh [--serve]`: the retail seed with a kit-shaped home page (split hero, `product_grid`, `category_tiles`, `contact_info`), the `shop_line` and `product_note` settings, extra shots (search, delivery, about, faq, sorted shop, shop page 2) and a zero-price product, through a temporary `dev/seed.json` that is deleted on exit.
- `bash themes/ichi-go-ichi-e/dev/check-prices.sh`: boots the retail seed plus five priced products (variants, zero base, free variant) and fails when the printed price disagrees with the cart plugin's rule. Needs `HATAMOTO_BIN`.
