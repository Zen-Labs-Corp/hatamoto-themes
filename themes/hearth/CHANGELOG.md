# Changelog

## 2.1.0
- New settings, all optional: Call bar on phones, Call bar: call button, Call bar: quote button, Call bar: quote address, Phone number in the header, Licence line, Price prefix.
- Sites with a phone number now show it in the header and, on phones, a call bar. Turn them off with Phone number in the header and Call bar on phones. The call bar's quote button leads to /get-a-quote by default: change or empty Call bar: quote address if your site has no such page.
- New sections: Emergency strip, Service cards, Before and after, Accreditations, Guarantee.
- Prices on service lists (entry list and service cards), licence line in the footer, styles for the Quotes and Service booking plugin pages.

## 2.0.0

A new look built on the IBM Carbon design system. This is a major release: two settings were removed.

- Removed settings: Footer grain (`footer_grain`) and House outline on the hero (`hero_house_mark`). Values stored for them are ignored.
- New settings: Grid lines on the hero (`hero_grid_lines`, on) and Photo tone (`photo_tone`, mono or natural, mono).
- Grey and ink palette with one accent (light: white, dark: Gray 100), IBM Plex Sans and Plex Mono instead of Figtree, a 16-column grid, square 48px buttons and Carbon form fields.
- Dark 48px shell header with an accent underline on the current page and a full-height header button; a side panel menu on small screens that works without JavaScript.
- Home sections redrawn: photo hero with a card and caption, centred logo row, centred statement, photo cards, stats over a photo, case study with a before and after table, progress steps, one large quote with logo tabs, post tiles, FAQ with a contact card, photo call-to-action band.
- New section options (all optional): hero card and third button; content `statement` layout; photo and alt text on features; link and link text on card columns; photo, logo, button and before/after rows on split; background photo on stats; `progress` and `timeline` layouts and done steps on process steps; logo per testimonial; side card on FAQ; `anchors` style on link directory; eyebrow and photo on call to action.
- Service pages: at-a-glance hero, sticky anchor bar, a week-by-week timeline chart, data tables and a single-price box.
- New archive, category, post (sticky table of contents, author box), search and 404 layouts.
- Large "Let's talk." footer on the dark background with link columns and Back to top.
- Service pages: the anchor bar sits directly under the hero and underlines the section being read; the content section has a `figure` layout (photo with a caption). Archive rows with two posts fill the width; hero buttons stack full width on small screens.
- The footer shows a “Powered by Hatamoto CMS” link to hatamoto.dev after the copyright. Turn it off with the `show_credit` setting (on by default). A builder footer part replaces the theme footer, so the link is absent on a site that uses one.

## 1.1.0

- Comments: the comment form and thread on posts and pages now use Hearth's own type, colours and
  underlined fields instead of the core's default look. They show only when comments are on.

## 1.0.0

- Figtree type, a paper and terracotta palette, light and dark modes.
- Sticky header with an outlined button and a menu that works without JavaScript.
- Split hero with an optional house outline, dark features band, hairline process and FAQ rows, photo call-to-action band.
- Split sections with a full-bleed dark panel, styled content, pricing, team and contact sections.
- Blog archive, post, search and 404 pages in the same style.
- Terracotta footer band with grain, headline, contact details and a back-to-top control.
- Nine settings for the header button, footer text and decorations.
