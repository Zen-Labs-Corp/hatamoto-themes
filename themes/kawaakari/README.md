# Kawaakari

A docs-first theme with a three-column reader, quick search, callouts, copyable code and light and dark modes.

![Kawaakari](assets/screenshot.png)

A theme for [Hatamoto](https://hatamoto.dev), built for docs sites.

## Install

From the registry: **Theme > Themes > Available themes**, then **Install**, **Preview**
and **Activate**. From a terminal on the server:

```sh
hatamoto package install kawaakari-<version>.hmp
hatamoto theme activate kawaakari
```

Layouts and sections the theme does not ship come from the built-in theme, so every
page keeps rendering.

## Settings

**Theme > Themes > Kawaakari > Settings**:

| Setting | Default | What it does |
| --- | --- | --- |
| Colour mode | `light` | what a first visit shows: `light`, `dark` or `auto` (follows the system); visitors can still switch |
| Spacing | `comfortable` | `compact` tightens the space between sections |

Colours, fonts and corners follow **Theme > Colours and fonts**.

## Develop

From the root of the `hatamoto-themes` repository:

```sh
scripts/dev-site.sh docs themes/kawaakari --serve   # a seeded local site with this theme, live reload
scripts/check.sh themes/kawaakari                            # the full check: package, render, browser, screenshot
```

`dev/` is not part of the package.

## License

Apache-2.0, see [LICENSE](LICENSE).
