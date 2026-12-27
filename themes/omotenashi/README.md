# Omotenashi

A calm, notice-board theme for small charities and nonprofits: causes, appeals, impact reports and volunteer roles

![Omotenashi](assets/screenshot.png)

A theme for [Hatamoto](https://hatamoto.dev), built for charity sites, small museums, galleries and heritage sites, and parish churches.

## Install

From the registry: **Theme > Themes > Available themes**, then **Install**, **Preview**
and **Activate**. From a terminal on the server:

```sh
hatamoto package install omotenashi-<version>.hmp
hatamoto theme activate omotenashi
```

Layouts and sections the theme does not ship come from the built-in theme, so every
page keeps rendering.

## Site types

| Site type | Since | Content types and the layouts the theme ships |
| --- | --- | --- |
| charity | 0.1 | causes, campaigns (appeals), impact reports and volunteer roles: a page and a list for each |
| museum | 0.3 | exhibitions (page and a list by date), objects (page and the collection browse), makers (page and list), appeals, admission (the tickets page with the Book a time widget), products (page and the shop) |

| parish | 0.3.2 | sermons (page, list with series, speaker and book filters), sermon series (page and list), groups (page with a join form, list with day, kind and audience filters), weekly notices (page and list) |

Pages of any other type, and every other site type, use the built-in theme's layouts with this
theme's look.

## Settings

**Theme > Themes > Omotenashi > Settings**:

| Setting | Default | What it does |
| --- | --- | --- |
| Colour mode | `light` | what a first visit shows: `light`, `dark` or `auto` (follows the system); visitors can still switch |
| Spacing | `comfortable` | `compact` tightens the space between sections |
| Header button text (`header_cta_label`) | `Donate` | the button at the end of the header, also visible on phones |
| Header button link (`header_cta_url`) | `/donate` | where the button goes; the **Settings > Theme header button** of the site wins when it is set |
| Heading weight (`heading_weight`) | `800` | `600`, `700` or `800` |
| Text on the accent colour (`on_accent`) | `light` | `dark` for a pale accent such as yellow |
| Notice line (`notice`) | `latest` | the line under the header: `latest` links the newest entry of a type, `text` prints your own line, `off` hides it; never shown on the header button's pages |
| Notice line: type to follow (`notice_type`) | `campaign` | content type slug for `latest` |
| Notice line: your text (`notice_text`) | empty | the line for `text` |
| Registered charity number (`registered_number`) | empty | printed in the footer trust line by the donations plugin |
| Nonprofit status (`nonprofit_status`) | empty | a schema.org NonprofitType such as `UKTrust`, printed in the same line |
| Apply page (`apply_url`) | `/get-involved/apply` | role pages link to `<apply page>?role=<slug>` |
| Book tickets bar link (`book_url`) | empty | the link of the bar that sticks to the bottom of phone screens (860px and narrower). Empty means no bar. It is never shown on the booking page itself. When set, the footer also prints the opening hours from **Settings > Business details** |
| Show “Powered by Hatamoto CMS” (`show_credit`) | `true` | the link to hatamoto.dev after the copyright in the footer |

Colours, fonts and corners follow **Theme > Colours and fonts**: paper is the background
colour, ink the text colour and accent the primary colour. Tints, lines and muted text are
mixed from paper and ink, so any palette stays coherent.

## Parish

For the `parish` site type (`site-types/parish`). Set these in **Theme > Themes > Omotenashi > Settings**
(the site type's seed does not set them yet): Header button text `Give`, Header button link `/donate`,
Notice line `off` (the "This week" times live on the home page and in the footer), Heading weight `700`.

- **Sermons.** `/sermons` filters with `?series=<slug>`, `?speaker=<name>` and `?book=<name>`. One filter is
  applied by the query (series first, then speaker, then book) and the others narrow its first 100 results, so
  combined filters on more than 100 sermons can miss some. Parish lists are small; the limit is deliberate.
  A sermon page has a native audio player when it has an audio file, a YouTube (no-cookie) or Vimeo embed
  when it has a video link (only when the site's embed allow-list permits the host; otherwise a link),
  the notes PDF, and the other sermons in its series. The series page lists its sermons, scheduled ones as "Coming".
- **Groups.** `/groups` filters with `?day=`, `?kind=` and `?audience=` (same rule as sermons). A group page shows the area, never an
  address, and an **Ask to join** button; the join form appears only on `?group=<slug>`, so the page stays a plain page otherwise.
  A closed group says so and shows no button.
- **Notices.** `/notices` leads with the newest week and lists earlier weeks. Notice pages offer the PDF.
- **This week.** With the event-calendar plugin and a `services` category the footer shows a "This week" box, and the plugin's
  week board on any page is styled. Without the plugin, or without services, the box is hidden.
- **Nested pages** (`nested-page`, the parish kit's type) get their title as the page h1 unless a block brings its own.

## Contrast

Measured WCAG contrast ratios of the default palettes (text needs 4.5:1, control borders 3:1):

| Pair | Light | Dark |
| --- | --- | --- |
| Ink on paper | 15.4 | 14.9 |
| Muted text (68% ink) on paper | 5.7 | 7.3 |
| Muted text on tint (7% ink) | 4.9 | 6.3 |
| Text on accent fill | 5.7 (white on #B83A26) | 5.2 (paper on #D9644D) |
| Link on paper (links are ink, underlined) | 15.4 | 14.9 |
| Accent fill against paper | 5.1 | 5.2 |
| Control border (55% ink) on paper | 3.8 | 4.5 |

The accent is only ever a fill; it is not used as text colour. Rules and dividers (22% ink)
are decoration, not a control border. In dark mode the text on the accent is the paper colour. When you set your own accent colour it is kept in dark mode (with the **Text on the accent colour** setting), so check it reads well on the dark paper; paper and ink still switch.

## The header button

The header carries one action button. The theme prints it from `header_cta_label` and
`header_cta_url` (or the site's own header button when set), so a parish can say "Give" and a
museum "Book tickets" with no template edit. **The header menu item whose link equals the
button link is not shown in the nav; the button is.** A kit can therefore keep a plain
"Donate" item in its menu.

## Plugins

The theme calls no plugin function. It calls four partials, each with an empty fallback in
`partials/plugin-fallbacks.html`, so pages render cleanly when the plugin is not installed:

| Partial | From |
| --- | --- |
| `plugin/donations/progress` | donations: appeal progress on campaign pages |
| `plugin/donations/trust` | donations: the registered-charity line in the footer |
| `plugin/donations/donate_button` | donations: the give button on cause and campaign pages |
| `plugin/share_buttons/links` | share-buttons: on campaign pages and the thank-you page |

### Plugin markup the theme styles

The donations plugin's class names are not fixed yet, so the theme styles by structure.
Plugin authors can align to these hooks (`assets/css/omotenashi-plugins.css`):

| Selector | Styles |
| --- | --- |
| `.om-appeal progress`, `dl`/`dt`/`dd`, `a` | progress bar, figures and the give link on campaign pages |
| `.om-give a` | the give link on cause pages |
| `.om-trust` | the footer trust line |
| `main fieldset`, `legend`, `label` with a radio, `input`, `select`, `button[type=submit]` | forms: radio groups as ledger rows with an accent bar on the chosen row, 44 px targets |
| `.om-share .share-buttons__list`, `.share-buttons__link` | share-buttons links |
| `.hm-stats__number`, `.hm-stats__label` | the core stats section |

Museum sites style these plugins' markup too (event-tickets, cart, members and event-calendar are
optional; every page renders without them):

| Plugin | What the theme does |
| --- | --- |
| event-tickets | the Book a time widget on the admission page (`/tickets`), and the weekly-times line |
| cart | the buy box on product pages (`cart_buy`), the shop's availability badge, and the cart, checkout and order pages |
| members | the pricing, sign-in, welcome and account sections |
| event-calendar | style only: the calendar widget and event cards |

**Calendar.** The theme cannot place the calendar by itself: add the **Event calendar** widget to the What's on
page in the page builder.

The base layout carries the `plugin-head` and `plugin-body` slots (popups and others).

## Museum notes

Some behaviour is reduced on purpose, because a theme cannot do more today:

- **Exhibition groups need JavaScript.** Templates have no "today". The server prints Always on and a dated
  list; a small script sorts the dated shows into Now, Coming soon and Past by the visitor's date and adds
  "Opens today" on a show's first day. With JavaScript off, every show is listed with its dates.
- **Images open full size in the browser.** An object's picture is a link to the full-size file, since the
  built-in lightbox is only for the page builder.
- **Opening hours** appear in the footer, from **Business details**, and only when the Book tickets bar link is set.
  The theme cannot highlight "open today" for the same reason as above.
- **Objects.** An object with a content note keeps its images closed behind a button; an object with image
  rights set to "no images" prints no picture anywhere; the Download link shows only for public domain, CC0 and CC BY.
- **Collection filters.** The collection page offers search, All and On display now. Filters by kind or period are not included.
- **Admission.** Without the event-tickets plugin the booking panel says how to ask for times.

## Sections

For `scripts/kit-theme-sections.txt` of the kits:

```
# omotenashi 0.3 (museum adds no section line): story_hero: headline,line,image,image_alt,caption,button_label,button_url,button2_label,button2_url; card_grid: heading,intro,schema,limit,link_label,link_url; stats (core): heading,stats[]; donate_form, designation_totals (donations plugin)
omotenashi story_hero
omotenashi card_grid
omotenashi donate_form
omotenashi designation_totals
omotenashi stats
omotenashi welcome_hero
omotenashi give_cta
omotenashi visit_cta
omotenashi sermon_latest
omotenashi event_upcoming
omotenashi page_cards
omotenashi live_player
```

Parish sections (0.3.2), props:

| Section | Props |
| --- | --- |
| `welcome_hero` | `headline`, `line`, `image`, `image_alt`, `caption`, `button_label`, `button_url`, `button2_label`, `button2_url` (the story hero) |
| `give_cta` | `heading`, `line`, `button_label`, `button_url` (default `/donate`) |
| `visit_cta` | `heading`, `address`, `note`, `button_label`, `button_url` |
| `sermon_latest` | `heading`, `link_label`, `link_url`; the newest sermon, nothing when there is none |
| `event_upcoming` | `heading`, `limit` (1 to 12, default 3), `link_label`, `link_url`; calendar events from today, nothing when none are due; a repeating event is not listed date by date |
| `page_cards` | `heading`, `parent` (a path such as `life-events`), `link_param` (cards link to the child page with `?<link_param>=<child slug>`) |
| `live_player` | `heading`, `video_url`, `note` |

## Extending for another kit

Add `layouts/single-<type>.html` and `archive-<type>.html` for new content types and a
stylesheet `assets/css/omotenashi-<kit>.css` (`omotenashi-parish.css` is the parish kit's); do not rewrite the base layout. The `om-card`
partial takes any entry (`dict "Item" . "H" 2 "Meta" "..." "Action" "..."`), so sermons
or groups reuse it. Exhibitions, objects, makers, appeals, tickets and products already have
layouts of their own (the museum site type); the `om-label` partial shows an object or product
whole on a mat.

## Credits

Fonts, all OFL-1.1 and self-hosted: Besley, Libre Franklin and Spline Sans Mono (licences in
`assets/fonts/`).

## Develop

From the root of the `hatamoto-themes` repository:

```sh
scripts/dev-site.sh charity themes/omotenashi --serve   # a seeded local site with this theme, live reload
scripts/check.sh themes/omotenashi                            # the full check: package, render, browser, screenshot
scripts/dev-site.sh museum themes/omotenashi --serve    # the museum site type; `dev/site-type` stays charity, so check.sh does not run it
```

`dev/` is not part of the package.

## License

Apache-2.0, see [LICENSE](LICENSE).
