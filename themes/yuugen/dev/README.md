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
| offer | image, summary | string (image URL) |
| offer | valid_from, valid_to | string, `YYYY-MM-DD` |
| offer | rate_code | string, links "Book this offer" to `/book?rate=<code>` when set |
