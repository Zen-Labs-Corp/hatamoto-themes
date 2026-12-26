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
  email on one plain line. A `booking_search` block on the home page moves into the bar.
- Room cards, the room page (gallery, facts, amenities, the price from the stay-booking plugin) and the rooms list.
- Homes: a room with `stay_kind` set to `entire_place` gets the home page (facts row from `max_adults`, `max_children`, `bedrooms`, `bathrooms`, `pets` and `pets_note`, a dates button, `location` as a map link, `registration_number`), home cards, and a homes grid that fills every row. Rooms without it look as before. The `entry_list` section is the built-in one plus a branch for lists of homes; copy it again when the built-in section changes.
- Offers: list, cards and the offer page (image, summary, validity, and a Book this offer
  button when the offer has a rate code).
- The pages of the stay-booking plugin (search, rooms, rates and extras, guest details,
  payment, confirmation, my booking, notices) in the theme's column with the same side
  margins on phones, and the online check-in pages (steps, forms, QR block), plus the sections of the built-in theme
  restyled to match: good-to-know facts, reviews, FAQ, contact, call to action.
- A no-JS mobile menu, a light and dark mode toggle, a white footer with a visit block, a 404 page.

## Tours

Yuugen also lays out a tours site (the `tour` and `guide` types of the tours kit), next to the hotel pages.

- **Tour page** (`/tours/<slug>`): gallery, title, hook (`summary`), a fact strip, story (`body`), `highlights`,
  numbered route stops (`itinerary`), `included`, `not_included`, `what_to_bring`, `accessibility`, the
  `meeting_point` (name, address, directions as text, no map link) and the tour's `guides`. The fact strip
  shows `languages`, `tourist_type` ("Good for"), the meeting point name, and `duration`, `distance`,
  `group_max`, `ages`, `refund_rule` when a tour has them; a fact that is not set is not printed.
- **Booking panel**: beside the story (sticky on wide screens) with the "From" price from `price_from`. It shows the
  page body of the tour, so drop the event-tickets **Book a time** widget (or **Weekly times**) on the tour's
  page in the builder and it lands in the panel. Without a page body the panel shows your phone and email. On
  phones a bottom bar with the price links to the panel.
- **Next times and weekly times** come from the widgets (builder content), not from the theme layouts: a theme
  cannot read the plugin's data.
- **Lists**: `/tours` shows tour cards (photo, short line, "From" price), `/guides` guide cards; a guide page shows
  photo, role, bio, languages, specialties and the guide's tours.
- **Home sections** `tour_cards` and `guide_cards`, like `room_cards`; they render nothing when the site has no tours or guides.
- **Home bar**: a home page that has tours and no `booking_search` block shows no hotel booking bar.
- **Setting** `licence_line`: one line under the copyright in the footer, for example a tour operator licence number; empty shows nothing.

## Sections

Two sections the Page Builder does not have, for the home page bands:

- `room_cards`: photo cards for your published rooms (size, beds, view, and the price when the stay-booking plugin is installed), with a
  kicker, heading, intro, an optional link to all rooms and a limit (default 6).
- `offer_cards`: the same for your published offers (summary, validity dates), limit default 4.

Use them for the rooms and offers bands of the home page, in place of the built-in features
section, which cannot show photos. The seed in `dev/seed.json` does. A section renders nothing
when the site has no rooms or offers, so it is safe to leave on any page.

## Settings

**Theme > Themes > Yuugen > Settings**:

| Key | Values | Default | What it does |
| --- | --- | --- | --- |
| `color_mode` | `light`, `dark`, `auto` | `light` | what a first visit shows; `auto` follows the system; visitors can still switch |
| `density` | `comfortable`, `compact` | `comfortable` | `compact` tightens the space between sections |
| `hero_scrim` | 0 to 60 | `35` | how much the hero photo is darkened behind the headline, in percent |
| `show_booking_bar` | `true`, `false` | `true` | the booking bar on the home, room and offer pages |
| `show_credit` | `true`, `false` | `true` | the “Powered by Hatamoto CMS” link to hatamoto.dev after the copyright in the footer |
| `licence_line` | text | empty | one line under the copyright in the footer, for example a licence number |
| `page_title_h1` | `true`, `false` | `false` | pages without a hero: the first text block's headline (or the page name) becomes the page's one `<h1>` |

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
node themes/yuugen/dev/shoot-stay.mjs http://127.0.0.1:<port> build/shots/yuugen-stay   # the booking plugin's sections (markup copied from the plugin, invented content) and the check-in fixture
```

`dev/` is not part of the package.

## License

Apache-2.0, see [LICENSE](LICENSE).
