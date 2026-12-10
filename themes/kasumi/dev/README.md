Development files, never packaged.

- `brief.md`: the design brief this theme was built from (site type, vibe,
  references, palette, fonts, must-haves).
- `seed.json` (optional): replaces `site-types/<type>/seed.json` for this theme
  in `scripts/dev-site.sh`. Same format, see `site-types/README.md`.
- `site-type`: one line, the site type the theme is checked against
  (`business`, `blog`, `portfolio`, `docs`, `landing`, `restaurant`, `hotel`, `publisher`, `realty`, `studio`).

## Dev seed

`seed.json` is the studio seed (`site-types/studio/seed.json`) with two changes,
so the theme's own sections and the plugin page layout are exercised:

- `site.colour` is the kasumi default green, so the shots show the theme's own palette.
- Home sections: `intro_offer`, `class_today`, `class_cards`, `team_cards`, then the
  studio seed's `testimonials`, `faq`, `contact_info` and `cta` blocks.
- The pages `schedule`, `book`, `signin` and `account` are `class-booking-page`
  entries (same slug and content), so `single-class-booking-page` renders in
  `scripts/check.sh`. They still answer at `/schedule`, `/book`, `/signin`, `/account`.

Regenerate it from the repository root:

```sh
jq '
  .site.colour = "#1f3a2e"
  | (.pages[] | select(.home == true) | .sections) |= (
    [ {"id":"offer","type":"intro_offer","content":{"eyebrow":"New here?","heading":"Your first three classes, EUR 39","text":"Small classes, clear teaching, two calm rooms. Beginners welcome.","price":"EUR 39","image":"{{media:hero.png}}","imageAlt":"","ctaLabel":"Start here","ctaUrl":"/new-here","secondaryLabel":"See the schedule","secondaryUrl":"/schedule"}},
      {"id":"today","type":"class_today","content":{"title":"Today"}},
      {"id":"classes","type":"class_cards","content":{"eyebrow":"Classes","heading":"Find your class","linkLabel":"All classes","linkUrl":"/classes","limit":6}},
      {"id":"team","type":"team_cards","content":{"eyebrow":"Team","heading":"Who teaches","linkLabel":"Meet the team","linkUrl":"/team","limit":4}} ]
    + [ .[] | select(.type == "testimonials" or .type == "faq" or .type == "contact_info" or .type == "cta") ] )
  | . as $s
  | .entries["class-booking-page"] = [ $s.pages[] | select(.slug == "schedule" or .slug == "book" or .slug == "signin" or .slug == "account") ]
  | .pages |= map(select(.slug != "schedule" and .slug != "book" and .slug != "signin" and .slug != "account"))
' site-types/studio/seed.json > themes/kasumi/dev/seed.json
```

Media come from `site-types/studio` (`SEED_MEDIA_DIR`), as for the studio seed.

Field types the templates rely on:

- class: `summary` string, `duration_minutes` integer, `level` string, `intensity`
  integer 1-3, `category` string, `what_to_bring` and `gallery` arrays.
- instructor: `photo` image URL, `role` string, `short_bio` string, `specialties`
  array, `instagram` URL.
