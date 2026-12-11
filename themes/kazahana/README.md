# Kazahana

Newsletter publication theme with a nameplate header, Newsreader headlines, post rows with summaries and access marks, margin notes and a gate card at the cut, in warm paper and camellia red. Built for blogs, newsletters and podcasts.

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
- A nameplate header: the site name in italic over a double rule, an issue line (post count, date of the latest post, tagline), Subscribe, Sign in and your menu with topics. Post pages get a slimmer bar. On phones the menu and topics are one scrolling line, with a small Menu button for the rest.
- A front page with the newest post as the lead story, a Most read strip, a Latest and Top switch, post rows, a subscribe block after the third row and a side column (about card, Start here, latest episode, who writes it).
- Single posts with a byline, a full-width cover, a 680 px column, a red drop cap (optional), an author card, related posts and an older/newer pair.
- Margin notes: footnotes sit in the margin on wide screens and open on a tap on small ones. Without JavaScript the numbered list at the end of the post is used.
- Styles for the editor's footnotes, pull quotes, galleries, tables, audio and file blocks, and Paid, Members and Free marks. A post with no credited person is signed with the site name.
- For a members plugin: the cut and the gate card, and the sign-up, sign-in, welcome, account and pricing sections in the theme's type and colours. When the plugin sends its plans, the gate card is a plan picker (Monthly or Yearly, one row per plan, the email field and one button) that works without JavaScript; without plan data it is the plain card with See plans or Join free.
- Episodes: a numbered episode list and an episode page with season, number, length, a native audio player (only when the episode has audio) and the transcript in a disclosure.
- Author pages with a photo or an initial, and the post archive grouped by month with a jump list.
- Light and dark. JavaScript is used for the colour toggle, the margin notes and the signed-in header; everything works without it.

## Settings

**Theme > Themes > Kazahana > Settings**. Every setting has a default.

| Setting | Type | Default | What it does |
| --- | --- | --- | --- |
| About card (`show_intro`) | on/off | on | The about card with the tagline, the page text and topics: in the side column on wide screens, below the posts on phones. Off keeps a hidden site-name heading. |
| Most read on the front page (`most_read`) | `views`, `start_here`, `off` | `views` | `views` lists the posts read most in the last 30 days. `start_here` lists the links of the Start here menu. `off` hides the strip and the Top switch. |
| Drop cap (`drop_cap`) | on/off | on | A large red first letter on posts. |
| Topics in the header (`header_topics`) | on/off | on | Your categories in the menu row under the site name. |
| Dateline (`header_dateline`) | on/off | on | The issue line under the site name: the post count, the date of the latest post and the site tagline. |
| Sign in and account links (`members_links`) | on/off | off | Sign in next to Subscribe, and Sign in and Account in the menu and footer. Subscribe then goes to `/subscribe`. Turn on when a members plugin serves `/signin`, `/account` and `/subscribe`. |
| Signed-in reader in the header (`members_session`) | on/off | on | With Sign in and account links on, a signed-in reader sees their name and Account, Saved posts and Sign out. Needs a members plugin that answers `/p/members/session`. |
| Price line under the sign-up field (`rail_price_line`) | text | empty | A short line under the email field of the about card, for example "Free. Pro is 90 EUR a year:", followed by a link to `/subscribe`. Shown only with Sign in and account links on. Empty hides it. |
| Colour mode (`color_mode`) | `light`, `dark`, `auto` | `auto` | What a first visit shows; `auto` follows the system. Visitors can still switch with the header toggle. |
| Spacing (`density`) | `comfortable`, `compact` | `comfortable` | `compact` tightens the space between sections. |

Colours, fonts and corners follow **Theme > Colours and fonts**.

## Menus

Besides the header and footer menus the theme has one location, **Start here**. Add links to
your best posts there and they show in the side column of the front page (and in the Most read
strip when you set it to Start here). It is empty until you add items.

## Subscribe

The Subscribe button in the header, the subscribe block on the front page, and the about card
all lead to the same place: the site's own header button (Site settings) when it is set,
then `/subscribe` when Sign in and account links is on, otherwise the feed at `/feed.xml`.
With Sign in and account links on, the about card in the side column of the front page has an
email field that posts to `/p/members/signup`, so it needs a members plugin that serves it. Without
that setting the card has the Subscribe button. To put a sign-up form on other pages, add the
members plugin's sign-up section and the theme styles it.

## Develop

From the root of the `hatamoto-themes` repository:

```sh
scripts/dev-site.sh publisher themes/kazahana --serve   # a seeded local site with this theme, live reload
scripts/check.sh themes/kazahana --screenshot         # the full check, and rewrites the registry screenshot
```

`dev/` is not part of the package.

## License

Apache-2.0, see [LICENSE](LICENSE).
