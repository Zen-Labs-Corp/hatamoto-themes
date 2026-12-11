# Ichi-go Ichi-e

A catalogue-first, photo-led theme for small independent shops.

![Ichi-go Ichi-e](assets/screenshot.png)

A theme for [Hatamoto](https://hatamoto.dev), built for the retail site type: a shop of up to a few
hundred products. It is photo-led, with warm paper and terracotta colours in light and dark, Libre Caslon
Display headings and Instrument Sans text (all self-hosted, OFL-1.1). It never needs the cart plugin: it
styles the plugin's pages when the plugin is installed and stays quiet when it is not.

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
| Colour mode | `light` | what a first visit shows: `light`, `dark` or `auto` (follows the system); visitors can still switch |
| Spacing | `comfortable` | `compact` tightens the space between sections |
| Currency symbol | `£` | printed before every price; set it to the currency chosen in the cart |

Colours, fonts and corners follow **Theme > Colours and fonts**.

## What it styles

- **Shop:** the product archive at `/shop`, category archives and product search results, as one
  card grid. A card shows the photo, name and price: "from" the lowest variant price when variant
  prices differ, and the compare-at price struck through.
- **Product page:** photos you swipe (no script), breadcrumb, title, price and summary, then the
  cart plugin's buy box, then the details. A product with no buy box leaves no gap.
- **Cart plugin pages:** the buy box, cart, checkout, payment, order and withdrawal pages, and the
  test-mode banner, in light and dark. The theme styles the plugin's `cart-*` class names and
  works without the plugin. The buy box's own price line is hidden because the theme prints the
  price above it.
- **Home and information pages:** the built-in sections, the builder's query loop (an Instagram
  strip) and the core contact form (a newsletter) are styled. Pages made of sections get their
  title as a visually hidden `h1` when no hero supplies one.
- **Availability badges:** cards ask the cart plugin for a `cart_availability` section, by product
  URL. "Sold out" and "Only N left" show once the plugin provides that section; until then
  cards print nothing extra.

## Sections

| Section | Props |
| --- | --- |
| `product_grid` | `anchor` (an element id, for menu links such as `/#new-in`), `heading`, `linkLabel`, `linkUrl`, `term` (a category slug; empty means every product), `order` (`newest` or `manual`; manual needs a term), `limit` (1 to 24, default 8). Shows nothing when there are no products. |
| `category_tiles` | `heading`. One tile per category, with the photo of its first product. Shows nothing without categories. |

## Credits

Libre Caslon Display, Libre Caslon Text and Instrument Sans, all SIL OFL-1.1, self-hosted (`assets/fonts/*/LICENSE.txt`).

## Develop

From the root of the `hatamoto-themes` repository:

```sh
scripts/dev-site.sh retail themes/ichi-go-ichi-e --serve   # a seeded local site with this theme, live reload
scripts/check.sh themes/ichi-go-ichi-e                      # the full check: package, render, browser, screenshot
```

`dev/` is not part of the package.

## License

Apache-2.0, see [LICENSE](LICENSE).
