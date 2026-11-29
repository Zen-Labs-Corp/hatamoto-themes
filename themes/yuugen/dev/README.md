Development files, never packaged.

- `brief.md`: the design brief this theme was built from (site type, vibe,
  references, palette, fonts, must-haves).
- `seed.json` (optional): replaces `site-types/<type>/seed.json` for this theme
  in `scripts/dev-site.sh`. Same format, see `site-types/README.md`.
- `site-type`: one line, the site type the theme is checked against
  (`business`, `blog`, `portfolio`, `docs`, `landing`, `restaurant`, `hotel`).

## Dev seed

`seed.json` is the hotel seed plus a `from_price` string on four of the five
rooms (`rooftop-suite` has none, to prove the guard) and one extra shot,
`/rooms/rooftop-suite`. `media` is a relative symlink to the hotel seed's
photos, because the seeder only reads media next to the seed. Regenerate:

```sh
cd themes/yuugen/dev && ln -s ../../../site-types/hotel/media media && cd -
jq --argjson p '{"courtyard-double":"from €139 a night","balcony-room":"from €166 a night","garden-twin":"from €149 a night","family-room":"from €209 a night"}' \
  '.entries.room |= map(if $p[.slug] then .attributes.from_price = $p[.slug] else . end)
   | .entries.offer |= map(if .slug == "winter-light" then del(.attributes.rate_code) else . end)
   | .shots += [{"name":"room-no-price","path":"/rooms/rooftop-suite"},{"name":"offer-no-rate","path":"/offers/winter-light"}]' \
  site-types/hotel/seed.json > themes/yuugen/dev/seed.json
```

Field types the templates rely on (from the hotel seed schemas):

| entity | field | type |
|---|---|---|
| room | gallery, amenities, highlights | array of strings (gallery: image URLs) |
| room | size_m2, max_adults, max_children | integer |
| room | beds, view | string |
| room | from_price | string, theme-own, printed as is |
| offer | image, summary | string (image URL) |
| offer | valid_from, valid_to | string, `YYYY-MM-DD` |
| offer | rate_code | string, links "Book this offer" to `/book?rate=<code>` when set |
