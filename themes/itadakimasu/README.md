# Itadakimasu

A type-led theme for independent restaurants and cafes: dated menus, booking, private dining and gift cards.

![Itadakimasu](assets/screenshot.png)

A theme for [Hatamoto](https://hatamoto.dev), built for restaurant sites.

## Install

From the registry: **Theme > Themes > Available themes**, then **Install**, **Preview**
and **Activate**. From a terminal on the server:

```sh
hatamoto package install itadakimasu-<version>.hmp
hatamoto theme activate itadakimasu
```

Layouts and sections the theme does not ship come from the built-in theme, so every
page keeps rendering.

## What it looks like

Type first, no photo-led hero: Young Serif headings over EB Garamond text on warm
paper, one accent colour, flat and square (2 px corners, no shadows). Menus read like a
dated card, confirmations like a torn-off slip with scalloped edges. A thin service line
sits under the header, and on small screens a fixed bar offers Book, Menu and Call.
Everything works without JavaScript (the phone menu is a `<details>`, the bar is a row
of links); the only script is the small head script that applies the colour mode before
the page paints.

## Settings

**Theme > Themes > Itadakimasu > Settings**:

| Setting | Default | What it does |
| --- | --- | --- |
| Colour mode | `light` | what a first visit shows: `light`, `dark` or `auto` (follows the system); visitors can still switch |
| Palette | `rust` | `rust` or `claret`: preset accent and paper colours |
| Heading font | `display` | `display` is Young Serif, `text` sets headings in the body serif |
| Booking link | `/reserve` | where the Book buttons point when the header menu has no call-to-action item; empty removes the Book buttons. The default suits sites with the table-booking plugin (the restaurant kit installs it); on a site without it, clear this setting or point it at your own booking page, or the Book buttons lead to a 404 |
| Booking label | `Book a table` | the text of the Book buttons |
| Phone Book bar | on | the fixed Book, Menu and Call bar on small screens (never shown on booking pages) |
| Service line | empty | a short line under the header, such as today's service or a closure |
| Sold-out items | `strike` | `strike` crosses sold-out items through and says so in words, `hide` removes them |
| Visit page path | `/visit` | the page that also prints hours, address and directions |
| Show “Powered by Hatamoto CMS” | on | the link to hatamoto.dev after the copyright in the footer |

Colours, fonts and corners follow **Theme > Colours and fonts**; a primary colour set
there wins over the palette.

## Opening hours

The footer and the visit block read the business profile (**Settings > Business**): the
weekly table from `OpeningHours`, dated closures and changes from `SpecialHours`, and the
free-text hours note; the phone sheet and the service line print the hours note. A site without a business
profile falls back to the site's hours text and address, and the blocks print nothing
when neither is set. The theme does not work out "open now". `dev/business-hours.mjs`
proves the path against a dev site.

## Pages and sections

Layouts shipped: `base` and a small set of single pages. Everything else (home, pages,
archives, search, 404) comes from the built-in theme, skinned by the stylesheets.

| Layout | For |
| --- | --- |
| `single-table-booking-page` | the booking plugin's flow pages (reserve, details, confirmation, enquiry, gift cards): a title unless the first block is a hero, then the blocks; no date or author |
| `single-menu`, `single-experience`, `single-space` | entries with dated lines, experiences and private rooms: title, lede, picture, facts, lines, body, and the plugin's Book and Enquire buttons |

`single-menu.html` keeps the content type's name because the file name is dictated by
the schema; no other file or class name uses food words.

### The table-booking plugin

The plugin's listing sections (`booking_widget`, `menu_board`, `experience_cards`,
`space_cards`, `giftcard_cta`), its flow sections (`tb_slots`, `tb_details`,
`tb_confirmed`, `tb_manage`, `tb_enquiry`, `tb_enquiry_sent`, `tb_gift_buy`,
`tb_gift_thanks`, `tb_gift_balance`, `tb_gift_card`, `tb_notice`) and its `tb_book_button`
and `tb_enquire_button` sections are styled by `assets/css/itadakimasu-tb.css`. The theme
ships no section with those names, never names a plugin function, and a section whose
plugin is absent prints nothing and takes no room.

The `menu_board` section is styled against the plugin's real markup (`tb-tabs`, `tb-tab`,
`tb-chips`, `tb-panel`, `tb-sec`, `tb-item`, `tb-notice`) and the theme sets the plugin's
`--tb-radius`, `--tb-border`, `--tb-photo-radius`, `--tb-board-width` and
`--tb-board-padding` hooks. The other sections hang on the section wrapper
(`.hm-section--<type>`), on bare elements (`form`, `fieldset`, `input`, `select`,
`textarea`, `dl`) and on an assumed set of classes from the plugin's `tb-` prefix:
`tb-flow`, `tb-main`, `tb-aside`, `tb-steps`, `tb-q`, `tb-dates`, `tb-date`,
`tb-stepper`, `tb-seg`, `tb-times`, `tb-time`, `tb-form`, `tb-field`, `tb-field--full`,
`tb-check`, `tb-chit`, `tb-notes`, `tb-btn`, `tb-xrow`, `tb-space`, `tb-facts`,
`tb-giftcta`, `tb-amounts`, `tb-code`, `tb-bbox`, plus the contract's state classes
`tb-is-soldout` and `tb-is-held`. Full and held times, sold-out items and closed days
are always said in words as well as styled. `dev/tb-fixture.html` holds one example of
each piece (the menu board is a copy of the plugin's markup) and `dev/shoot-tb.mjs`
shoots them light and dark; when the plugin ships more of its sections, copy their
markup into the fixture and adjust the stylesheet.

## Hooks for the sibling wine theme

- `partials/age-gate.html` defines `age-gate`, called first in `<body>` by `base.html`.
  It is empty here, so a restaurant page prints nothing from it; a sibling theme fills
  it in.
- `partials/product-card.html` defines `ita-product-card`, a card for one thing that is
  bought or poured. It takes a dict: `Title`, `URL`, and optionally `Image`, `Facts` (a
  list of dicts with `Label` and `Value`) and `Price`. The restaurant pages do not use
  it.
- Class and partial names stay drinks-neutral (`ita-card`, `ita-line`, `ita-facts`,
  `ita-chit`), and the footer, service line and sheet copy are settings or business
  data, not text in the templates.

## Fonts

Self-hosted from `assets/fonts/`, each with its licence next to it:

| Font | Used for | Licence |
| --- | --- | --- |
| Young Serif | headings, prices on slips, big numerals | SIL Open Font License 1.1 |
| EB Garamond (roman and italic, variable weight) | text | SIL Open Font License 1.1 |

The arrow and tick marks are drawn from a system serif because the Latin subset of the
fonts does not include them. No image is shipped: boxes for missing pictures take the
paper tint.

## Develop

From the root of the `hatamoto-themes` repository:

```sh
scripts/dev-site.sh restaurant themes/itadakimasu --serve   # a seeded local site with this theme, live reload
scripts/check.sh themes/itadakimasu                            # the full check: package, render, browser, screenshot
```

`dev/` is not part of the package.

## License

Apache-2.0, see [LICENSE](LICENSE).
