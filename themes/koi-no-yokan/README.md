# Koi no yokan

Image-first theme for photographers and bands: full-bleed hero, justified photo grids, long story pages, light and dark colour modes and a dark private-gallery mode.

![Koi no yokan](assets/screenshot.png)

A theme for [Hatamoto](https://hatamoto.dev), built for photo sites.

## Install

From the registry: **Theme > Themes > Available themes**, then **Install**, **Preview**
and **Activate**. From a terminal on the server:

```sh
hatamoto package install koi-no-yokan-<version>.hmp
hatamoto theme activate koi-no-yokan
```

Layouts and sections the theme does not ship come from the built-in theme, so every
page keeps rendering.

## Settings

**Theme > Themes > Koi no yokan > Settings**:

| Setting | Default | What it does |
| --- | --- | --- |
| Colour mode | `light` | what a first visit shows: `light`, `dark` or `auto` (follows the system); visitors can still switch |
| Spacing | `comfortable` | `compact` tightens the space between sections |
| Show “Powered by Hatamoto CMS” | on | the link to hatamoto.dev after the copyright in the footer |

Colours, fonts and corners follow **Theme > Colours and fonts**.

## Develop

From the root of the `hatamoto-themes` repository:

```sh
scripts/dev-site.sh photo themes/koi-no-yokan --serve   # a seeded local site with this theme, live reload
scripts/check.sh themes/koi-no-yokan                            # the full check: package, render, browser, screenshot
```

`dev/` is not part of the package.

## License

Apache-2.0, see [LICENSE](LICENSE).
