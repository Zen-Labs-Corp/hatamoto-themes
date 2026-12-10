# Ichi-go Ichi-e

A catalogue-first, photo-led theme for small independent shops.

![Ichi-go Ichi-e](assets/screenshot.png)

A theme for [Hatamoto](https://hatamoto.dev), built for the retail site type: a shop of up to a few
hundred products. It is photo-led, with warm paper and terracotta colours in light and dark, Young
Serif headings and DM Sans text (both self-hosted, OFL-1.1). It never needs the cart plugin: it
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

## Develop

From the root of the `hatamoto-themes` repository:

```sh
scripts/dev-site.sh retail themes/ichi-go-ichi-e --serve   # a seeded local site with this theme, live reload
scripts/check.sh themes/ichi-go-ichi-e                      # the full check: package, render, browser, screenshot
```

`dev/` is not part of the package.

## License

Apache-2.0, see [LICENSE](LICENSE).
