# Yuugen

A calm theme for boutique hotels of 10 to 60 rooms: photo hero with a booking bar, room cards and pages, offers, good-to-know facts and a white footer.

![Yuugen](assets/screenshot.png)

A theme for [Hatamoto](https://hatamoto.dev), built for hotel sites.

## Install

From the registry: **Theme > Themes > Available themes**, then **Install**, **Preview**
and **Activate**. From a terminal on the server:

```sh
hatamoto package install yuugen-<version>.hmp
hatamoto theme activate yuugen
```

Layouts and sections the theme does not ship come from the built-in theme, so every
page keeps rendering.

## What it styles

- A photo hero on the home page with a booking bar under it. With the booking plugin
  installed the bar carries its search form; without it the bar shows your phone and
  email on one plain line.
- Room cards, the room page (gallery, facts, amenities, from-price) and the rooms list.
- Offers: list, cards and the offer page (image, summary, validity).
- The booking, my-booking and online check-in pages of the booking plugin (steps, rate
  rows, summary, forms, confirmation, QR block), plus the sections of the built-in theme
  restyled to match: good-to-know facts, reviews, FAQ, contact, call to action.
- A no-JS mobile menu, a light and dark mode toggle, a white footer with a visit block, a 404 page.

## Settings

**Theme > Themes > Yuugen > Settings**:

| Key | Values | Default | What it does |
| --- | --- | --- | --- |
| `color_mode` | `light`, `dark`, `auto` | `light` | what a first visit shows; `auto` follows the system; visitors can still switch |
| `density` | `comfortable`, `compact` | `comfortable` | `compact` tightens the space between sections |
| `hero_scrim` | 0 to 60 | `35` | how much the hero photo is darkened behind the headline, in percent |
| `show_booking_bar` | `true`, `false` | `true` | the booking bar on the home, room and offer pages |

Colours, fonts and corners follow **Theme > Colours and fonts**.

## Contrast

The accent `#12507a` on white is 8.56:1 and `#7fb6dd` on `#0e1013` (dark mode) is 8.74:1,
both above the WCAG AA minimum of 4.5:1 for normal text (and AAA at 7:1).

## Develop

From the root of the `hatamoto-themes` repository:

```sh
scripts/dev-site.sh hotel themes/yuugen --serve   # a seeded local site with this theme, live reload
scripts/check.sh themes/yuugen                    # the full check: package, render, browser, screenshot

# with the site above running:
node themes/yuugen/dev/shoot-dark.mjs http://127.0.0.1:<port> build/shots/yuugen-dark   # dark shots of every seed page
node themes/yuugen/dev/shoot-stay.mjs http://127.0.0.1:<port> build/shots/yuugen-stay   # booking and check-in fixture
```

`dev/` is not part of the package.

## License

Apache-2.0, see [LICENSE](LICENSE).
