# Ikigai

A neutral business starter theme that adapts to a migrated WordPress site: brand colours, fonts, four header layouts, 1 to 4 footer columns, optional blog sidebar and dark mode.

![Ikigai](assets/screenshot.png)

A theme for [Hatamoto](https://hatamoto.dev), built for business sites.

## Install

From the registry: **Theme > Themes > Available themes**, then **Install**, **Preview**
and **Activate**. From a terminal on the server:

```sh
hatamoto package install ikigai-<version>.hmp
hatamoto theme activate ikigai
```

Layouts and sections the theme does not ship come from the built-in theme, so every
page keeps rendering.

## What it is

A neutral business starter: white page, system fonts, one accent colour. It is meant
to look right on a fresh site and to approximate the layout of a migrated WordPress
site (Astra, GeneratePress, Kadence, Twenty-*) from its settings alone: brand
colours, fonts, header layout, footer columns and a blog sidebar. It also styles
imported WordPress block content (wide and full-width images, columns, tables,
galleries, buttons, quotes, cover and media-and-text blocks).

## Settings

**Theme > Themes > Ikigai > Settings**:

| Key | Type | Values | Default |
| --- | --- | --- | --- |
| `color_mode` | string | `light`, `dark`, `auto` | `light` |
| `header_layout` | string | `logo-left`, `centered`, `topbar`, `transparent` | `logo-left` |
| `footer_columns` | integer | 1 to 4 | `3` |
| `blog_sidebar` | boolean | `true`, `false` | `false` |
| `color_primary` | string | `#rrggbb` or empty | empty (theme default) |
| `color_accent` | string | `#rrggbb` or empty | empty |
| `color_text` | string | `#rrggbb` or empty | empty |
| `color_background` | string | `#rrggbb` or empty | empty |
| `color_header_bg` | string | `#rrggbb` or empty | empty |
| `color_footer_bg` | string | `#rrggbb` or empty | empty |
| `font_heading` | string | `system`, `inter`, `roboto`, `open-sans`, `lato`, `montserrat`, `poppins`, `source-sans-3`, `nunito`, `raleway`, `work-sans`, `merriweather`, `playfair-display`, `lora`, `libre-baskerville`, `bodoni-moda`, `instrument-sans` | `system` |
| `font_body` | string | same list | `system` |
| `container_width` | string | `narrow` (960 px), `normal` (1200 px), `wide` (1400 px) | `normal` |
| `button_radius` | string | `square`, `soft`, `round` | `soft` |
| `density` | string | `comfortable`, `compact` | `comfortable` |
| `palette` | string | `none`, `warm-neutral`, `dark-brass`, `sage` | `none` |
| `hero_image` | string | `landscape`, `portrait`, `backdrop` | `landscape` |
| `sticky_book` | boolean | `true`, `false` | `false` |
| `footer_hours` | boolean | `true`, `false` | `false` |
| `show_credit` | boolean | `true`, `false` | `true` |

### Colour mode

`color_mode` is what a first-time visitor sees; the header toggle still switches, and
the choice is remembered. It works without JavaScript too: `dark` renders dark and
`auto` follows the visitor's system.

### Colours

- An empty colour uses the theme default.
- `color_primary` and `color_accent` apply in light and dark mode. In dark mode the
  primary colour used as text (links, eyebrows) is lightened when it would be too dark
  to read.
- `color_text`, `color_background`, `color_header_bg` and `color_footer_bg` apply to
  light mode only; the dark palette is fixed.
- **Theme > Colours and fonts** (the owner's tokens) win over these settings.
- Text on the primary colour, the header and the footer switches between white and
  dark ink automatically (relative colour syntax, white in older browsers).
- The transparent header applies only over a page whose first section is a hero;
  elsewhere it is the normal header.

### Fonts

Sixteen families are bundled and self-hosted, all under the SIL Open Font License 1.1
(licence texts next to the files in `assets/fonts/`): Inter, Roboto, Open Sans, Lato,
Montserrat, Poppins, Source Sans 3, Nunito, Raleway, Work Sans, Merriweather,
Playfair Display, Lora, Libre Baskerville, Bodoni Moda and Instrument Sans. Only the selected fonts download.
`system` uses the visitor's system font and downloads nothing.

### Colour preset, hero photo, Book bar and footer hours

- `palette` sets a ready background, text, line and accent colour set (a warm
  neutral, dark with brass, or sage). Your own colour settings still win, colour by
  colour.
- `hero_image` places the first hero's photo beside the text (`landscape`, or a tall
  `portrait`) or behind it under a dark scrim (`backdrop`, pairs with the
  transparent header).
- `sticky_book` keeps a Book button in a bar at the bottom of phone screens. It
  appears only when a booking link exists.
- `footer_hours` shows the opening hours and address in the footer.
- `text_size` is `normal` or `large`: large raises the body and small text for easier
  reading.
- `notice_text` is a short line (up to 300 characters) shown on the contact, booking and
  form pages, for example where to get urgent help. Empty shows nothing.

## Booking businesses

The layouts `single-service`, `archive-service`, `single-team-member` and
`archive-team-member` apply to content types with the slugs `service` and
`team-member`: a price list grouped by category, a service page with time, price and
a Book button, a team grid, and a person page with role, specialities and working
days. With the service-booking plugin installed its menu, team grid and Book buttons
take over, and the pages of its booking flow (choosing a time, details, payment,
confirmation, changing or cancelling, gift vouchers) are styled and work without
JavaScript.

- The Book link comes from the site header button, else the booking
  address in **Settings > Business**.
- The footer hours come from **Settings > Business > Opening hours**.

Topics: the layouts `single-condition` and `archive-condition` apply to a content type
with the slug `condition`. Its attributes are `summary`, `image`, `symptoms`,
`how_we_help`, `treatments` and `practitioners` (entries of `service` and `team-member`,
by id or slug) and `urgent_care`. The page lists the treatments with time and price,
the people who see you, a Book button and a "when to get urgent care" box. Lists of
entries shown as cards and tables in content sections get the same look. A
`team-member` with `regulator`, `registration_number` and `register_url` shows a
registration line on its card and page.

Requires Hatamoto 1.5.5 or later (the `refs` template function); sites on an older
version keep ikigai 0.3.0.

## Develop

From the root of the `hatamoto-themes` repository:

```sh
scripts/dev-site.sh business themes/ikigai --serve   # a seeded local site with this theme, live reload
scripts/check.sh themes/ikigai                       # the full check: package, render, browser, screenshot
```

`dev/` is not part of the package. `dev/seed.json` is the business seed plus a header
menu with dropdowns, a footer menu with link groups and a post with imported WordPress
block markup. `dev/shoot-variants.mjs` applies every settings set in
`dev/variants.json` (header layouts, footer columns, sidebar, custom colours and
fonts, dark and auto mode, narrow and wide) to the running dev site, shoots it at
1440 and 390 and fails on layout, colour, font and contrast problems; see
`dev/README.md`:

```sh
node themes/ikigai/dev/shoot-variants.mjs http://127.0.0.1:<port> build/shots/ikigai-variants
```

The topic, fees, notice and plugin-form styles are shot on the clinic site type; see
`dev/README.md`, "Clinic shoot variant".

## License

Apache-2.0, see [LICENSE](LICENSE).
