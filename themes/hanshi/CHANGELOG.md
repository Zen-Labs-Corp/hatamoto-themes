# Changelog

## 1.2.0

- The footer shows a “Powered by Hatamoto CMS” link to hatamoto.dev after the copyright. It replaces the old "Built with Hatamoto" line, which had no setting.
  Turn it off in the theme settings (`show_credit`, on by default).
  A builder footer part replaces the theme footer, so the link is absent on a site that uses one.

## 1.1.0

- Comments: when the owner turns comments on, posts and pages show the comment form and the thread
  below the text, styled with the theme's own type and colours in light and dark.
- Needs a Hatamoto core with comments; older cores refuse to install this version.

## 1.0.1

- The light and dark toggle moved from the header to the footer, next to the copyright line.

## 1.0.0

First release.

- Homepage with a lead post, a numbered index and a topics grid, paged at `/?page=N`.
- Pagination ruler, numbered pager, go-to-page box and arrow-key paging on every listing.
- Post layout with an index sidebar (scroll spy, reading progress, minutes left), a mobile index bar, numbered headings, author box, tags and related posts.
- Archive, topic, author and search pages grouped by month.
- Generated pattern covers for posts without a featured image.
- Search palette on `/` and `⌘K`.
- Settings for the accent, heading font, spacing, corners, colour mode, homepage and masthead.
- Opts in to `builder.tokens` and the header, footer, single and archive layout parts.
