# Hinata

Paper and ink listings theme: search hero, listing cards with status slips, ruled fact ledgers, results with a map slot, agent and area pages. Light and dark.

![Hinata](assets/screenshot.png)

A theme for [Hatamoto](https://hatamoto.dev), built for realty sites.

## Install

From the registry: **Theme > Themes > Available themes**, then **Install**, **Preview**
and **Activate**. From a terminal on the server:

```sh
hatamoto package install hinata-<version>.hmp
hatamoto theme activate hinata
```

Layouts and sections the theme does not ship come from the built-in theme, so every
page keeps rendering.

## Settings

**Theme > Themes > Hinata > Settings**:

| Setting | Default | What it does |
| --- | --- | --- |
| Colour mode | `light` | what a first visit shows: `light`, `dark` or `auto` (follows the system); visitors can still switch |
| Spacing | `comfortable` | `compact` tightens the space between sections |
| Listing layout | `auto` | which facts a listing shows; `auto` picks `home` when the entry has bedrooms, tenure, property type or energy rating |
| Currency symbol | `£` | printed before every price |
| Enquiry form slug | `listing-enquiry` | the form the enquiry block asks the site to show |
| Search results page | `/properties` | where the search hero submits |

Colours, fonts and corners follow **Theme > Colours and fonts**.

## Develop

From the root of the `hatamoto-themes` repository:

```sh
scripts/dev-site.sh realty themes/hinata --serve   # a seeded local site with this theme, live reload
scripts/check.sh themes/hinata                            # the full check: package, render, browser, screenshot
```

`dev/` is not part of the package.

## License

Apache-2.0, see [LICENSE](LICENSE).
