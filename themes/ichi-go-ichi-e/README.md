# Ichi-go Ichi-e

A catalogue-first, photo-led theme for small independent shops.

![Ichi-go Ichi-e](assets/screenshot.png)

A theme for [Hatamoto](https://hatamoto.dev), built for the retail site type: a shop of up to a few
hundred products. It is photo-led, on warm paper with one brown accent, with Libre Caslon Display
headings, Libre Caslon Text italic notes and Instrument Sans text (all self-hosted, OFL-1.1). It never
needs the cart plugin: it styles the plugin's pages when the plugin is installed and stays quiet when it
is not.

## Install

From the registry: **Theme > Themes > Available themes**, then **Install**, **Preview**
and **Activate**. From a terminal on the server:

```sh
hatamoto package install ichi-go-ichi-e-<version>.hmp
hatamoto theme activate ichi-go-ichi-e
```

Layouts and sections the theme does not ship come from the built-in theme, so every
page keeps rendering.

## Settings

**Theme > Themes > Ichi-go Ichi-e > Settings**:

| Setting | Default | What it does |
| --- | --- | --- |
| Colour mode | `light` | what a first visit shows: `light`, `dark` or `auto` (follows the system); visitors can still switch. Dark is off by default |
| Spacing | `comfortable` | `compact` tightens the space between sections |
| Currency symbol | `£` | printed before every price; set it to the currency chosen in the cart |
| Shop line | empty | the line above the header, parts separated by ` · `, for example `Free UK delivery over £50 · Collect in shop`. Phones show the first part. Empty: opening hours and street from the site settings |
| Delivery note on product pages | empty | a short line about posting, collecting and returns, shown under "Delivery and returns" on every product page. Empty hides it |
| Show “Powered by Hatamoto CMS” | on | the link to hatamoto.dev after the copyright in the footer |

Colours, fonts and corners follow **Theme > Colours and fonts**; the accent is the primary colour.

## Photos

Every product photo is shown in a 4:5 portrait frame on a paper-2 well, cropped to fill, with square
corners and no shadow. Shoot or crop to 4:5 (for example 1600 x 2000 px) and a mixed set of photos
still looks like one shelf.

- The first photo shows the product on its own. The second shows it in use.
- Category and shopfront photos are 4:5 as well; the home statement photo is 5:4 on a desktop and 4:5 on a phone.
- A product with no photo shows the empty well, so the grid keeps its rhythm.

## What it styles

- **Shop:** the product archive at `/shop` and category archives. The head prints the category index
  with counts; a filter rail (a sheet on phones, no script) lists the categories and offers a sort
  order (newest, price, name). Search shows product cards, then any page hits. A card shows the photo,
  name and price ticket: "from" the lowest variant price when variant prices differ, and the
  compare-at price struck through.
- **Product page:** photos in a stack on a desktop and a swipe row with a counter on a phone, title,
  price ticket and summary, then the cart plugin's buy box, which on a phone is pinned to the bottom
  of the first screen and settles into the page once you scroll past the summary. Below: Details, Facts (the cart's spec table), Delivery and returns (the setting above),
  and "Goes with" from the same category. A product with no buy box leaves no gap.
- **Cart plugin pages:** the buy box, cart, checkout, payment, order and withdrawal pages, and the
  test-mode banner, in light and dark. The theme styles the plugin's `cart-*` class names and
  works without the plugin. The buy box's own price line is hidden because the theme prints the
  price above it. Also styled: option groups, price pairs and the back-in-stock form, the discount
  code and gift card box on the cart page, email, reminder tick and postcode at checkout, the
  collection filter, sort and pager, the order timeline and downloads, the order lookup, the gift
  card balance page and the account orders.
- **Home and information pages:** the built-in sections are styled: a `hero` with layout `split`
  is the home statement, `contact_info` is the visit block, `faq` is an accordion. A page that is in
  the footer menu gets that menu as a help menu beside the text. Pages made of sections get their
  title as a visually hidden `h1` when no hero supplies one.
- **Cart drawer:** with the cart plugin 0.2 or later, the header Cart link shows the item count and
  opens a side panel with the lines, the subtotal, "Check out" and "View cart". It only reads the
  plugin's summary and changes nothing in the cart. Without scripts or with an older plugin the link
  opens the cart page; on phones a cart button joins the header when the header menu links the cart.
- **Availability badges:** cards ask the cart plugin for a `cart_availability` section, by product
  URL. "Sold out" and "Only N left" show once the plugin provides that section; until then
  cards print nothing extra.

Layout changes at 1080 px (the filter rail becomes a sheet, the menu becomes a sheet) and at 760 px
(one column, buy bar, swipe gallery).

## Answers to the design questions

- The header count is filled by a script from the cart plugin's summary, because a number cannot be printed on a cached page.
- The dated delivery promise on the product page is hidden until the cart exposes a cut-off time and working days.
- The label stays "Cart", to match the plugin's pages.
- Dark mode stays as a setting, off by default, with a warm palette that meets AA contrast.

Not built yet (the cart plugin prints no markup for it): a delivery estimate on the cart page, a
checkout steps bar, a free-delivery bar, thumbnails and quantity buttons in the drawer, facet counts
and colour swatches on collections, a gift card designer, account tabs, and "open today" in the hours
(pages are cached, so hours print as plain text).

## Plugins

The theme calls no plugin function. It calls one partial, with an empty fallback in
`partials/plugin-fallbacks.html`, so pages render cleanly when the plugin is not installed:

| Partial | From |
| --- | --- |
| `plugin/ratings/form` | ratings: the star form under the details on product pages |

The form shows when `product` is among the ratings plugin's entity types (the plugin's default is `post`).

## Sections

| Section | Props |
| --- | --- |
| `product_grid` | `anchor` (an element id, for menu links such as `/#new-in`), `heading`, `linkLabel`, `linkUrl`, `term` (a category slug; empty means every product), `order` (`newest` or `manual`; manual needs a term), `limit` (1 to 24, default 8). Shows nothing when there are no products. |
| `category_tiles` | `heading`, `image` and `imageAlt` (an optional 4:5 photo). The categories as one sentence with counts, each category's description under it. Shows nothing without categories. |

## Credits

Libre Caslon Display, Libre Caslon Text and Instrument Sans, each by their Project Authors, all SIL OFL-1.1, self-hosted (`assets/fonts/*/LICENSE.txt`). The sample photos in the screenshot are generated patterns, not photographs.

## Develop

From the root of the `hatamoto-themes` repository:

```sh
scripts/dev-site.sh retail themes/ichi-go-ichi-e --serve   # a seeded local site with this theme, live reload
scripts/check.sh themes/ichi-go-ichi-e                      # the full check: package, render, browser, screenshot
```

`dev/` is not part of the package.

## License

Apache-2.0, see [LICENSE](LICENSE).
