# Itadakimasu: design brief

- Site type: restaurant
- One line: A type-led theme for independent restaurants and cafes: dated menus, booking, private dining and gift cards.

## Who the site is for

Independent restaurants, cafes and bars that take bookings, serve a menu that changes,
rent a private room or sell gift cards. A sibling theme for wineries extends it later.

## Vibe (three words, and what it is NOT)

Printed, warm, calm. Not a glossy full-screen photo hero, not a dark nightclub look, not
a template with rounded cards and shadows.

## References

Direction only: a printed menu card, a restaurant receipt (the booking summary is a
perforated "chit"), a hand-set wine list. No markup, copy or photos are taken from anywhere.

## Palette (light and dark, contrast checked)

Warm paper, near-black ink, one accent. Two presets: rust (default) and claret. Dark mode
uses derived tokens of the same hues. Text and accent pass WCAG AA on their grounds.

## Type (heading, body, mono; self-hosted, OFL)

Young Serif for headings and prices, EB Garamond for text, both OFL-1.1 and shipped in
`assets/fonts/`. Old-style numerals in running text, lining tabular numerals for times and prices.

## Signature details

- A service line under the header (today's note, hours note).
- Perforated "chit" summaries for bookings and gift cards.
- A fixed Book / Menu / Call bar on phones, plain HTML and CSS.
- Dated menus with dotted price rules; sold-out items struck through with the words "sold out".

## Must-haves and out of scope

Must: no JavaScript needed, sharp corners, no shadows, hours from the business profile with
a fallback to the site hours, every table-booking section styled, winery-ready neutral names
(an empty age-overlay hook, a separate product-card partial).
Out of scope for 0.1.0: a drawn map, an Instagram feed, an "open now" computation, photos.
