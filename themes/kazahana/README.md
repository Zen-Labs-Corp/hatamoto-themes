# Kazahana

Newsletter publication theme in a plain Geist style: white, grey and black, one column of posts with summaries and a lock on paid posts, and a plan card at the cut. Built for blogs, newsletters and podcasts.

![Kazahana](assets/screenshot.png)

A theme for [Hatamoto](https://hatamoto.dev), built for reading-first publications.

Requires Hatamoto 1.5.6 or newer.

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
- A one-bar header: the site name, your menu links, Sign in and Subscribe. On small screens the Menu button holds the menu, topics, reader links and search.
- A one-column front page: the site name, tagline, email field and price line, then the latest posts (title, two-line summary, author, date, reading time, a lock on paid posts) and a link to all posts.
- Single posts with a byline, a full-width cover, a narrow reading column, an optional drop cap, an author card, related posts and an older/newer pair. Footnotes stay as the numbered list at the end of the post.
- Styles for the editor's footnotes, pull quotes, galleries, tables, audio and file blocks, and Paid and Members marks. A post with no credited person is signed with the site name.
- For a members plugin: the cut and the gate card, and the sign-up, sign-in, welcome, account and pricing sections in the theme's type and colours. When the plugin sends its plans, the gate card is a plan picker (Monthly or Yearly, one row per plan, the email field and one button) that works without JavaScript; without plan data it is the plain card with See plans or Join free.
- Episodes: a numbered episode list and an episode page with season, number, length, an audio player with -15 s, +30 s and speed buttons (only when the episode has audio) and the transcript in a disclosure.
- Author pages with a photo or an initial, and the post archive grouped by month with a jump list.
- Light and dark. JavaScript is used for the colour toggle and the signed-in header; everything works without it.

## Settings

**Theme > Themes > Kazahana > Settings**. Every setting has a default.

| Setting | Type | Default | What it does |
| --- | --- | --- | --- |
| About card (`show_intro`) | on/off | on | The masthead at the top of the front page: site name, tagline, email field and price line. Off keeps a hidden site-name heading. |
| Most read on the front page (`most_read`) | `views`, `start_here`, `off` | `views` | Kept for compatibility, no longer shown. |
| Drop cap (`drop_cap`) | on/off | on | A large first letter on posts. |
| Topics in the header (`header_topics`) | on/off | on | Your categories in the Menu button on small screens. |
| Dateline (`header_dateline`) | on/off | on | Kept for compatibility, no longer shown. |
| Sign in and account links (`members_links`) | on/off | off | Sign in next to Subscribe, and Sign in and Account in the menu and footer. Subscribe then goes to `/subscribe`. Turn on when a members plugin serves `/signin`, `/account` and `/subscribe`. |
| Signed-in reader in the header (`members_session`) | on/off | on | With Sign in and account links on, a signed-in reader sees their name and Account, Saved posts and Sign out. Needs a members plugin that answers `/p/members/session`. |
| Price line under the sign-up field (`rail_price_line`) | text | empty | A short line under the email field of the masthead, for example "Free. Pro is 90 EUR a year:", followed by a link to `/subscribe`. Shown only with Sign in and account links on. Empty hides it. |
| Colour mode (`color_mode`) | `light`, `dark`, `auto`, `institutional` | `auto` | What a first visit shows; `auto` follows the system; `institutional` is a high-contrast light palette for associations (dark through the toggle keeps high contrast). Visitors can still switch with the header toggle. |
| Spacing (`density`) | `comfortable`, `compact` | `comfortable` | `compact` tightens the space between sections. |
| Show “Powered by Hatamoto CMS” (`show_credit`) | boolean | `true` | the link to hatamoto.dev after the copyright in the footer |

Colours, fonts and corners follow **Theme > Colours and fonts**. The theme ships Geist and Geist Mono (SIL OFL-1.1), self-hosted.

## Menus

The theme has one extra location, **Start here**. It is empty until you add items and is kept for compatibility; the front page no longer lists it.

## Subscribe

The Subscribe button in the header and the front page lead to the same place: the site's own
header button (Site settings) when it is set, then `/subscribe` when Sign in and account links is
on, otherwise the feed at `/feed.xml`. With Sign in and account links on, the masthead has an
email field that posts to `/p/members/signup`, so it needs a members plugin that serves it.
Without that setting it has the Subscribe button. To put a sign-up form on other pages, add the
members plugin's sign-up section and the theme styles it.

## Courses

With the members plugin's courses the theme styles:

- the course list at the archive, as cards;
- the course page: facts, the price card and the outline beside the course's own blocks;
- the lesson page: the course outline as a side rail (in place on phones, height-limited), Mark complete, previous and next;
- locked lessons: "This lesson is part of <course>" with Enrol now;
- My courses on the account page, the enrol page and a printable certificate.

A home page with no posts shows a featured course band. There is no new setting.

## Association pages

With the members plugin's directory, profiles, dues and account listing, the theme styles:

- the member directory (search, filters, A to Z, pages; it works without JavaScript) and the member profile;
- dues: the plans, "Pay by card" and the invoice form that opens from "Send an invoice";
- the account page: the directory listing form and the renewal line;
- the resource library: `archive-resource` and `single-resource`, with a type and year line, the gate at the cut, and a Download row for readers who may open the file;

These styles load only on pages that show association content. The Institutional colour mode (Colour mode setting) is a calm high-contrast palette, light and dark through the toggle; it loads them on every page, and only with it the event details, event card and ticket blocks and the core team section for a board page are styled. There is no new setting.

## Podcast

Every episode page with audio, whether or not it has a type or guests, plays it with -15 s, +30 s, play/pause, a speed button (1x, 1.25x, 1.5x, 2x) and a seek bar; without JavaScript it shows the browser's own player. It lists the episode's guests (links to `/guests/<name>`) and folds the transcript under `#transcript`; opening the page with that hash unfolds it. Paid episodes show the gate instead of the player and the transcript to readers without access.

- Guests: `single-guest` and `archive-guest` for a content type `guest`; episodes reference guests in a `guests` list. The guest page lists every episode with that guest.
- Seasons: `/episodes?season=2` lists one season, with season chips above the list when there are two or more.
- Trailers and bonus episodes carry a label in the list.

| Section | Fields |
|---|---|
| `episode_hero` | heading, schema (default `episode`) |
| `episode_list` | heading, schema, limit (1-24, default 6), more_label |
| `listen_links` | intro, apple_url, spotify_url, youtube_url, pocketcasts_url, overcast_url, feed_url (default `/p/members/podcast.xml`), copy_label |

There is no new setting. The new parts appear when an episode has a Type or Guests; episodes without them look as before. The podcast styles and the player script load only on pages that need them.

## Develop

From the root of the `hatamoto-themes` repository:

```sh
scripts/dev-site.sh publisher themes/kazahana --serve   # a seeded local site with this theme, live reload
scripts/check.sh themes/kazahana --screenshot         # the full check, and rewrites the registry screenshot
themes/kazahana/dev/podcast-site.sh --serve           # the podcast site type with this theme
```

`dev/` is not part of the package.

## License

Apache-2.0, see [LICENSE](LICENSE).
