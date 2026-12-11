# Kasumi

A ruled, condensed-type theme for classes and boutique fitness: live timetable, class and team pages, pricing and class booking.

![Kasumi](assets/screenshot.png)

A theme for [Hatamoto](https://hatamoto.dev), built for class-based studio sites with one to
three rooms. A ruled sheet in ink on warm paper: condensed capital headings, a live timetable in
mono type, framed photos and one block of accent colour for the offer. One strong action per
screen ("Book a class", "Start here"). It works with or without the class-booking plugin, and
its partials are the base for later club and cowork variations. It applies unchanged to the
studio kit (kit studio 0.1.1 and later).

## Install

From the registry: **Theme > Themes > Available themes**, then **Install**, **Preview**
and **Activate**. From a terminal on the server:

```sh
hatamoto package install kasumi-<version>.hmp
hatamoto theme activate kasumi
```

Layouts and sections the theme does not ship come from the built-in theme, so every
page keeps rendering.

## What it styles

- **Home**: a split hero with the live board, an offer band, class kinds with photos, steps,
  framed teacher tiles and the visit details, on a ruled sheet (no alternating bands).
- **Classes and team**: archives, a class page (framed photo, spec row, next
  sessions, taught by, try next) and a teacher page (framed portrait, this week, what they teach).
- **Class-booking plugin pages**: schedule, book, sign-in and account, as time-first rows,
  spaces left, full and waitlist states, a booking sheet and the account summary. Without the
  plugin the same pages show their text and the "today" strip links to the schedule.
- **Pricing**: the core pricing section and the plugin's passes as ruled columns, with a compare table.
- **Also**: process steps, FAQ, stats, contact info and the call to action, the 404 page, and a
  dark mode with a header toggle.

## Settings

**Theme > Themes > Kasumi > Settings**:

| Setting | Type | Default | What it does |
| --- | --- | --- | --- |
| `color_mode` | `light`, `dark`, `auto` | `light` | what a first visit shows; `auto` follows the system; visitors can still switch |
| `density` | `comfortable`, `compact` | `comfortable` | `compact` tightens the space between sections |
| `preset` | `studio` | `studio` | the starting palette for paper, ink and accent |
| `paper` | `#rrggbb` text | empty | page background; empty is the preset |
| `ink` | `#rrggbb` text | empty | text and rules; empty is the preset |
| `primary` | `#rrggbb` text | empty | buttons, the header action, links and focus rings; empty is the preset (or the colour set in **Theme > Colours and fonts**) |
| `secondary` | `#rrggbb` text | empty | the accent: the offer band, current-page marker and large display words; empty is the preset |
| `status` | text, up to 140 characters | empty | one short line in a bar above the header on every page; empty draws no bar |
| `status_url` | URL | empty | the page the status line links to |
| `crest` | image URL | empty | a mark before the site name in the header; empty shows the name only |
| `show_credit` | boolean | `true` | the “Powered by Hatamoto CMS” link to hatamoto.dev after the copyright in the footer |

Text on the two colours is computed for contrast (white or near-black, whichever reads better),
and links, focus rings and the section bands stay readable in light and dark, whichever colours
are chosen. Fonts and corners follow **Theme > Colours and fonts**.

## Sections

| Section | Fields | Notes |
| --- | --- | --- |
| `intro_offer` | eyebrow, heading, price, text, image, imageAlt, ctaLabel, ctaUrl, secondaryLabel, secondaryUrl, accent, facts, offerHeading, offerText | the home hero: a split headline with facts and the live board, then the offer band; `accent` highlights words of the heading, `facts` is the row of facts, `offerHeading` and `offerText` set the band; every new prop is optional |
| `class_cards` | eyebrow, heading, intro, linkLabel, linkUrl, limit, display | the latest classes as ruled rows grouped by category (`display` empty or `list`) or one tile per category (`kinds`); shows nothing when there are no classes |
| `team_cards` | eyebrow, heading, intro, linkLabel, linkUrl, limit | portrait cards for the team; shows nothing when there are no instructors |

The class-booking plugin's `class_schedule`, `class_today`, `class_upcoming` and
`class_teaches` sections are styled through its hooks (`.cb`, `.cb-schedule`, `.cb-day`,
`.cb-row`, `.is-full`, `.is-waitlist`, `.is-cancelled`, `.cb-spaces`, `.cb-full`,
`.cb-upcoming`, `.cb-teaches`, and defensively `.cb-sheet`, `.cb-account`, `.cb-pricing`,
`.cb-product`); the theme names no plugin function.

## Partials for extension

A child theme or a later variation can reuse these (all in `partials/`):

| Partial | Does |
| --- | --- |
| `km-card` | the generic card: image, kicker, title, meta, text, heading level, shape, intensity |
| `km-class-card`, `km-person-card`, `km-person-tile` | map a class or an instructor (an entity or a listing item) into a card or a framed tile |
| `km-class-row`, `km-meter`, `km-tint` | a class row, an effort meter and the class family tint |
| `km-frame`, `km-portrait`, `km-crumbs` | a framed photo with caption, a portrait with a monogram fallback, the breadcrumbs |
| `km-brand` | the header brand: optional crest and the name or logo |
| `km-footer-cols` | footer columns from the footer menu (a flat menu becomes one column) |
| `km-section-head` | eyebrow, heading, intro and a link above a section |
| `km-today` | the home "today" strip with its empty state |

## Fonts

Archivo (text and condensed headings) and IBM Plex Mono (labels), both SIL Open Font License 1.1, self-hosted in
`assets/fonts/` with their licences. Nothing loads from another host.

## Develop

From the root of the `hatamoto-themes` repository:

```sh
scripts/dev-site.sh studio themes/kasumi --serve        # a seeded local site with this theme
scripts/check.sh themes/kasumi --screenshot             # the full check; refreshes assets/screenshot.png
node themes/kasumi/dev/shoot-class.mjs <base> <outdir>     # the class-booking fixture, light and dark
node themes/kasumi/dev/shoot-dark.mjs <base> <outdir>      # every seed page in dark mode
node themes/kasumi/dev/check-h1.mjs <base>                  # one h1 on every seed page
node themes/kasumi/dev/shoot-settings.mjs <base> <outdir>  # the colour settings and their contrast
```

`dev/` is not part of the package.

## License

Apache-2.0, see [LICENSE](LICENSE).
