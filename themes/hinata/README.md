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

Colours, fonts and corners follow **Theme > Colours and fonts**. In dark mode the accent
lightens so text on it keeps its contrast.

## What it ships

Hinata is a listings theme with a realty variant. The base is neutral (a card, a price, a
ruled ledger of facts, a results page with a map slot); the realty variant adds the facts a
home needs (bedrooms, tenure, council tax, energy rating, floor plans). It needs a Hatamoto
that supports `ref` in templates (core v1.5.6 or later).

**Layouts owned:** `base`, `archive-listing` (search results), `single-listing`,
`archive-agent`, `single-agent`, `archive-area`, `single-area`, `404`. Everything else
(pages, posts, forms) comes from the built-in theme, restyled with paper and ink.

**Sections:**

| Section | Props |
| --- | --- |
| `search_hero` | `headline`, `lede`, `image`, `imageAlt`, `action`, `buyLabel`, `rentLabel`, `areaLabel`, `maxLabel` |
| `featured_entries` | `heading`, `schema` (default `listing`), `attr` (default `featured`), `limit`, `linkText`, `linkUrl` |
| `valuation_band` | `heading`, `text`, `ctaLabel`, `ctaUrl` |
| `reviews_band` | `score`, `count`, `source`, `quotes` (`text`, `name`) |

## Partials for later kits

A kit that adds another listing type can reuse these. Each is a `define` in `partials/`:

| Template | Dot |
| --- | --- |
| `hin-listing-card` | `dict "Item" <related item> "Cur" <currency symbol> "Variant" <listing_variant>` |
| `hin-listing-facts` | `dict "A" <attrs> "Mode" "line" or "ledger" "Variant" <listing_variant> "Cur" <currency symbol>` |
| `hin-listing-enquiry` | the layout root |
| `hin-listing-filter-rail` | `dict "Root" <layout root> "Action" <results url> "Areas" <area items>` |

`hin-listing-facts` picks the facts block named by the variant: `listing-facts-<variant>.html`
defines `hin-listing-facts-<variant>`. `auto` chooses `home` when the entry has bedrooms,
tenure, property type or an energy rating, and otherwise prints only its key features. To add
a variant, add `partials/listing-facts-<name>.html` with the matching `define`.

## Plugin slots

On a listing the theme asks the site for three blocks and never defines them; a plugin that
provides them shows them, and without one the space stays empty:

- `listing_map` with `mode: entry` (the map on a listing) and `mode: results` (the map next to
  the search results; the List and Map switch only appears when it is there)
- `payment_estimate` (a monthly cost box under the facts)

## The enquiry form

The enquiry block shows the agent, Call and Email (on phones they sit in a bar at the
bottom), and a Request a viewing button with the form when the form is loaded for the
listing. Core loads a form only when the page references it, so the block shows the form
only if a form with the **Enquiry form slug** (default `listing-enquiry`) is referenced by
the listing, for example `[form slug="listing-enquiry"]` in its description. Without it the
block offers Call and Email.

## Fonts

Mona Sans and Spectral, both SIL Open Font License 1.1, self-hosted from
`assets/fonts/` with their licence texts.

## Develop

From the root of the `hatamoto-themes` repository:

```sh
scripts/dev-site.sh realty themes/hinata --serve   # a seeded local site with this theme, live reload
scripts/check.sh themes/hinata                     # the full check: package, render, browser, screenshot
```

`dev/` is not part of the package.

## License

Apache-2.0, see [LICENSE](LICENSE).
