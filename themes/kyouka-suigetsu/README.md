# Kyouka Suigetsu

A product-marketing theme for software sites: app buttons in the header, pricing cards with a no-JS period switch and compare table, a date-first changelog, feature and customer pages.

![Kyouka Suigetsu](assets/screenshot.png)

A theme for [Hatamoto](https://hatamoto.dev), built for landing sites.

## Install

From the registry: **Theme > Themes > Available themes**, then **Install**, **Preview**
and **Activate**. From a terminal on the server:

```sh
hatamoto package install kyouka-suigetsu-<version>.hmp
hatamoto theme activate kyouka-suigetsu
```

Layouts and sections the theme does not ship come from the built-in theme, so every
page keeps rendering.

## Settings

**Theme > Themes > Kyouka Suigetsu > Settings**:

| Setting | Default | What it does |
| --- | --- | --- |
| Colour mode | `light` | what a first visit shows: `light`, `dark` or `auto` (follows the system); visitors can still switch |
| Spacing | `comfortable` | `compact` tightens the space between sections |
| Show “Powered by Hatamoto CMS” | on | the link to hatamoto.dev after the copyright in the footer |

Colours, fonts and corners follow **Theme > Colours and fonts**.

## Develop

From the root of the `hatamoto-themes` repository:

```sh
scripts/dev-site.sh landing themes/kyouka-suigetsu --serve   # a seeded local site with this theme, live reload
scripts/check.sh themes/kyouka-suigetsu                            # the full check: package, render, browser, screenshot
```

`dev/` is not part of the package.

## License

Apache-2.0, see [LICENSE](LICENSE).
