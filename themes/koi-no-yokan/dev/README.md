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

## Scripts at a glance

| File | Usage |
| --- | --- |
| `grid-seed.json` | `DEV_SITE_SEED=themes/koi-no-yokan/dev/grid-seed.json scripts/dev-site.sh photo themes/koi-no-yokan --serve` |
| `shoot-a6.mjs` | `node themes/koi-no-yokan/dev/shoot-a6.mjs <base> build/shots/koi-no-yokan-a6` (with the grid seed served) |
| `shoot-dark.mjs` | `node themes/koi-no-yokan/dev/shoot-dark.mjs <base> build/shots/koi-no-yokan-dark [<dark-base>]` |
| `gallery-fixture.html` | the plugin's section markup, read by `shoot-gallery.mjs` |
| `shoot-gallery.mjs` | `node themes/koi-no-yokan/dev/shoot-gallery.mjs <base> build/shots/koi-no-yokan-gallery` |

Each section above gives the full steps.
