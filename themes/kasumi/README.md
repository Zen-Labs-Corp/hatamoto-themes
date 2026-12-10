# Kasumi

Photo-led, calm and bold theme for yoga, pilates and boutique fitness studios: timetable, classes, team and pricing, ready for class booking.

![Kasumi](assets/screenshot.png)

A theme for [Hatamoto](https://hatamoto.dev), built for studio sites.

## Install

From the registry: **Theme > Themes > Available themes**, then **Install**, **Preview**
and **Activate**. From a terminal on the server:

```sh
hatamoto package install kasumi-<version>.hmp
hatamoto theme activate kasumi
```

Layouts and sections the theme does not ship come from the built-in theme, so every
page keeps rendering.

## Settings

**Theme > Themes > Kasumi > Settings**:

| Setting | Default | What it does |
| --- | --- | --- |
| Colour mode | `light` | what a first visit shows: `light`, `dark` or `auto` (follows the system); visitors can still switch |
| Spacing | `comfortable` | `compact` tightens the space between sections |

Colours, fonts and corners follow **Theme > Colours and fonts**.

## Develop

From the root of the `hatamoto-themes` repository:

```sh
scripts/dev-site.sh studio themes/kasumi --serve   # a seeded local site with this theme, live reload
scripts/check.sh themes/kasumi                            # the full check: package, render, browser, screenshot
```

`dev/` is not part of the package.

## License

Apache-2.0, see [LICENSE](LICENSE).
