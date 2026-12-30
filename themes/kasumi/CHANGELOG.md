# Changelog

## 0.2.5

- The `location_card` section on the Locations page lists every location, one card after the other. Before, it showed only the first.
- Pricing and other tables of up to four columns wrap on a phone instead of scrolling sideways, so there is no scroll area a keyboard cannot reach. Wider tables still scroll.
- Room hold page on a desktop screen: the "Let go of this room" button no longer sits on top of the house-rules checkbox and the Pay buttons, so a visitor using a mouse can accept the rules and pay. Phone layout and all other pages are unchanged.

## 0.2.4

- Coworking pages: a space page (photos, capacity, size, equipment, booking line, location), a spaces list and a location page (address, visitor and member hours, getting here, parking, step-free access, map link, the spaces there).
- Sections `space_cards` and `location_card`; styles for the class-booking day-pass date strip, meeting-room grid, room booking line, plan card lines and allowance cards.
- A phone bar "Day pass / Book a room" on the home, space and location pages of sites with spaces.
- The colour preset gains `bright`. No new settings; `studio` stays the default.
- Studio and club pages are unchanged.

## 0.2.3

- Match pages (`/matches/<slug>` from the Fixtures plugin): competition and round, the two sides, kick-off date and time, the result once played, and the plugin's venue with directions, last meeting and Add to calendar. Before, a match page showed the entry's creation date and no match details.
- Sponsor strips: every team with a sponsor now appears in the logo strip (on Sponsors and the home "Our sponsors" strip); a sponsor without a logo shows as its name, linked to the sponsor's site. A sponsor already in the strip, or shared by several teams, is printed once. Sites without teams are unchanged.
- Studio pages are unchanged. No setting changes.

## 0.2.2

- Club pages: team page (section and level, training, coach contact, fixtures and results from the Fixtures plugin, team sponsor) and teams grouped Senior, Junior, Masters, Social, Other; venue page with address, map link, parking, surfaces and access notes, and a venues list.
- Home: `results_strip` section (the club's last played matches with W, D or L; other clubs' results are skipped); styles for the Fixtures plugin's next match, fixtures, results and league table (readable on phones: P W D L GD Pts, W/D/L as letters) and for the sponsor logo strip (ruled cells, full-colour logos; this applies to any site that adds a logo strip).
- Members join, account and household sections in kasumi's look.
- Team pages print one `SportsTeam` JSON-LD node.
- Post pages: the featured image no longer overflows a 390 px screen by 4 px.
- New settings: `sport_name` (for team JSON-LD) and `status_bar` (paints the Popups announcement bar in the club colour; off by default). Studio pages are unchanged, except that a logo strip block now gets the ruled cells.

## 0.2.1

- Release only: the 0.2.0 tag pointed at a commit before the redesign. 0.2.1 is the same theme as the 0.2.0 entry below, tagged on the commit that contains it. No setting or layout changes.

## 0.2.0

- Redesign to the approved kasumi design pass: condensed display type, ruled 12-column grid, square frames, accent offer band, no alternating bands.
- Home: split hero with facts and highlighted words, three-column offer band, kinds with photos, first-class steps, framed teacher tiles, visit band.
- Inner pages: breadcrumbs and a page head; class page with spec row, next sessions, taught-by pair and try-next rows; teacher page with framed portrait, this week and teaches; pricing columns and compare table; visit page.
- Booking: live board and rows, week grid from 900px, agenda on phones, summary-and-form sheets, pay option rows, booked screen, late-cancel panel, account rows.
- Phone: full-screen menu sheet and a bottom action bar.
- New settings (optional, defaults keep the studio look): preset, paper, ink, status, status_url. Released settings unchanged.
- Fonts: IBM Plex Mono 400/500 updated, 600 added (OFL, self-hosted).
- intro_offer: new optional props accent, facts, offerHeading, offerText.
- The footer shows a “Powered by Hatamoto CMS” link to hatamoto.dev after the copyright.
  Turn it off in the theme settings (`show_credit`, on by default).
  A builder footer part replaces the theme footer, so the link is absent on a site that uses one.
- Accessibility: every page keeps one h1 (also pages whose first content block repeats the page name); focus rings are square and visible on the Today link, day tabs, bottom bar and menu sheet; no horizontal scroll at 390 px with long button labels or prices.
- Class tint comes from the category name (no query per row); the footer shows the phone number again.
- Removed the unused km-listing partial.

## 0.1.1

- Booking: on the pay step each pass or membership option shows its radio on the same line as its name, in normal case; the terms checkbox too.
- Home: a block with nothing to show (no classes, no team, reviews not set up yet) no longer leaves an empty band; the bands still alternate.
- Header: when two menu items point at the same page, only the first one (dropdown items included, up to three levels) is marked as the current page, in the bar and in the phone menu.

## 0.1.0

- First version: a photo-led theme for classes and boutique fitness.
- Home with a photo hero (`intro_offer`), a "today" strip, class and team cards, bands and a call to action.
- Class and instructor pages and archives, built on shared card partials.
- Styling for the class-booking plugin: schedule, book, sign-in and account pages, pricing.
- Settings: colour mode, density, primary and secondary colours with computed text contrast, and a crest image.
- 404 page, and a dark mode with a header toggle.
