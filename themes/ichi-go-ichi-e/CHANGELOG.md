# Changelog

## 0.2.0

- New look: Libre Caslon Display and Text with Instrument Sans (replacing the old fonts), warm paper with one brown accent, square corners, no shadows.
- Prices print as a ticket with a dotted leader. Product cards and photos use 4:5 wells.
- Shop line above the header: opening hours and street, or your own text. The header gains a search field and the menu on phones opens as a sheet with the category index.
- Categories read as one sentence with counts ("Everything 16, Kitchen 4, ...") in the shop head, on the home page and in the phone menu.
- Shop and category pages get a filter rail (a sheet on phones) with the category list and a sort order. The sort works without a script.
- Product page: on phones the buy box is pinned to the bottom of the first screen, instead of sitting far down the page. It settles into its place in the page once you scroll past the summary, so it is not shown while you read Details, Facts or Delivery. Details, Facts and Delivery and returns open as an accordion, and "Goes with" shows four more products from the same category.
- Search has a large input and product cards, and still lists pages.
- Info pages (delivery, FAQ, contact, terms and so on) show a help menu from the footer menu. The FAQ is an accordion, prose tables read as rates tables and a photo in a text section sits in a 4:5 frame.
- The cart, checkout and order pages from the cart plugin are restyled to match. Their markup is unchanged.
- Dark mode uses a warm palette and passes AA contrast. It is still off unless you choose it.
- New settings `shop_line` and `product_note`. New optional props `image` and `imageAlt` on the `category_tiles` section.
- Not included yet: a cart count in the header, account and gift card links, a dated delivery promise, shop facets for colour and price.

## 0.1.0

- First version, for the retail site type.
- Shop archive, category archive and product search with product cards ("from" prices, compare-at prices).
- Product page with the cart plugin's buy box after the summary.
- Styles for the cart plugin's pages (buy box, cart, checkout, pay, order, withdrawal) in light and dark.
- Sections `product_grid` and `category_tiles`.
- Setting `currency_symbol`.
