# Wabisabi

SaaS landing theme in white, neutral grey and one green: a product shot on a green field, bento features, pricing, customer stories, a blog in grid or list, and a changelog.

![Wabisabi](assets/screenshot.png)

A theme for [Hatamoto](https://hatamoto.dev), built for landing sites.

## Install

From the registry: **Theme > Themes > Available themes**, then **Install**, **Preview**
and **Activate**. From a terminal on the server:

```sh
hatamoto package install wabisabi-<version>.hmp
hatamoto theme activate wabisabi
```

Layouts and sections the theme does not ship come from the built-in theme, so every
page keeps rendering.

## What is in it

- **Pages from built-in sections:** home, pricing (tiers and compare table), customers, a service page, all built in the page builder from hero, features, stats, pricing, testimonials, FAQ and call-to-action sections.
- **Blog:** `/blog` shows a grid; `/blog?view=list` shows a list. The Grid / List switch is two plain links, so it works without JavaScript, and the pager keeps the chosen view.
- **Plain pages** (privacy, terms) with an "On this page" list, a single-post layout with a contents list, author box and related posts, search, and a 404 that suggests recent posts.
- **Dark mode** with a header toggle; the first visit follows the colour mode setting.

## Settings

**Theme > Themes > Wabisabi > Settings**:

| Setting | Default | What it does |
| --- | --- | --- |
| `color_mode` | `auto` | what a first visit shows: `light`, `dark` or `auto` (follows the system); visitors can still switch |
| `density` | `comfortable` | `compact` tightens the space between sections |
| `app_url` | empty | your product's dashboard; the header's **Dashboard** link points here. When empty, **Sign in** and **Dashboard** are both hidden |
| `signin_url` | empty | where **Sign in** goes; falls back to `app_url` |
| `cta_label` | empty | text of the primary button; empty uses the site's header button, then `Start free` |
| `cta_url` | empty | link of the button, the footer sign-up link, the 404 page and the post tile; empty uses the site's header button, then `/#pricing` |
| `status_url` | empty | shows a status pill in the footer |
| `status_label` | `Status` | the words in the status pill |
| `capture_text` | empty | grey hint beside the footer sign-up button, such as an example email |
| `newsletter_title` | empty | heading of the tile at the end of every post; the tile is hidden when empty |
| `newsletter_text` | empty | the line under that heading |
| `footer_tagline` | site tagline | the line under the footer logo |
| `show_credit` | `true` | the “Powered by Hatamoto CMS” link to hatamoto.dev after the copyright in the footer |

Colours, fonts and corners follow **Theme > Colours and fonts**; the greens are derived from the primary colour.

## Own sections

- **Media and text** (`ws_media`): an image beside text, with an optional big figure such as `94%`. Fields: `eyebrow`, `figure`, `heading`, `body`, `note`, `image`, `imageAlt`, `layout` (`image-right` or `image-left`), `ctas` (`text`, `url`).
- **Changelog** (`ws_changelog`): a list of `releases`, each with `date`, `version`, `title`, `body`, `image`, `imageAlt` and `changes` (`kind` new, improved or fixed, and `text`). Put it on a page at `/changelog`.

## Fonts

Inter and JetBrains Mono, self-hosted under `assets/fonts/`, both SIL OFL 1.1 (licence files next to the fonts).

## Develop

From the root of the `hatamoto-themes` repository:

```sh
scripts/dev-site.sh landing themes/wabisabi --serve   # a seeded local site with this theme, live reload
scripts/check.sh themes/wabisabi                      # the full check: package, render, browser, screenshot
```

`dev/` is not part of the package.

## License

Apache-2.0, see [LICENSE](LICENSE).
