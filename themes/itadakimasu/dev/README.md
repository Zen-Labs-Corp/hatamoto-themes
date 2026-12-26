Development files, never packaged.

- `brief.md`: the design brief this theme was built from (site type, vibe,
  references, palette, fonts, must-haves).
- `seed.json`: replaces `site-types/restaurant/seed.json` for this theme in
  `scripts/dev-site.sh`. Same format, see `site-types/README.md`.
- `site-type`: one line, the site type the theme is checked against
  (`restaurant`).
- `tb-fixture.html`: the table-booking plugin's sections and partials, one
  `<template id>` per piece (`menu_board`, `tb_book_button` and
  `tb_enquire_button` are the plugin's real markup, the rest an invented shape).
- `plugin-sections.txt`: the plugin section names (`<plugin> <section>`): table-booking and cart.
- `check-sections.sh`: fails when a template dispatches a section type that is
  neither a theme section nor in `plugin-sections.txt` (the engine renders
  nothing for an unknown type). `test-check-sections.sh` proves it. Neither
  runs in `scripts/check.sh`; run them by hand after touching a dispatch.
- `winery-fixture.html`: the cart, members, event and reviews pieces, one `<template id>` each (the plugins' markup as their goldens and templates print it, text invented).
- `check.sh`: the winery run `scripts/check.sh` starts after the restaurant run (below).
- `winery-event.jq`: adds a calendar-event type and two invented events (`/harvest-supper`, `/cider-pressing`) to the winery seed.
- `age-gate.mjs`, `event-page.mjs`, `shoot-winery.mjs`, `shoot-tb.mjs`, `shoot-dark.mjs`, `business-hours.mjs`: the dev scripts below.

## Dev seed

`seed.json` is the restaurant seed plus the six booking pages the stock seed
leaves out (`/reserve/details`, `/reserve/confirmed`, `/enquire`,
`/enquire/sent`, `/gift-cards/thanks`, `/gift-card`) as `table-booking-page`
entries with a plain fallback text, and one shot for each. They go through the
theme's `single-table-booking-page` layout, so `scripts/check.sh` covers it.
The chef's first name is changed on the way (the recipe ends in a `sed`), so no real-looking name from the stock seed stays in the theme folder. Regenerate it with:

```sh
jq '
def fallback($what): "<p>This page is provided by the table-booking plugin: \($what). It appears here once the plugin is installed. Until then, call <a href=\"tel:+441632960000\">+44 1632 960000</a> or write to <a href=\"mailto:tavoli@example.com\">tavoli@example.com</a>.</p>";
.entries["table-booking-page"] += [
  {"name":"Your details","slug":"details","days_ago":30,"parent":"reserve","content":fallback("guests leave their name and contact details to finish a booking")},
  {"name":"You are booked","slug":"confirmed","days_ago":30,"parent":"reserve","content":fallback("guests see the confirmation of a booking")},
  {"name":"Ask about a date","slug":"enquire","days_ago":30,"content":fallback("guests ask about a private room")},
  {"name":"Enquiry sent","slug":"sent","days_ago":30,"parent":"enquire","content":fallback("guests see that an enquiry was sent")},
  {"name":"Thank you","slug":"thanks","days_ago":30,"parent":"gift-cards","content":fallback("guests see that a gift card was paid for")},
  {"name":"Your gift card","slug":"gift-card","days_ago":30,"content":fallback("a guest opens and prints a gift card")}
]
| .shots += [
  {"name":"reserve-details","path":"/reserve/details"},
  {"name":"reserve-confirmed","path":"/reserve/confirmed"},
  {"name":"enquire","path":"/enquire"},
  {"name":"enquire-sent","path":"/enquire/sent"},
  {"name":"gift-cards-thanks","path":"/gift-cards/thanks"},
  {"name":"gift-card","path":"/gift-card"}
]' site-types/restaurant/seed.json | sed 's/Giu[l]ia/Gemma/g' > themes/itadakimasu/dev/seed.json
```

## Scripts

Start a site first (it prints its base URL), then run a script against it:

```sh
scripts/dev-site.sh restaurant themes/itadakimasu --serve
```

| Script | Does |
|---|---|
| `node themes/itadakimasu/dev/shoot-dark.mjs <base> build/shots/itadakimasu-dark [seed]` | dark shots of every seed page at 1440 and 390; fails on a console error, a wrong status, a page that is not dark, or horizontal overflow at 390 |
| `node themes/itadakimasu/dev/shoot-tb.mjs <base> build/shots/itadakimasu-tb` | puts each piece of `tb-fixture.html` into `main` of a seed page and shoots it light and dark at 1440 and 390; fails on a console error, overflow at 390, a missing focus outline, or an empty plugin section that takes room |
| `bash themes/itadakimasu/dev/check.sh [shots dir]` | the whole winery run: `check-sections.sh`, a temporary winery seed with drinks settings, every seed page, dark shots, the fixtures and the age form; `scripts/check.sh` runs it |
| `node themes/itadakimasu/dev/event-page.mjs <base> build/shots/itadakimasu-event` | asserts the date, time, venue, status and ticket link of the two events, then shoots the event page with the `event-card` and `tickets` fixtures in the slot of the event's blocks (light and dark, 1440 and 390); the fixture, not the live plugin, proves the Tickets widget fits the page |
| `node themes/itadakimasu/dev/shoot-winery.mjs <base> build/shots/itadakimasu-winery` | the same as `shoot-tb.mjs` for `winery-fixture.html`, inside the `/shop` page |
| `node themes/itadakimasu/dev/age-gate.mjs <base> <seed> <outdir>` | turns the age confirmation on through the admin form and, with JavaScript off, checks the labels, the inert page, the first Tab, a valid date returning to the deep link and the under-age message |
| `node themes/itadakimasu/dev/business-hours.mjs <base> site-types/restaurant/seed.json` | sets a business profile through the API and checks that the footer and `/visit` print its hours and closures |

`tb-fixture.html` is the plugin's markup as the theme assumes it, except
`menu_board`, `tb_book_button` and `tb_enquire_button`, which are the plugin's real markup. When the plugin ships more
sections, copy their markup into the fixture and adjust
`assets/css/itadakimasu-tb.css`.

## The winery run by hand

`dev/site-type` stays `restaurant`, so the main check is the restaurant regression. To look at the
theme on the winery site type with the drinks settings, as `dev/check.sh` does:

```sh
jq -f themes/itadakimasu/dev/winery-event.jq site-types/winery/seed.json \
  | jq '.theme_settings = {"itadakimasu": {"booking_url": "/tastings", "book_label": "Book a tasting", "lines_style": "list", "footer_note": "Please enjoy responsibly. 18+"}}' > /tmp/winery.json
DEV_SITE_SEED=/tmp/winery.json scripts/dev-site.sh winery themes/itadakimasu --serve
```
