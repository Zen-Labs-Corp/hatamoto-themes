Development files, never packaged.

- `brief.md`: the design brief this theme was built from (site type, vibe,
  references, palette, fonts, must-haves).
- `seed.json` (optional): replaces `site-types/<type>/seed.json` for this theme
  in `scripts/dev-site.sh`. Same format, see `site-types/README.md`.
- `site-type`: one line, the site type the theme is checked against
  (`business`, `blog`, `portfolio`, `docs`, `landing`, `restaurant`, `hotel`, `publisher`, `realty`, `studio`).

## Dev seed

`seed.json` is the studio seed (`site-types/studio/seed.json`) with these changes,
so the theme's own sections and the plugin page layout are exercised:

- `site.colour` is the kasumi default ink, so the shots show the theme's own palette.
- Home sections: `intro_offer`, `class_today`, `class_cards`, `process_steps`,
  `team_cards`, then the studio seed's `contact_info` block. The `class_cards`
  block shows one tile per category (`"display": "kinds"`).
- The `classes` page keeps its hero and then a `class_cards` list (ruled rows grouped by
  category) in place of the studio seed's `features` block.
- The `team` page keeps its hero and then a `team_cards` block (portrait tiles) in place
  of the studio seed's `team` and `features` blocks.
- The pages `schedule`, `book`, `signin` and `account` are `class-booking-page`
  entries (same slug and content), so `single-class-booking-page` renders in
  `scripts/check.sh`. They still answer at `/schedule`, `/book`, `/signin`, `/account`.
- The pages `house-rules` (a page) and `booking-terms` (a `class-booking-page` entry) open with
  one `content` block whose headline repeats the page name, the shape of the studio kit's
  policy pages: they must still have exactly one `<h1>` (the page head), which `check-h1.mjs`
  checks. The class bodies no longer repeat the summary as their first paragraph, so the
  class page header prints it as the lede.
- The header menu is reordered so "Classes" comes first and gets one dropdown child,
  "Timetable", which points at `schedule`, ahead of the top-level "Schedule". Two header
  items share a path, the first one is a nested one, so `check-nav.mjs` can check that
  only the first (in document order, across the whole tree) is current. "Book a class"
  keeps pointing at `book` (the filled header button).

Regenerate it from the repository root:

```sh
jq '
  .site.colour = "#151515"
  | (.pages[] | select(.home == true) | .sections) |= (
    [ {"id":"offer","type":"intro_offer","content":{"eyebrow":"Reformer pilates and yoga · first floor","heading":"Two rooms. Six reformers.","accent":"No mirrors.","text":"Small classes and clear teaching, in a studio quiet enough to hear yourself breathe.","facts":[{"value":"6 · 12","label":"max per class"},{"value":"21","label":"classes a week"},{"value":"07:00","label":"first class"}],"price":"3 for 39","offerHeading":"New here? Your first three classes are EUR 39.","offerText":"Any class, either room, valid for 30 days. One intro offer per person.","image":"{{media:hero.png}}","imageAlt":"","ctaLabel":"Start here","ctaUrl":"/new-here","secondaryLabel":"All prices","secondaryUrl":"/pricing"}},
      {"id":"today","type":"class_today","content":{"title":"Today"}},
      {"id":"classes","type":"class_cards","content":{"heading":"What we teach","linkLabel":"All classes","linkUrl":"/classes","display":"kinds","limit":12}},
      {"id":"first-class","type":"process_steps","content":{"heading":"Your first class","steps":[{"number":"1","title":"Book online","description":"<p>Pick any class on the schedule. Your first three are one offer, no account needed to look around.</p>"},{"number":"2","title":"Arrive ten minutes early","description":"<p>We show you the room, set up your equipment and answer questions before anyone else arrives.</p>"},{"number":"3","title":"Stay after","description":"<p>Ask the teacher anything. Most people stay for a tea and leave with a plan for the week.</p>"}]}},
      {"id":"team","type":"team_cards","content":{"heading":"The teachers","linkLabel":"All teachers","linkUrl":"/team","limit":4}} ]
    + [ .[] | select(.type == "contact_info") | .content.heading = "Visit" ] )
  | (.pages[] | select(.slug == "classes") | .sections) |= ([ .[] | select(.id == "hero") ] + [ {"id":"list","type":"class_cards","content":{"limit":12}} ])
  | (.pages[] | select(.slug == "team") | .sections) |= ([ .[] | select(.id == "hero") ] + [ {"id":"people","type":"team_cards","content":{"limit":12}} ])
  | (.entries.instructor[] | select(.slug == "maya-brandt") | .content) += "<blockquote><p>Nobody gets lost at the back of the room. With six machines I can see every foot on every footbar.</p></blockquote>"
  | (.pages[] | select(.slug == "pricing") | .sections) |= (map(if .id == "prices" then .content.tiers |= map(.features |= map({text: .})) else . end) | .[0:2] + [ {"id":"compare","type":"content","content":{"layout":"stack","headline":"Compare","body":"<table><thead><tr><th></th><th>Intro</th><th>Drop-in</th><th>10-class pack</th><th>Unlimited</th></tr></thead><tbody><tr><th>Price</th><td>EUR 39</td><td>EUR 18</td><td>EUR 150</td><td>EUR 129 a month</td></tr><tr><th>Classes</th><td>3</td><td>1</td><td>10</td><td>Unlimited</td></tr><tr><th>Valid</th><td>30 days</td><td>On the day</td><td>6 months</td><td>Rolling monthly</td></tr><tr><th>Book ahead</th><td>14 days</td><td>14 days</td><td>14 days</td><td>14 days</td></tr><tr><th>Share with a friend</th><td>No</td><td>No</td><td>Yes</td><td>No</td></tr></tbody></table>"}} ] + .[2:])
  | (.pages[] | select(.slug == "location") | .sections) |= ([ .[] | select(.id == "hero") ] + [ .[] | select(.type == "contact_info") ] + [ .[] | select(.type == "overview") ] + [ .[] | select(.type == "content") ])
  | (.pages[] | select(.slug == "new-here") | .sections[] | select(.id == "steps") | .content.steps) |= [
      {"number":"01","title":"Pick a class","description":"Reformer Foundations and Slow Flow Yoga are made for first classes. Choose a time on the schedule and book a few days ahead."},
      {"number":"02","title":"Arrive ten minutes early","description":"We show you the room and set up the equipment for your height."},
      {"number":"03","title":"Move","description":"Tell the teacher about injuries or worries. They will give you options."} ]
  | (.pages[] | select(.slug == "new-here") | .sections[] | select(.id == "cta") | .content.headline) = "Your first three classes"
  | .shots |= (map(.path) as $have | .[0:($have | index("/no-such-page"))] + ([ "reformer-strength", "mat-pilates", "barre", "vinyasa", "yin" ] | map({"name": ("classes-" + .), "path": ("/classes/" + .)})) + ([ "ines-okafor", "tom-ruiz", "kai-lindqvist" ] | map({"name": ("team-" + .), "path": ("/team/" + .)})) + .[($have | index("/no-such-page")):])
  | (.entries.class[] | select(.attributes.summary != null)) |= (("<p>" + .attributes.summary + "</p>") as $lead | .content |= ltrimstr($lead))
  | .pages += [ {"slug":"house-rules","name":"House rules","description":"How the studio runs.","sections":[{"id":"rules","type":"content","content":{"layout":"stack","headline":"House rules","body":"<p>Arrive ten minutes early, bring grip socks and switch your phone to silent.</p><h2>Late arrivals</h2><p>The door closes when class starts, so the room stays calm for everyone.</p>"}}]} ]
  | (.shots | map(.name) | index("privacy")) as $i | .shots |= (.[0:$i+1] + [{"name":"house-rules","path":"/house-rules"},{"name":"booking-terms","path":"/booking-terms"}] + .[$i+1:])
  | .menus.header |= ([ .[1] + {"children":[{"label":"Timetable","page":"schedule"}]}, .[0] ] + .[2:])
  | . as $s
  | .entries["class-booking-page"] = [ $s.pages[] | select(.slug == "schedule" or .slug == "book" or .slug == "signin" or .slug == "account") ]
  | .pages |= map(select(.slug != "schedule" and .slug != "book" and .slug != "signin" and .slug != "account"))
  | .entries["class-booking-page"] += [ {"slug":"booking-terms","name":"Booking terms","description":"What to know before you book.","sections":[{"id":"rules","type":"content","content":{"layout":"stack","headline":"Booking terms","body":"<p>Cancel up to twelve hours before a class and the class goes back to your pack.</p>"}}]} ]
' site-types/studio/seed.json > themes/kasumi/dev/seed.json
```

- The pricing page's `pricing` block gets feature objects, followed by a `content` block holding a compare `<table>`;
  `new-here` has three steps and a `cta` headline for the offer band.
- The `location` page orders its blocks hero, `contact_info`, `overview`, `content`, so the details sit beside the photo from 900px.
- `maya-brandt` has a quote in the body (styled as the pull quote on teacher pages);
  `shots` gain the six class pages and the four teacher pages.

Media come from `site-types/studio` (`SEED_MEDIA_DIR`), as for the studio seed.

Field types the templates rely on:

- class: `summary` string, `duration_minutes` integer, `level` string, `intensity`
  integer 1-3, `category` string, `what_to_bring` and `gallery` arrays.
- instructor: `photo` image URL, `role` string, `short_bio` string, `specialties`
  array, `instagram` URL.

## Fixture and shot scripts

Run the dev site first (`scripts/dev-site.sh studio themes/kasumi --serve`, it prints the
base URL and the owner login), then:

- `node themes/kasumi/dev/shoot-class.mjs <base> <outdir>`: the class-booking fixture
  (`class-fixture.html`) inside the seed pages, light and dark, 1440 and 390. It also
  checks the booking sheet's radio and checkbox rows (control on the first text line, left
  of the text, normal case; text fields still stacked) on the `sheet-pay` and
  `sheet-terms` templates, copied from the plugin's booking section.
- `node themes/kasumi/dev/shoot-dark.mjs <base> <outdir>`: every seed page in dark mode.
- `node themes/kasumi/dev/shoot-settings.mjs <base> <outdir>`: the colour settings (below).
- `node themes/kasumi/dev/check-bands.mjs <base> <outdir>`: injects an empty block wrapper
  into the home page; it must be hidden, still shown with the preview marker, and the bands
  keep their colours.
- `node themes/kasumi/dev/check-nav.mjs <base> <outdir>`: on `/schedule` exactly one header
  and one menu-panel link is current ("Timetable", the nested first match); on `/pricing` one.
  The pre-pass in `partials/header.html` looks three menu levels deep; the seed only has a
  nested child, not a grandchild.

These scripts are dev only (not run by `scripts/check.sh` or CI); run them after a CSS or
template change.

The dev server reads the theme at start: after a CSS or template change, stop it
and start it again before shooting.

## Cowork

`dev/site-type` stays `studio`, so a cowork run generates its seed and names it explicitly:

```sh
node themes/kasumi/dev/cowork-seed.mjs        # writes build/kasumi-cowork-seed.json
DEV_SITE_SEED=build/kasumi-cowork-seed.json scripts/dev-site.sh cowork themes/kasumi --serve
node themes/kasumi/dev/shoot-cowork.mjs <base> build/kasumi-cowork-seed.json <outdir>
```

- `cowork-seed.mjs` reads `site-types/cowork/seed.json` (it is a generator, so the seed cannot drift). On the home
  page it turns the spaces `entry_list` into `space_cards`, adds a `location_card` after the testimonials and sets
  the theme setting `preset` to `bright`. The output is not committed.
- `class-booking-fixture.html` holds the class-booking plugin's cowork sections (`day_picker`, `room_availability`,
  `room_booking`, `class_pricing`, `class_account`) with invented content, one `<template>` per state: `day-pass`,
  `day-pass-empty`, `rooms`, `rooms-one`, `room-booking`, `pricing`, `account`. Re-copy them when the plugin changes.
  The `.cb-allowance` cards follow the cowork contract's hooks until the plugin prints them.
- `shoot-cowork.mjs` injects the fixture into seed pages, shoots light and dark at 1440 and 390, writes
  `RESULTS.md` and fails on: console errors, overflow at 390, a page without one h1, the phone bar missing
  on home, space and location or showing elsewhere (or covering the page end), a state class without words,
  a missing focus ring, the date strip not 7 columns at 1440 and 1 at 390, the room row not a grid at 1440, a
  text pair under 4.5:1 or a focus ring under 3:1 in the `bright` preset.

Studio and club output must not change. Before and after a change, save the HTML of both site types and diff it:

```sh
node themes/kasumi/dev/html-snap.mjs <base> themes/kasumi/dev/seed.json build/snap/studio-after   # dev-site.sh studio
node themes/kasumi/dev/html-snap.mjs <base> themes/kasumi/dev/club-seed.json build/snap/club-after # DEV_SITE_SEED=... club
diff -r build/snap/studio-before build/snap/studio-after
```

Take the "before" run from a checkout of `origin/main`. Entries created in the same second can list in a
different order on each run (the club 404 and session pages, the coaches page), so check a differing file by hand.

## Club

`dev/site-type` stays `studio` and `dev/seed.json` is the studio seed, so a club run names the
club seed explicitly (otherwise the theme's own seed wins):

```sh
DEV_SITE_SEED=themes/kasumi/dev/club-seed.json scripts/dev-site.sh club themes/kasumi --serve
node themes/kasumi/dev/shoot-club.mjs <base> themes/kasumi/dev/club-seed.json <outdir>
```

`dev/club-seed.json` is the club seed plus the Fixtures plugin's `match` schema, one match entry
and a team sponsor without a logo shared by two teams (u14, u8; the site type itself seeds no match). Regenerate it from the
repository root, with `<plugin>/schemas/match.json` standing for the Fixtures plugin's
`schemas/match.json`:

```sh
jq --slurpfile m <plugin>/schemas/match.json '
  .schemas += [{"slug":"match","name":"Matches","settings":{"url_pattern":"/matches/{slug}"},"schema":$m[0]}]
  | .entries.match = [{"name":"Kestrel Park v Hollins United","slug":"kestrel-park-v-hollins-united-2026-12-12","days_ago":1,"attributes":{"kickoff":"2026-12-12T14:00:00+00:00","competition":"County League 2","round":11,"home_name":"Kestrel Park","away_name":"Hollins United","home_team":"mens-1st","venue_text":"Millfield","match_state":"scheduled"}}]
  | (.entries.team[] | select(.slug=="u14" or .slug=="u8") | .attributes) += {"sponsor_name":"Ferncliffe Fish Bar","sponsor_url":"https://example.org/sponsors/ferncliffe-fish-bar"}
  | .shots += [{"name":"match","path":"/matches/kestrel-park-v-hollins-united-2026-12-12"}]
' site-types/club/seed.json > themes/kasumi/dev/club-seed.json
```

`shoot-club.mjs` shoots the team and venue pages and their archives, and injects the Fixtures
plugin markup (`fixtures-fixture.html`: next match, fixtures, results, standings, team aside)
and the Members markup (`members-fixture.html`: pricing, account with household, welcome,
sign in, sign up) into seed pages, light and dark at 1440 and 390. It fails on console errors,
horizontal overflow, an outcome cell without W, D or L, standings at 390 without the W, D, L
columns, a wrong h1 count, a team page without exactly one `SportsTeam` node of its own, and a
missing focus ring. The fixture files are hand-rendered copies of the plugins' markup with
invented content: re-copy them when a plugin changes its sections.

Studio regression (the studio pages must not change): serve the studio seed from a checkout of
the tag `kasumi/v0.2.2` and from this branch, run
`node themes/kasumi/dev/html-snap.mjs <base> themes/kasumi/dev/seed.json <outdir>` against each,
and `diff -r` the two folders (only the CSS bundle hash is normalised away). Then
`node themes/kasumi/dev/check-club-scope.mjs <base> themes/kasumi/dev/seed.json` on the studio
site: no selector of the club stylesheets may match a studio page.

## Colour settings (primary, secondary, crest, paper, ink)

`shoot-settings.mjs` logs in as the owner, saves each case through the theme settings form
(primary `#7a1f5c` + secondary `#2b4c7e` + a crest image; a very light primary `#e8d9c4`; a
mid-grey primary `#7a7a7a`; a gold primary with a pale secondary; `light-accent`: secondary `#ffd23f`,
where display accent words (`.km-offer__accent`, large text, 3:1) and every small text (4.5:1) must hold;
`paper-ink`: paper `#fbfaf6` + ink `#1a1a18` must repaint the body), then for the home page and a
class page, light and dark, 1440 and 390 wide:

- shoots a PNG per case, page, mode and width;
- measures in the page, with `getComputedStyle`, the text and background of the header CTA,
  buttons, secondary buttons, a link, the plugin's `.cb` button, the hero, the secondary-colour
  chips, the footer and a band, and the focus ring against its surroundings (text needs 4.5:1,
  rings 3:1);
- exits 1 when a pair fails, a value does not repaint, or the crest is missing;
- clears the settings and checks the studio defaults (`#151515`, `#e4512b`, paper `#f3f2ee`, no crest)
  are back.

It writes `RESULTS.md` next to the shots. Text on the two colours is computed in
`assets/css/kasumi.css` (`--km-on-primary`, `--km-on-secondary`: white or near-black, whichever
contrasts more; the switch is at oklch lightness 0.564, where white and black text give the same
contrast on a grey), and the section band is the secondary colour lightened to at least 0.88, so
dark text stays readable on it whatever the owner picks.
