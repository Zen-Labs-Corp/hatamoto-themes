# Changelog

## 0.4.1

Local business sites: the search page and the account pages the listings plugin prints now match the theme.

- Search results are cards in three columns (two on a tablet, one on a phone) with the photo, rating and "No reviews yet" in grey; the list view shows rows. The filters sit in one bar with What and Where first. Count, "How results are ranked" and the Grid, List and Map switch share one row; with a map the results and the map sit side by side.
- Paid placements show in a marked "Featured" band; the pager, the no-results hints and the "Email me new matches" box are styled.
- Every listings block (search, sign in, account, claim, add your business, advertise) keeps the page margins on a phone.
- On the account page "Delete my account" is a red outline button and the sign-out buttons are secondary.
- Place pages show "✓ Claimed" or an "Is this yours? Claim it" link next to the name when the listings plugin is installed, and a "Message this business" form for claimed places only. Without the plugin the page is unchanged.
- The reviews block is styled wherever the plugin prints it. It is not yet shown on the place page itself: that needs a listings update.
- Realty and dealer sites are unchanged.

## 0.4.0

Local business sites: a place layout, category and area pages, a printed index and a what and where search. Realty and dealer sites look the same as before.

- A place variant for local directories: a place page with trading status, Call, Website and Directions buttons, an opening hours table, features and a map slot. A site with categories gets it by default (Listing layout can force Home, Vehicle or Place).
- Category and area pages show the intro, the next level down and the places in it as rows, with a See all link to the search page.
- A new Browse index section prints the categories (or areas) as a ruled index, with the number of places in each.
- The search hero can be a what and where search that sends the text and the area to the search page.
- The sign in, claim, add your business, advertise and review parts the listings plugin prints are styled to match.
- Realty and dealer sites are unchanged.

## 0.3.0

Dealer fixes.

- Car page: enquiry card and payment fixes.
- Kit pages get a proper h1 in the page title.
- The 404 page is neutral for both realty and dealer sites.
- Reviews band and search hero copy fixes for the vehicle variant.

## 0.2.0

Dealer: vehicle variant, spec table, enquiry tabs, make -> model script, call/WhatsApp bar, finance, part-exchange and recently-sold layouts.

- A vehicle variant for used car dealers: a car listing shows a card with a windscreen price, a key facts ledger and a specification table, chosen by the make and mileage fields (or the Listing layout setting); homes look the same as before.
- A car page with a gallery, status, a test drive and enquiry card that switches between Ask a question and Book a test drive, similar cars, and a phone bar with Call and WhatsApp.
- The search hero can be a car search: make, model, maximum price and maximum mileage, a count of cars in stock and quick filter chips. A small script narrows the models to the chosen make and loads only on sites with cars.
- Used cars, recently sold, finance and part exchange pages are styled, including the credit example (one size for every item) and a number plate registration field.
- New setting Text on the accent colour for bright accents such as yellow.
- A footer slot for a credit statement that appears when the listings plugin provides it.

## 0.1.0

- First version: a paper-and-ink listings theme with a realty variant, in light and dark.
- Home: a search hero (Buy or Rent, area, maximum price), featured homes, a valuation band and a reviews band.
- Search results: a filter form, cards with a status slip (Featured, Reduced, Under offer, Sold STC, Let agreed), paging, and a List and Map switch that appears when a map plugin is active.
- A listing: a photo mosaic (a swipeable row on phones), price, a ruled ledger of facts, features, description, floor plans, energy chart, material information and similar homes. An enquiry card with the agent, call, email and, when the listing loads it, your form sits beside the text; on phones a bar with the same actions stays at the bottom.
- Agent and area pages, with their homes listed on them. A 404 page that points to the search.
- Long text pages, such as fees and privacy, get a 680 px reading column and ruled tables that scroll inside their own width on phones.
- Settings: colour mode, spacing, listing layout, currency symbol, enquiry form slug and search results page.
- Everything works without JavaScript; the only script remembers the visitor's colour mode.
