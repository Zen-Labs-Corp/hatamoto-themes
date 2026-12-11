# Kasumi

Photo-led, calm and bold theme for yoga, pilates and boutique fitness studios: timetable, classes, team and pricing, ready for class booking.

![Kasumi](assets/screenshot.png)

A theme for [Hatamoto](https://hatamoto.dev), built for studio sites: yoga, pilates, barre and
boutique fitness with one to three rooms. Big, tight headings over quiet photography, deep green
and warm sand, one strong action per screen ("Book a class", "Start here"). It works with or
without the class-booking plugin, and its partials are the base for later club and cowork
variations.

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

- **Home**: a photo hero with the offer, a "today" strip of classes, class and team cards,
  testimonials, FAQ, contact and call to action, on alternating sand bands.
- **Classes and team**: archives, a class page (facts, upcoming sessions, what to bring,
  gallery) and an instructor page (portrait, what they teach).
- **Class-booking plugin pages**: schedule, book, sign-in and account, as time-first rows,
  spaces left, full and waitlist states, a booking sheet and the account summary. Without the
  plugin the same pages show their text and the "today" strip links to the schedule.
- **Pricing**: the core pricing section and the plugin's passes as bordered product cards.
- **Also**: process steps, FAQ, stats, contact info and the call to action, the 404 page, and a
  dark mode with a header toggle.

## Settings

**Theme > Themes > Kasumi > Settings**:

| Setting | Type | Default | What it does |
| --- | --- | --- | --- |
| `color_mode` | `light`, `dark`, `auto` | `light` | what a first visit shows; `auto` follows the system; visitors can still switch |
| `density` | `comfortable`, `compact` | `comfortable` | `compact` tightens the space between sections |
| `primary` | `#rrggbb` text | empty | buttons, the header action, links and focus rings; empty is the studio green (or the colour set in **Theme > Colours and fonts**) |
| `secondary` | `#rrggbb` text | empty | the sand bands, chips and badges; empty is the studio sand |
| `crest` | image URL | empty | a round mark before the studio name in the header; empty shows the name only |
| `show_credit` | boolean | `true` | the “Powered by Hatamoto CMS” link to hatamoto.dev after the copyright in the footer |

Text on the two colours is computed for contrast (white or near-black, whichever reads better),
and links, focus rings and the section bands stay readable in light and dark, whichever colours
are chosen. Fonts and corners follow **Theme > Colours and fonts**.

## Sections

| Section | Fields | Notes |
| --- | --- | --- |
| `intro_offer` | eyebrow, heading, price, text, image, imageAlt, ctaLabel, ctaUrl, secondaryLabel, secondaryUrl | the home hero: full-bleed photo, price on a sand chip, one button; without an image it is a plain green band |
| `class_cards` | eyebrow, heading, intro, linkLabel, linkUrl, limit | cards for the latest classes; shows nothing when there are no classes |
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
| `km-class-card`, `km-person-card` | map a class or an instructor (an entity or a listing item) into `km-card` |
| `km-brand` | the header brand: optional crest and the name or logo |
| `km-footer-cols` | footer columns from the footer menu (a flat menu becomes one column) |
| `km-section-head` | eyebrow, heading, intro and a link above a section |
| `km-entity-hero` | the photo, kicker, title and lede at the top of an entity page |
| `km-facts` | the row of fact chips (duration, level, intensity) |
| `km-listing` | an archive: title, lede, card grid and pagination |
| `km-today` | the home "today" strip with its empty state |

## Fonts

Archivo (text and headings) and IBM Plex Mono (labels), both SIL Open Font License 1.1, self-hosted in
`assets/fonts/` with their licences. Nothing loads from another host.

## Develop

From the root of the `hatamoto-themes` repository:

```sh
scripts/dev-site.sh studio themes/kasumi --serve        # a seeded local site with this theme
scripts/check.sh themes/kasumi --screenshot             # the full check; refreshes assets/screenshot.png
node themes/kasumi/dev/shoot-class.mjs <base> <outdir>     # the class-booking fixture, light and dark
node themes/kasumi/dev/shoot-dark.mjs <base> <outdir>      # every seed page in dark mode
node themes/kasumi/dev/shoot-settings.mjs <base> <outdir>  # the colour settings and their contrast
```

`dev/` is not part of the package.

## License

Apache-2.0, see [LICENSE](LICENSE).
