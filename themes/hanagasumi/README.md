# Hanagasumi

Photo-led blog theme in cool mist and sakura rose: a hanko-seal header, a collage hero with falling petals, a sideways story rail, a bento of long reads, arch-shaped topics and a journal with filters, in light and dark.

![Hanagasumi](assets/screenshot.png)

A theme for [Hatamoto](https://hatamoto.dev), built for blog sites.

## Install

From the registry: **Theme > Themes > Available themes**, then **Install**, **Preview**
and **Activate**. From a terminal on the server:

```sh
hatamoto package install hanagasumi-<version>.hmp
hatamoto theme activate hanagasumi
```

Layouts and sections the theme does not ship come from the built-in theme, so every
page keeps rendering.

## What it ships

- A partial theme: the shell (header, footer), home, single post, archive and category/tag listing, author page, search and 404. Everything else comes from the built-in theme.
- A hanko-style seal in the header when the site has no logo, and a pill header with a menu sheet on small screens that works without JavaScript.
- A photo-led home: a collage hero with falling petals, a sideways story rail, a bento of long reads, arch-shaped topics, a full-width quote over a photo, and a journal list with topic filters. Photos are the featured images of your own posts and pages; where there is none, a soft gradient stands in.
- Posts with a reading bar and an "On this page" list; an archive with a grid and list switch; styled forms and comments. Light and dark.
- JavaScript only adds the rail arrows, the topic filters, the grid and list switch, reveal on scroll, the reading bar and contents highlight, and copy link. Without it every page is complete, and motion is off under reduced motion.

## Settings

**Theme > Themes > Hanagasumi > Settings**. Every setting has a default.

| Key | Type | Default | What it does |
| --- | --- | --- | --- |
| `color_mode` | `light`, `dark`, `auto` | `auto` | What a first visit shows; `auto` follows the system. Visitors can still switch with the header toggle. |
| `density` | `comfortable`, `compact` | `comfortable` | Spacing between sections. |
| `story_rail` | on/off | on | The sideways-scrolling rail of the six newest stories on the home page. |
| `corner_style` | `soft`, `round` | `round` | Corner radius of cards, fields and images. |
| `show_newsletter` | on/off | on | The subscribe pill in the hero, the photo newsletter band and the footer button; they link to the header button, else the RSS feed. |
| `archive_url` | text | empty (`/blog`) | Address of the post archive, starting with `/`, for the "All" chip, "All stories" and the back link on posts. |
| `post_toc` | on/off | on | The "On this page" list on posts. |
| `show_credit` | on/off | on | the “Powered by Hatamoto CMS” link to hatamoto.dev after the copyright in the footer |

## Colours and fonts

**Theme > Colours** drives the accent; the text and soft tints of the accent are derived from it, so any primary colour keeps readable contrast. The surrounding greys are a cool mist.

[Instrument Sans](https://fonts.google.com/specimen/Instrument+Sans) and [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono), both under the SIL Open Font License 1.1, self-hosted in `assets/fonts/` with their licences.

## Develop

From the root of the `hatamoto-themes` repository:

```sh
scripts/dev-site.sh blog themes/hanagasumi --serve   # a seeded local site with this theme
scripts/check.sh themes/hanagasumi                   # the full check
```

`dev/` is not part of the package.

## License

Apache-2.0, see [LICENSE](LICENSE).
