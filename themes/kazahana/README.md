# Kazahana

Editorial publication theme with a masthead and topic strip, big EB Garamond headlines, hairline meta rows and a pine signup band, in snow white and camellia red. Built for blogs, newsletters and podcasts.

![Kazahana](assets/screenshot.png)

A theme for [Hatamoto](https://hatamoto.dev), built for reading-first publications.

## Install

From the registry: **Theme > Themes > Available themes**, then **Install**, **Preview**
and **Activate**. From a terminal on the server:

```sh
hatamoto package install kazahana-<version>.hmp
hatamoto theme activate kazahana
```

Layouts and sections the theme does not ship come from the built-in theme, so every
page keeps rendering.

## What it ships

- Home, single post, plain page, archive, topic and tag, author, search and 404 layouts.
- A centred italic masthead with a red dot, a hairline row with your menu and topics, and a dateline (date of the latest note and your tagline). On small screens the menu is a pine panel that works without JavaScript.
- A front page with a masthead line, the newest post as the lead story, a row per section (category) with its three latest posts, and a pine signup band. Sites without categories get a grid of recent notes and the archive as a two-column list instead. The optional pine intro block is still there (see Settings).
- Single posts with a wide image, a sticky "On this page" list built from the h2 headings (shown when there are two or more), a red drop cap, an author row and an older/newer pair.
- Styles for the editor's footnotes, pull quotes, galleries, audio and file blocks, and Paid and Members tags on posts. A post with no credited person is signed with the site name.
- For a members plugin: the gate card at the cut of a paid or members-only post, and the sign-up, sign-in, welcome, account and pricing sections in the theme's type and colours.
- Episodes: an episode page with season, number, length, a native audio player (only when the episode has audio) and the transcript in a disclosure, and an episode list with numbers and lengths.
- Author pages with a photo or an initial, and the post archive grouped by month with a jump list.
- Lists with dated rows, thumbnails, topic filters and a Newer/Older pager.
- Light and dark. No JavaScript is needed for anything except the colour toggle.

## Settings

**Theme > Themes > Kazahana > Settings**. Every setting has a default.

| Setting | Type | Default | What it does |
| --- | --- | --- | --- |
| Intro block (`show_intro`) | on/off | on | The pine block with the tagline, topics and latest notes on the home page. Off keeps a hidden site-name heading. |
| Drop cap (`drop_cap`) | on/off | on | A large red first letter on posts. |
| Topics in the header (`header_topics`) | on/off | on | Your categories in the header row, and as a strip on small screens. |
| Dateline (`header_dateline`) | on/off | on | The date of the latest note and the site tagline, left of the site name on wide screens. |
| Sign in and account links (`members_links`) | on/off | off | Sign in next to Subscribe, and Sign in and Account in the menu and footer. Turn on when a members plugin serves `/signin` and `/account`. |
| Colour mode (`color_mode`) | `light`, `dark`, `auto` | `auto` | What a first visit shows; `auto` follows the system. Visitors can still switch with the header toggle. |
| Spacing (`density`) | `comfortable`, `compact` | `comfortable` | `compact` tightens the space between sections. |

Colours, fonts and corners follow **Theme > Colours and fonts**.

## Subscribe

The red header button, the front page band and the footer all lead to the same place: the
site's own header button (Site settings) when it is set, otherwise the feed at `/feed.xml`.
The theme prints no sign-up form. With a members plugin, add its sign-up section to any
page and the theme styles it.

## Develop

From the root of the `hatamoto-themes` repository:

```sh
scripts/dev-site.sh publisher themes/kazahana --serve   # a seeded local site with this theme, live reload
scripts/check.sh themes/kazahana --screenshot         # the full check, and rewrites the registry screenshot
```

`dev/` is not part of the package.

## License

Apache-2.0, see [LICENSE](LICENSE).
