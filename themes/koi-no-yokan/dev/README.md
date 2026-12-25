Development files, never packaged.

- `brief.md`: the design brief this theme was built from (site type, vibe,
  references, palette, fonts, must-haves).
- `seed.json` (optional): replaces `site-types/<type>/seed.json` for this theme
  in `scripts/dev-site.sh`. Same format, see `site-types/README.md`.
- `site-type`: one line, the site type the theme is checked against
  (`business`, `blog`, `portfolio`, `docs`, `landing`, `restaurant`, `hotel`, `publisher`, `realty`, `studio`, `retail`, `salon`, `charity`, `directory`, `jobs`, `tours`, `trades`, `clinic`, `photo`).

## Shared base check (grid with a non-project list)

`grid-seed.json` is a small seed with a non-project type, `series`
(`/series`), three journal posts and a home page with a hero. It proves that
the shared hero and justified grid carry no project or `/work` wording.
`shoot-a6.mjs` checks `/series` and `/blog` at 1440 and 390 wide.

```sh
DEV_SITE_SEED=themes/koi-no-yokan/dev/grid-seed.json scripts/dev-site.sh photo themes/koi-no-yokan --serve &   # note the PID and the printed base
node themes/koi-no-yokan/dev/shoot-a6.mjs http://127.0.0.1:<port> build/shots/koi-no-yokan-a6
kill <PID>
```

The same seed also passes the generic run:
`DEV_SITE_SEED=themes/koi-no-yokan/dev/grid-seed.json scripts/dev-site.sh photo themes/koi-no-yokan --shots build/shots/koi-no-yokan-a6`.

Outcome: the seeder takes `business.same_as` and `business.sameAs` without
error, but neither made the footer's SameAs fallback render (the page data
carries no business profile links), so the seed leaves it out. The footer
social row shows only for the site's social links.

## Colour modes (`shoot-dark.mjs`)

Checks every page of the photo seed at 1440 and 390 wide: dark with JavaScript
(the visitor's stored choice), dark without JavaScript (the owner's colour mode),
light, and the visitor switching an owner-dark site to light. It fails when a
page is not dark (or not light), on horizontal overflow at 390, and on any text
under AA contrast (4.5, large text 3). Text on photos is measured against the
weakest scrim stop over white.

The no-JavaScript and switch passes need a second site whose colour mode is dark:

```sh
jq '.theme_settings = {"koi-no-yokan": {"color_mode": "dark"}}' site-types/photo/seed.json > build/photo-dark-seed.json
scripts/dev-site.sh photo themes/koi-no-yokan --serve &                                              # note the PID and base (light)
DEV_SITE_SEED=build/photo-dark-seed.json scripts/dev-site.sh photo themes/koi-no-yokan --serve &    # note the PID and base (dark)
node themes/koi-no-yokan/dev/shoot-dark.mjs <light-base> build/shots/koi-no-yokan-dark <dark-base>
kill <PID> <PID>
```

Without the third argument only the dark-with-JavaScript and light passes run.

## Gallery mode (`gallery-fixture.html`, `shoot-gallery.mjs`)

The client-gallery plugin prints its own markup, always inside
`<div class="cg" data-cg-mode="dark">`. The theme styles it by class only
(`assets/css/koi-no-yokan-gallery.css`) and defines no `section-client_gallery_*`
template. `gallery-fixture.html` holds one template per state (door with an
error, find with its status, grid with hearts pressed, open and at the limit,
download form, single photo, favourites, send form, closed gallery) plus the
plugin's stylesheet, copied from the plugin. Re-copy it when the plugin changes.

`shoot-gallery.mjs` puts each state into the `/galleries` page, in light and
dark site mode at 1440 and 390 wide, and fails when the gallery is not dark,
text is under AA contrast, the page overflows sideways, a Tab pass misses a
control or lands on one without a focus ring, or an error, status or closed
notice is hidden.

```sh
scripts/dev-site.sh photo themes/koi-no-yokan --serve &    # note the PID and the printed base
node themes/koi-no-yokan/dev/shoot-gallery.mjs <base> build/shots/koi-no-yokan-gallery
kill <PID>
```

## Band pages (`band-events.json`, `band-seed.sh`, `band-fixture.html`, `shoot-band.mjs`)

The band layouts and sections run on the `band` site type plus extra dev data:

- `band-events.json`: the event calendar's `calendar-event` schema and thirteen shows (upcoming, sold out, rescheduled, cancelled, free, past, one two days ago) with dates relative to today; `band-seed.sh` adds 110 generated far shows (118 upcoming) for the tour window check.
- `band-seed.sh`: merges the site type's seed with the extra data, picks the theme's colour mode (`--light` for light; both seeds keep the site type's brand colour, the theme clamps it for AA) and allows a Spotify player on one release. Prints the output path.
- `band-fixture.html`: one template per plugin state (members sign-up, sign-in, welcome and account, payment button, share buttons, event details with every chip), copied from the plugins with their own inline styles. Re-copy it when a plugin changes. The downloads and social-feeds plugins print no section markup, so they have no template.
- `shoot-band.mjs`: every band page at 1440 and 390 (console, other-origin requests, overflow, AA contrast, one h1, focus rings), a JavaScript-off pass (More services, lyrics, plain links), the player and pre-save checks and the fixtures injected into `/links` and `/tour`, light and dark. `/links` and `/store` may have no h1 (their seed pages hold only link and plugin sections). `SKIP_H1=1` leaves the h1 count out; `check.sh` sets it because the band seed's builder pages print no h1 on the pinned core.

Dev note: the tour lists split on today's date (read through `ago` until core has a now function) and walk the shows by start date, so a quiet publishing period or more than 100 upcoming shows do not change them.
Without JavaScript Chrome ignores `loading="lazy"`, so a visitor with scripts off still loads a closed player's frame.

```sh
bash themes/koi-no-yokan/dev/band-seed.sh
DEV_SITE_SEED=build/band-seed.json scripts/dev-site.sh band themes/koi-no-yokan --serve &    # note the PID and the printed base
OUT=build/band-seed-light.json bash themes/koi-no-yokan/dev/band-seed.sh --light               # optional: a second site on the light seed
node themes/koi-no-yokan/dev/shoot-band.mjs <base> build/shots/kn-band [<light-base>]
kill <PID>
```

## Scripts at a glance

| File | Usage |
| --- | --- |
| `grid-seed.json` | `DEV_SITE_SEED=themes/koi-no-yokan/dev/grid-seed.json scripts/dev-site.sh photo themes/koi-no-yokan --serve` |
| `shoot-a6.mjs` | `node themes/koi-no-yokan/dev/shoot-a6.mjs <base> build/shots/koi-no-yokan-a6` (with the grid seed served) |
| `shoot-dark.mjs` | `node themes/koi-no-yokan/dev/shoot-dark.mjs <base> build/shots/koi-no-yokan-dark [<dark-base>]` |
| `gallery-fixture.html` | the plugin's section markup, read by `shoot-gallery.mjs` |
| `shoot-gallery.mjs` | `node themes/koi-no-yokan/dev/shoot-gallery.mjs <base> build/shots/koi-no-yokan-gallery` |
| `band-events.json` | the extra shows, merged by `band-seed.sh` |
| `band-seed.sh` | `bash themes/koi-no-yokan/dev/band-seed.sh [--light]`, then `DEV_SITE_SEED=build/band-seed.json scripts/dev-site.sh band themes/koi-no-yokan --serve` |
| `band-fixture.html` | the plugins' section markup, read by `shoot-band.mjs` |
| `check.sh` | run by `scripts/check.sh`; standalone `bash themes/koi-no-yokan/dev/check.sh build/shots/kn-band` (accent guard, two band sites, `shoot-band.mjs`) |
| `shoot-band.mjs` | `node themes/koi-no-yokan/dev/shoot-band.mjs <base> build/shots/kn-band [<light-base>]` |

Each section above gives the full steps.
