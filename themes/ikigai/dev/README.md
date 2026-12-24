Development files, never packaged.

- `brief.md`: the design brief this theme was built from (site type, vibe,
  references, palette, fonts, must-haves).
- `seed.json` (optional): replaces `site-types/<type>/seed.json` for this theme
  in `scripts/dev-site.sh`. Same format, see `site-types/README.md`.
- `site-type`: one line, the site type the theme is checked against
  (`business`, `blog`, `portfolio`, `docs`, `landing`, `restaurant`, `hotel`).

## Dev seed

`seed.json` is the business seed plus: a header menu with two dropdowns
(Services, Resources), a footer menu with two link groups and a loose link, the
site colour set to the core default (`#0ea5e9`, so core drops its primary token
and `color_primary` is visible), and one post, `/blog/gutenberg-blocks-sample`,
with imported WordPress block markup (alignwide, alignfull cover, columns, two
tables, gallery, video embed as a plain link, buttons, quotes, media-text, flex
group, separator). No iframe: it would be a remote request. Regenerate:

```sh
cat > /tmp/ikigai-seed.jq <<'JQ'
.site.colour = "#0ea5e9"
| .menus.header = [
    {"label":"Services","page":"services","children":[{"label":"Finance foundations","url":"/services"},{"label":"Operations review","url":"/services"},{"label":"Interim CFO","url":"/services"}]},
    {"label":"About","page":"about"},
    {"label":"Insights","archive":"post"},
    {"label":"Resources","url":"/blog","children":[{"label":"Guides","url":"/blog"},{"label":"News","url":"/category/news"}]},
    {"label":"Contact","page":"contact"}]
| .menus.footer = [
    {"label":"Company","url":"/about","children":[{"label":"About","page":"about"},{"label":"Services","page":"services"},{"label":"Insights","archive":"post"}]},
    {"label":"Help","url":"/contact","children":[{"label":"Contact","page":"contact"},{"label":"Privacy","url":"/privacy"}]},
    {"label":"Careers","url":"/about"}]
| .posts += [{
    "name":"Gutenberg blocks sample","days_ago":1,"category":"Insights","category_slug":"insights",
    "excerpt":"Imported block content.","featured_image":"{{media:case.png}}",
    "content":([
      "<figure class=\"wp-block-image alignwide\"><img src=\"{{media:office.png}}\" alt=\"Office\"></figure>",
      "<h2>Columns and tables</h2>",
      "<div class=\"wp-block-columns\"><div class=\"wp-block-column\"><p>First column with a paragraph of imported text that wraps onto several lines on a narrow screen.</p></div><div class=\"wp-block-column\"><p>Second column with more text, to see the two columns stack at phone width.</p></div></div>",
      "<figure class=\"wp-block-table\"><table><thead><tr><th>Plan</th><th>Days</th><th>Price</th></tr></thead><tbody><tr><td>Foundations</td><td>10</td><td>2,400</td></tr><tr><td>Review</td><td>5</td><td>1,200</td></tr><tr><td>Interim</td><td>60</td><td>14,000</td></tr></tbody></table></figure>",
      "<figure class=\"wp-block-table\"><table><thead><tr><th>Quarter</th><th>Revenue</th><th>Costs</th><th>Margin</th><th>Headcount</th><th>Cash</th><th>Debt</th><th>Notes</th></tr></thead><tbody><tr><td>Q1</td><td>1,200,000</td><td>900,000</td><td>25%</td><td>38</td><td>410,000</td><td>120,000</td><td>Steady quarter</td></tr><tr><td>Q2</td><td>1,340,000</td><td>980,000</td><td>27%</td><td>41</td><td>470,000</td><td>110,000</td><td>Two hires</td></tr><tr><td>Q3</td><td>1,410,000</td><td>1,020,000</td><td>28%</td><td>43</td><td>520,000</td><td>100,000</td><td>New office</td></tr></tbody></table></figure>",
      "<figure class=\"wp-block-gallery has-nested-images columns-3 is-cropped\"><figure class=\"wp-block-image\"><img src=\"{{media:team-1.png}}\" alt=\"Team member one\"></figure><figure class=\"wp-block-image\"><img src=\"{{media:team-2.png}}\" alt=\"Team member two\"></figure><figure class=\"wp-block-image\"><img src=\"{{media:team-3.png}}\" alt=\"Team member three\"></figure></figure>",
      "<div class=\"wp-block-cover alignfull has-background-dim\"><img class=\"wp-block-cover__image-background\" src=\"{{media:case.png}}\" alt=\"\"><div class=\"wp-block-cover__inner-container\"><h3>A cover block with a heading</h3><p>Full width cover from an imported page.</p></div></div>",
      "<figure class=\"wp-block-embed is-type-video wp-embed-aspect-16-9\"><div class=\"wp-block-embed__wrapper\"><a href=\"https://www.youtube.com/watch?v=dQw4w9WgXcQ\">Video</a></div></figure>",
      "<div class=\"wp-block-buttons\"><div class=\"wp-block-button\"><a class=\"wp-block-button__link wp-element-button\" href=\"/contact\">Book a call</a></div><div class=\"wp-block-button is-style-outline\"><a class=\"wp-block-button__link wp-element-button\" href=\"/services\">Our services</a></div></div>",
      "<blockquote class=\"wp-block-quote\"><p>Numbers that arrive on time change the decisions that follow.</p><cite>A client</cite></blockquote>",
      "<figure class=\"wp-block-pullquote\"><blockquote><p>The close now takes two days.</p><cite>Finance lead</cite></blockquote></figure>",
      "<div class=\"wp-block-media-text alignwide\"><figure class=\"wp-block-media-text__media\"><img src=\"{{media:office.png}}\" alt=\"Office\"></figure><div class=\"wp-block-media-text__content\"><h3>Media and text</h3><p>Text beside an image, stacked on small screens.</p></div></div>",
      "<div class=\"wp-block-group is-layout-flex\"><p>Group item one</p><p>Group item two</p><p>Group item three</p></div>",
      "<hr class=\"wp-block-separator has-alpha-channel-opacity\">",
      "<p>Closing paragraph after the separator.</p>"
    ] | join("\n"))}]
| .shots += [{"name":"post-blocks","path":"/blog/gutenberg-blocks-sample"}]
JQ
jq -f /tmp/ikigai-seed.jq site-types/business/seed.json > themes/ikigai/dev/seed.json
```

## Variant shots

`variants.json` lists settings sets (header layouts, footer columns, sidebar,
width, radius, density, custom colours and fonts, dark and auto mode, some with
JavaScript off). `shoot-variants.mjs` applies each set to a running dev site and
shoots five pages (home, contact, blog, the block post, 404) at 1440 and 390,
plus the open dropdown, the open mobile menu and a contact form fixture (the
seed has no stored form, so the built-in form markup is injected):

```sh
scripts/dev-site.sh business themes/ikigai --serve      # terminal 1
node themes/ikigai/dev/shoot-variants.mjs http://127.0.0.1:<port> build/shots/ikigai-variants   # terminal 2
```

It fails on a wrong status, a console error, a failed or remote request,
horizontal overflow at 390, a header layout or footer column count that does not
match the set, a custom colour or font that does not reach the computed style,
a font file requested that was not selected, a dark set that is not dark, a
transparent header that is not over the first hero, a missing header call to
action, or a button below 4.5:1 contrast. `--lenient` downgrades the dark,
transparent header, call to action and dropdown checks to warnings (for builds
that do not have those parts yet). It restores the settings to `{}` when done.

The seed format has no field for the phone number or the header call to action,
so the script writes both straight into the site's database (`phone` and
`theme_extra.headerCta` of `hatamoto_site_config`), and each settings set into
`hatamoto_theme_settings`; the running site picks the change up within seconds.
The database is found through `DATABASE_URL`, else the dev site under
`/tmp/hm-theme-site.*` whose log shows the base port.

## Salon seed

`salon-seed.json` is `site-types/salon/seed.json` plus a business block (name,
address, opening hours, GBP currency, so the footer hours and the price list
have data) and a header button, `Book` pointing at `/appointments` (the source
of the Book link for the fallback buttons and the phone Book bar). The Book
entry is dropped from the header menu so it is not shown twice. Regenerate when
`site-types/salon` changes:

```sh
jq '.business = {"name":"Linden Row","type":"HairSalon","phone":"07700 900123","email":"hello@example.com","currency":"GBP",
      "address":{"street":"12 Linden Row","city":"Exampleton","postal_code":"EX1 2AB","country":"GB"},
      "opening_hours":[{"days":["Tuesday","Wednesday","Thursday","Friday"],"opens":"09:00","closes":"19:00"},{"days":["Saturday"],"opens":"09:00","closes":"17:00"}]}
    | .site.header_button = {"text":"Book","url":"/appointments"}
    | .menus.header |= map(select(.label != "Book"))' site-types/salon/seed.json > themes/ikigai/dev/salon-seed.json
```

Run it (the theme's own `dev/seed.json` would otherwise replace the salon seed):

```sh
DEV_SITE_SEED=themes/ikigai/dev/salon-seed.json scripts/dev-site.sh salon themes/ikigai --serve
```

`salon-variants.json` holds the settings sets for `shoot-salon.mjs`.

## Clinic shoot variant

ikigai's own `dev/site-type` stays `business`. The clinic pieces (topic pages, credentials,
fees table, Important notice, service-booking and patient-intake styles) are shot on the
clinic site type:

```sh
DEV_SITE_SEED=site-types/clinic/seed.json scripts/dev-site.sh clinic themes/ikigai --serve
node themes/ikigai/dev/shoot-clinic.mjs http://127.0.0.1:<port> build/shots/ikigai-clinic-v
```

`clinic-fixture.html` holds hand-written plugin markup (service-booking choice of service, How
mode, video link, form link, call back, date of birth, arrival windows, a service menu placed
as a page section; patient-intake link, steps, errors, consent, signature, unchanged, closed
and done pages; a Book button for the condition page). The plugins are not installed in the
dev site, so `shoot-clinic.mjs` splices each case into the page at its path. It shoots every
clinic seed page and every case under each set of `clinic-variants.json` (light with large
text and a notice, dark without JS, plain defaults) at 1440 and 390, and checks overflow,
console, remote requests, one h1, template errors, AA contrast and where the notice shows.

The clinic seed has no header button, so Book buttons appear only from the fixture's
`book_button` markup.
