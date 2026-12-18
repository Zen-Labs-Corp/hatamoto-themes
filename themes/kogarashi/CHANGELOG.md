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

### Added

- Split-screen shell: a fixed midnight panel with the wordmark, headline, topics and footer, beside a scrolling content column.
- Home with a grid of post cards, a featured first card and pagination.
- Single post with the cover, title and byline in the panel, a reading column, tags and newer/older cards.
- Topic, tag, author, archive and page layouts, search and a 404 page.
- Burger menu with navigation, topics and a subscribe button.
- Dark mode derived from the owner colours, with a header toggle.
- Settings: `color_mode`, `panel_image`, `panel_side`, `grid_columns`, `show_excerpts` and `density`.
- Self-hosted Hanken Grotesk and Fraunces.
