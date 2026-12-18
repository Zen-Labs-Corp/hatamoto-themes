# Kawaakari

A docs-first theme with a three-column reader, quick search, callouts, copyable code and light and dark modes.

![Kawaakari](assets/screenshot.png)

A theme for [Hatamoto](https://hatamoto.dev), built for docs sites.

- **Three-column reader**: sidebar tree, article and an "On this page" rail with a scroll
  spy. Two columns from 60rem, one column below, with a drawer menu on phones.
- **Home** with an announcement bar, hero, big search form, path cards and a
  "Browse by section" grid with page counts.
- **Docs pages** with breadcrumb, eyebrow, lede, updated date, heading anchors, callouts
  (note, tip, warning, danger), code cards with a language chip and a Copy button, tables,
  next-step cards, previous and next links and section index pages.
- **Search** in the header, on the home page and on the 404 page; a results page with
  highlighted terms. With the docs tools plugin, `Ctrl K` or `/` opens a search dialog with
  grouped results and All, Guides and Reference tabs.
- **Light, System and Dark** switch in the footer and the drawer, applied before first paint.
- **Design tokens**: colours, fonts and corners follow `--hm-*`, so
  **Theme > Colours and fonts** restyles it.

Everything works without JavaScript. The scripts add the mode switch, code card bars,
heading anchors, the scroll spy and the search dialog. They are served from the site itself
(`csp.strictScripts`); Inter is self-hosted and nothing loads from another host.

## Install

From the registry: **Theme > Themes > Available themes**, then **Install**, **Preview**
and **Activate**. From a terminal on the server:

```sh
hatamoto package install kawaakari-<version>.hmp
hatamoto theme activate kawaakari
```

Layouts and sections the theme does not ship (archives, taxonomies, authors, other
entity pages) come from the built-in theme, so every page keeps rendering.

## Settings

**Theme > Themes > Kawaakari > Settings**:

| Setting | Default | What it does |
| --- | --- | --- |
| Colour mode | `auto` | what a first visit shows: `light`, `dark` or `auto` (follows the system); visitors can switch with Light, System and Dark |
| Spacing | `comfortable` | `compact` tightens the space between sections |
| Accent colour | `#2F5BD3` | links, active items and highlights; a hex colour, empty uses the default |
| Invert the logo in dark mode | off | turns a dark-ink logo (transparent background) light in dark mode; leave off when the logo already reads on both backgrounds |
| Version label | empty | a chip next to the logo; empty hides it |
| Announcement | empty | text of the bar above the header; empty hides the bar |
| Announcement link | empty | makes the announcement a link |
| Repository link | empty | shows a GitHub icon in the header and the drawer |
| Edit link base | empty | joined with each page's source path to show "Edit this page"; empty hides it |
| Copy page and AI menu | on | the Copy page menu and the "Use with AI" block in the rail |
| Ctrl K and / open search | on | the keyboard shortcuts and the `Ctrl K` hint in the search fields |
| Show “Powered by Hatamoto CMS” | on | the link to hatamoto.dev after the copyright in the footer |

The header and footer show the logo set in **Settings > General** (a wide wordmark works, it is drawn 24 px
high) and keep the site name for screen readers only: when a logo is set it replaces the visible name,
like the built-in theme. Without a logo they show the small mark and the name.

Colours, fonts and corners follow **Theme > Colours and fonts**; a primary colour set there wins
over the accent setting.

## Notes

- **Docs tools.** The search dialog, the Copy page menu, the rail's Markdown link and the
  feedback form need the docs tools plugin. The theme asks `/p/doc-tools/ping` once, after the
  visitor's first interaction (never while the page loads), and keeps the answer for the session.
  The feedback form and the Copy page button show by default and hide when the plugin does not
  answer; the Markdown links and the AI items show only after the plugin answered. The search
  dialog opens only then too. Every search field stays a plain form to `/search`. With JavaScript
  off the feedback form shows; Copy page and the Markdown links need JavaScript.
- **Feedback.** The form posts to the plugin; the privacy line shows the retention days the plugin
  reports.
- **Code highlighting** comes from the core `code.highlight` flag this theme declares. Older cores
  ignore the key and show plain code cards.
- **Preview colour.** A site's own primary colour (for example from the setup form) is a token and
  wins over the accent setting, so a preview can show another accent than the default.
- **Colour mode.** The choice is stored in the browser as `hm-theme`; System stores `system` and follows the
  system whatever the owner default; with nothing stored the owner default applies.

## Develop

From the root of the `hatamoto-themes` repository:

```sh
scripts/dev-site.sh docs themes/kawaakari --serve   # a seeded local site with this theme, live reload
scripts/check.sh themes/kawaakari --screenshot       # package, render, browser checks, registry screenshot
node themes/kawaakari/dev/smoke.mjs <base-url> <shots-dir>   # interactive smoke test, see dev/README.md
```

`dev/` is not part of the package.

## License

Apache-2.0, see [LICENSE](LICENSE).
