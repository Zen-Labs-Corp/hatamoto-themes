# Itadakimasu

A type-led theme for independent restaurants, cafes and drinks makers: dated menus and pouring lists, booking, private dining, a shop, a club and gift cards.

![Itadakimasu](assets/screenshot.png)

A theme for [Hatamoto](https://hatamoto.dev), built for restaurant sites and, with its drinks-maker
pieces, for wineries, breweries and distilleries (the `winery` site type).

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
| Dated list style | `menu` | `menu` shows dishes with the price on the right; `list` is a compact list for drinks by the glass, on dated list pages and the booking plugin's menu board |
| Currency symbol | `£` | printed before shop prices (up to four characters); match the currency set in the cart |
| Footer note | empty | one line above the copyright, such as “Please enjoy responsibly. 18+”; empty prints nothing |

A drinks site sets Booking link to `/tastings` and Booking label to “Book a tasting”: the phone bar
and the header button then say so.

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
| `single-product`, `archive-product` | a product page (photos, price with the currency symbol, facts, the cart plugin's buy box when installed, more from the shop) and the `/shop` page (category links, product grid, pager) |
| `single-calendar-event` | an event of the event calendar: date and time, venue, description, the event's blocks and facts (price, tickets, lineup, attendance); no publish date |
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

## Age confirmation

When the owner turns on **Settings > Age confirmation**, the core form is shown over the page and
this theme styles it (`partials/age-gate.html`, `assets/css/itadakimasu-age.css`): a full-screen
panel with the site name, labelled date fields, a visible focus ring and a clear message for an
under-age date. It works without JavaScript; the page under it is inert until the form is passed,
and a valid date returns to the page that was asked for. The theme adds no field of its own.

## Drinks makers

- **Shop.** `/shop` and the product pages use `archive-product` and `single-product`; prices print
  with the Currency symbol setting. The cart plugin's buy box, cart, checkout and order pages are
  styled (`itadakimasu-cart.css`). Without the plugin the product page lists its facts instead.
- **Club.** The members plugin's pricing, sign-in, welcome and account sections are styled
  (`itadakimasu-club.css`), including the price per three months, the delivery choice, the age
  statement and the perks code.
- **Events.** The event-calendar and event-tickets widgets take the theme's colours and type (`itadakimasu-events.css`). Event pages use `single-calendar-event`. To sell tickets, open the event in the page builder and add the **Event details** and **Tickets** widgets (or add them once to a Single layout part); the theme shows them under the description in its own colours. A Ticket link set on the event shows as a Get tickets button.
- **Pouring list.** Set Dated list style to `list` for a compact list on dated list pages and the
  booking plugin's menu board.
- **Crumbs.** Entry pages link back to their parent page whatever its address is.
- **Partials.** `ita-product-card` (a card for one thing that is bought or poured: `Title`, `URL`,
  and optionally `Image`, `Facts`, `Price`, `Attrs`, `Symbol`, `H`, `Dispatch`) and `ita-price-tag`
  (the product price, "from" for variants, the old price struck through).
- Class and partial names stay drinks-neutral (`ita-card`, `ita-line`, `ita-facts`, `ita-chit`),
  and the footer, service line and sheet copy are settings or business data, not text in the
  templates.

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

`scripts/check.sh` also runs `dev/check.sh`: the winery site type with drinks settings, the plugin
fixtures (cart, club, events) in light and dark, and the age form with JavaScript off.

`dev/` is not part of the package.

## License

Apache-2.0, see [LICENSE](LICENSE).
