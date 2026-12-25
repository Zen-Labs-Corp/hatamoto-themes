# Koi no yokan

Image-first theme for photographers and bands: full-bleed hero, justified photo grids, long story pages, light and dark colour modes and a dark private-gallery mode.

![Koi no yokan](assets/screenshot.png)

A theme for [Hatamoto](https://hatamoto.dev), built for photo sites.

## Install

From the registry: **Theme > Themes > Available themes**, then **Install**, **Preview**
and **Activate**. From a terminal on the server:

```sh
hatamoto package install koi-no-yokan-<version>.hmp
hatamoto theme activate koi-no-yokan
```

Layouts and sections the theme does not ship come from the built-in theme, so every
page keeps rendering.

## Pages it styles

Home (full-bleed hero, recent stories, packages, testimonials), work with category
filters, long story pages, investment and package pages, enquire and contact,
numbered process steps, FAQ, journal list and posts, the 404 page and the private
client galleries.

## Settings

**Theme > Themes > Koi no yokan > Settings**:

| Key | Values | Default | What it does |
| --- | --- | --- | --- |
| `color_mode` | `light`, `dark`, `auto` | `light` | What a first visit shows. `dark` renders every page dark, also without JavaScript; `auto` follows the visitor's system (with JavaScript). Visitors can still switch with the header toggle. Galleries are always dark. The dark palette has its own clay, the owner's primary colour applies in light mode. |
| `density` | `comfortable`, `compact` | `comfortable` | `compact` tightens the space between sections. |
| `show_credit` | on, off | on | The “Powered by Hatamoto CMS” link after the copyright in the footer. |
| `hero_scrim` | `soft`, `none` | `soft` | A soft shade behind the hero text so it stays readable on any photo. `none` leaves the photo untouched and uses a text shadow instead. |
| `grid_row_height` | `comfortable`, `compact` | `comfortable` | The height of the justified photo rows. |

Colours, fonts and corners follow **Theme > Colours and fonts**.

## Fonts

Fraunces (headings) and Inter (text), both under the SIL Open Font License and
self-hosted in `assets/fonts`, so pages load nothing from other sites.

## Gallery mode

The client-gallery plugin prints its own sections inside `<div class="cg" data-cg-mode="dark">`.
The theme styles them by class only (`assets/css/koi-no-yokan-gallery.css`) and does not
redefine the plugin's templates. Galleries are dark whatever the site's colour mode, with
hearts, tabs, previous and next, forms and notices kept readable (AA contrast) and with a
visible focus ring.

## Band pages

For a band or musician site. Three layouts: `single-release` (cover, listen buttons, tracklist with lyrics and credits, sign-up block), `archive-release` (cover grid) and `single-video`. Ten section types:

- `release_hero`: the newest release (or a chosen one) with cover, listen buttons and pre-save.
- `release_grid`: cover grid of releases, newest first, optionally one type (album, EP, single).
- `listen_buttons`: streaming and store links for a release, the first few shown and the rest under "More services".
- `video_grid`: thumbnail grid of videos, newest first.
- `show_list`: upcoming or past shows with date, venue, lineup, status chips and a Tickets link.
- `press_bio`: short bio and a folded long bio and fact sheet.
- `press_photos`: press photos with credit and a Download link.
- `press_contacts`: role, name and email.
- `link_list`: stacked buttons for a links page, with the next show under them.
- `social_row`: the site's social profiles as a row of links (prints nothing until the core exposes site data to sections).

Set Colour mode to Dark for a band site. Players (audio and video) sit in a closed block and load when opened (with scripts off the browser loads them with the page), and only for the providers switched on in Settings > Embeds; every release and video also has a plain link to the service. Band styles are in one extra stylesheet that loads only on band pages, so photo pages are unchanged; members-only pages and event pages use the plugins' own styles. Tour lists come from the event calendar's events (a recurring event shows its first date). A release with a pre-save link shows it until the release date.

## Building on it

The shared parts are meant for other site kinds too:

- `partials/hero-fullbleed.html`: an edge-to-edge photo with the text on a scrim. Dict keys:
  `Image`, `Alt`, `Eyebrow`, `Heading`, `Line`, `Buttons` (up to two: `Text`, `URL`, `Attr`),
  `Level` (`h1` or `h2`), `Size` (`full` or `tall`), `Eager`.
- `partials/grid-justified.html`: justified rows without JavaScript. Dict keys: `Items` (a
  listing, or a list of dicts with `Image`, `Title`, `URL`) or `Media` (image URLs), plus
  `Alt`, `Label`, `Eager`.
- Per-type layouts: `archive-<type>.html` and `single-<type>.html`, with the type's CSS in its
  own file next to `assets/css/photo.css`.
- The footer shows the site's social links as a row, and nothing when there are none.

## Develop

From the root of the `hatamoto-themes` repository:

```sh
scripts/dev-site.sh photo themes/koi-no-yokan --serve   # a seeded local site with this theme, live reload
scripts/check.sh themes/koi-no-yokan                    # the full check: package, render, browser, screenshot
```

`dev/` is not part of the package. It holds the design brief and the extra checks
(shared grid on a non-project list, colour modes with contrast maths, gallery states);
see `dev/README.md`.

## License

Apache-2.0, see [LICENSE](LICENSE).
