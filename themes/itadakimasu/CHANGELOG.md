# Changelog

## 0.3.2

- Fix: pages built from sections (Tastings, Visit, About, Subscribe, Private events, Pouring, Cart, Checkout, Trade, FAQ) had no page heading for screen readers. Each now has one h1 with the page title, hidden from sight, unless a section on the page prints its own.
- Fix: the age confirmation form now has the keyboard focus when it opens (the first date field, or the Yes button), so a keyboard user can answer at once.
## 0.3.1

- Event pages of the event calendar now use the theme's own page: the event's date and time (not the day it was published), the venue, the description, then the event's blocks (where the Event details and Tickets widgets go) and a short list of facts: price, tickets, lineup, online or in person. Cancelled, postponed and rescheduled events say so in words, and the Get tickets link is left out when an event is cancelled, postponed or sold out.

## 0.3.0

- For wineries, breweries and distilleries (the `winery` site type): the age confirmation form is styled, there are a shop page and product pages with a currency symbol setting, and the cart, club (members), events and tickets pieces take the theme's look.
- New settings: Dated list style (a compact pouring list), Currency symbol and Footer note.
- Entry pages link back to their parent page whatever its address is.
- Fix: with age confirmation on, the page showed no form (the theme printed an empty one). It now shows the styled form.

Restaurant sites look the same.

## 0.2.0

- The footer shows a “Powered by Hatamoto CMS” link to hatamoto.dev after the copyright.
  Turn it off in the theme settings (`show_credit`, on by default).
  A builder footer part replaces the theme footer, so the link is absent on a site that uses one.

## 0.1.1

- Fix: private room pages now show the plugin's "Ask about a date" button and experience pages its "Book this" button, each linking to the right room or experience. They called section names the plugin does not ship, so nothing rendered. The buttons take the theme's button look.
- Fix: on the reserve page the time buttons had a second box drawn around them and the page left a large empty gap beside the times. Each time now has a single border and the page runs in one column.

## 0.1.0

- First version: the restaurant theme with dated menus, booking pages, private rooms and gift cards styled, light and dark colours, a service line, a phone Book bar and opening hours from the business profile.
