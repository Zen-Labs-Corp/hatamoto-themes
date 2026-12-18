# Changelog

## 0.3.0

- The footer shows a “Powered by Hatamoto CMS” link to hatamoto.dev after the copyright.
  Turn it off in the theme settings (`show_credit`, on by default).
  A builder footer part replaces the theme footer, so the link is absent on a site that uses one.

## 0.2.0

- Comments: when the owner turns comments on, posts and pages show the comment form and the thread
  below the text, styled with the theme's own type and colours in light and dark.
- Needs a Hatamoto core with comments; older cores refuse to install this version.

## 0.1.0

- First version.
- Bento home with a highlighted headline, the newest post, the pile of coloured book spines, a newsletter tile, category chips and post cards.
- Single post with a colour-card header, contents chips, pull quote and previous/next tiles.
- Archive with a count pill, category chips, row cards and a pill pager; category, author, search and plain page layouts.
- A 404 with a toppled pile.
- Dark mode: follows the system with `auto`, and the header toggle switches it.
- Settings: `home_headline`, `recent_style`, `show_newsletter`, `corners` and `archive_path`, next to `color_mode` and `density`.
