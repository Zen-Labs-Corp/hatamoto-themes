# Changelog

## 0.4.2

- Venue price tables on phones: the table fits a narrow screen where it can; when it is wider, an edge shadow and a "Scroll sideways" line show that it scrolls, and the table can be reached and scrolled with the keyboard. Season dates no longer break in the middle of a date.
- New setting "Page title as the main heading" (`page_title_h1`, off by default): pages built from blocks without a hero get one main heading, the first text block's headline or the page name. Event venue sites should turn it on.
- Date calendar: larger state and price labels on phones, a whole-width day link, and space between months.
- Hotel, holiday home and tour pages are unchanged.

## 0.4.1

- Venue sections for an event venue site: space grid, capacity table, package cards, story cards, supplier list, video tour and a date check bar. Each shows only what the site has.
- Space page with capacities and prices, package and story pages, and styles for the quotes plugin's price table and date check, light and dark.
- Hotel, tour and home pages are unchanged.

## 0.4.0

- Homes: a room entry booked as a whole home (`stay_kind: entire_place`) shows "Homes", a facts row (sleeps, bedrooms, bathrooms, pets), a "See dates and prices" button to the stay-booking calendar, the area with a "View on a map" link (a plain link, nothing loads before a click) and the registration number when set. "In the home" names the amenities.
- Home cards show sleeps, bedrooms and pets and the plugin's from price; a list of homes fills every row (no empty places at the end of the grid).
- Styles for the stay-booking calendar (free, taken and no-arrival days are told apart by shape and text, not colour alone), the balance payment on My booking, the registration line and the house guide on /my-stay, light and dark.
- Hotel rooms and every other list are unchanged.

## 0.3.2

- The booking widget of the event-tickets plugin now uses the theme colours in light and dark mode. Secondary text, error text, field borders and the focus ring meet WCAG AA contrast on the tour panel.
- Form fields have borders with at least 3:1 contrast, so an empty field is visible: the widget's day, time and step buttons and fields, the booking bar, the stay-booking forms and the contact form.
- A homepage section with nothing to show yet (no tours, no guides, no reviews) no longer leaves an empty band, and the white and grey bands still alternate.

## 0.3.1

- When two header menu items link to the same page (for example "Tours" and "Book now" both to /tours), only the first is marked as the current page. Before, both were underlined.
- Menus with distinct links and hotel pages are unchanged.

## 0.3.0

- Tour pages (`tour` type): gallery, hook, a fact strip that shows only the facts the tour has, story, highlights, numbered route stops, included / not included / what to bring, accessibility, meeting point and guide cards.
- A booking panel on the tour page with the "From" price; drop the event-tickets **Book a time** widget on the tour's page body and it shows in the panel. Without it the panel shows your phone and email. On phones a bottom bar links to the panel.
- Tour list and guide list and guide pages; `tour_cards` and `guide_cards` sections for the homepage.
- A tours homepage hides the hotel booking bar.
- New optional setting `licence_line`: one line under the copyright in the footer.
- Hotel pages are unchanged.

## 0.2.0

- The footer shows a “Powered by Hatamoto CMS” link to hatamoto.dev after the copyright.
  Turn it off in the theme settings (`show_credit`, on by default).
  A builder footer part replaces the theme footer, so the link is absent on a site that uses one.

## 0.1.1

- Room cards and the room page show the room's price from the stay-booking plugin (its `room_from_price` section), styled as "from EUR 139 a night"; nothing shows without the plugin. The theme-own `from_price` room attribute is no longer read.

## 0.1.0

First release.

- Photo hero with a booking bar; the bar shows a plain phone and email line when no booking plugin is installed.
- Room list, room cards and room page with gallery, facts, amenity chips and from-price.
- Offer list, cards and page with image, summary and validity dates.
- Styles for the stay-booking plugin's pages (search, rooms, rates and extras, guest details, payment, confirmation, my booking, notices), in the theme's column with the same side margins on phones; online check-in pages styled ahead of that plugin part.
- A `booking_search` block on the home page moves into the hero booking bar.
- Offers with a rate code show a "Book this offer" button to `/book?rate=<code>`, on the offer page and the offer cards; the booking bar on an offer page keeps the rate.
- Sections `room_cards` and `offer_cards`: photo cards for the home rooms and offers bands.
- Built-in sections (facts, reviews, FAQ, contact, call to action) restyled to the home bands.
- Light and dark mode, a no-JS mobile menu, a white footer with a visit block, a 404 page.
- Settings: `color_mode`, `density`, `hero_scrim`, `show_booking_bar`.
- Menu locations `header` and `footer` with default items.
