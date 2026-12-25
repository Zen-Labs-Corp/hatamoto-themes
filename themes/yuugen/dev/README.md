Development files, never packaged.

- `brief.md`: the design brief this theme was built from (site type, vibe,
  references, palette, fonts, must-haves).
- `seed.json` (optional): replaces `site-types/<type>/seed.json` for this theme
  in `scripts/dev-site.sh`. Same format, see `site-types/README.md`.
- `site-type`: one line, the site type the theme is checked against
  (`business`, `blog`, `portfolio`, `docs`, `landing`, `restaurant`, `hotel`).

## Dev seed

`seed.json` is the hotel seed plus one extra shot, `/rooms/rooftop-suite` (a
room page without a price). Prices come from the stay-booking plugin's
`room_from_price` section; `shoot-stay.mjs` shoots them with a fixture
(`from-price-*`). The photos are the hotel seed's: `scripts/dev-site.sh`
passes `SEED_MEDIA_DIR=site-types/hotel`, so the seeder finds `media/*` there
(a theme folder holds no symlinks; the registry build refuses them). Regenerate:

```sh
jq '.entries.offer |= map(if .slug == "winter-light" then del(.attributes.rate_code) else . end)
   | .shots += [{"name":"room-no-price","path":"/rooms/rooftop-suite"},{"name":"offer-no-rate","path":"/offers/winter-light"}]' \
  site-types/hotel/seed.json > themes/yuugen/dev/seed.json
```

Field types the templates rely on (from the hotel seed schemas):

| entity | field | type |
|---|---|---|
| room | gallery, amenities, highlights | array of strings (gallery: image URLs) |
| room | size_m2, max_adults, max_children | integer |
| room | beds, view | string |
| room | stay_kind, location, registration_number, pets_note | string (`stay_kind: entire_place` makes it a home) |
| room | bedrooms | integer |
| room | bathrooms | number |
| room | pets | boolean |
| offer | image, summary | string (image URL) |
| offer | valid_from, valid_to | string, `YYYY-MM-DD` |
| offer | rate_code | string, links "Book this offer" to `/book?rate=<code>` when set |

## Homes

The home page, cards and grid are shot on the rentals sample site:

```sh
DEV_SITE_SEED=site-types/rentals/seed.json scripts/dev-site.sh rentals themes/yuugen --shots build/shots/yuugen-rentals
```

## Tours

The tour and guide layouts are shot on the tours sample site, not on `dev/seed.json`:

```sh
DEV_SITE_SEED=site-types/tours/seed.json scripts/dev-site.sh tours themes/yuugen --shots build/shots/yuugen-tours
```

To see `tour_cards` and `guide_cards` on the tours home, add them to a copy of the seed (not committed):

```sh
jq '(.pages[] | select(.home == true) | .sections) += [{"id":"yg-tc","type":"tour_cards","content":{"heading":"Our tours","linkLabel":"See all tours","linkUrl":"/tours"}},{"id":"yg-gc","type":"guide_cards","content":{"heading":"Meet the guides"}}]' \
  site-types/tours/seed.json > /tmp/yg-tours-home.json
DEV_SITE_SEED=/tmp/yg-tours-home.json scripts/dev-site.sh tours themes/yuugen --serve
```

`shoot-tickets.mjs` swaps the event-tickets widget markup (`tickets-fixture.html`, copied from the plugin, content
invented) into the tour panel, checks the sticky panel, the bottom bar and the JS-off pages (site running as above):

```sh
node themes/yuugen/dev/shoot-tickets.mjs http://127.0.0.1:<port> /tmp/yg-tickets
```

`shot-diff.mjs` proves the hotel pages did not change: shoot the hotel site before and after an edit
(`scripts/dev-site.sh hotel themes/yuugen --shots DIR`), then
`node themes/yuugen/dev/shot-diff.mjs <before-dir> <after-dir>` (sha256, then a pixel count).

Fields the tour and guide templates read (from the tours seed):

| entity | field | type |
|---|---|---|
| tour | summary, body, accessibility | string (body is HTML) |
| tour | gallery, highlights, included, not_included, what_to_bring, languages, tourist_type | array of strings (gallery: image URLs) |
| tour | itinerary | object with `stops`, an ordered array of objects with `name` and `description` |
| tour | meeting_point | object: name, address, directions |
| tour | price_from | object: `price` (number), `price_currency` (`EUR`, `GBP`, `USD`, else printed after the number) |
| tour | guides | array of guide ids (matched against the `query` item id) |
| guide | photo, role, short_bio, body | string |
| guide | languages, specialties | array of strings |

