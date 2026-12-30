# Changelog

## 0.3.2

- Fields, selects, quantity boxes and variant or option chips have a border that clears 3:1 contrast against the page, in light and dark mode.
- Placeholder text in every field uses the secondary ink at full strength, so it clears 4.5:1 contrast.
- Variant chips are at least 44px tall.
- The current collection in the index list is underlined, not only a different colour.
- The product photo gallery takes keyboard focus so it can be scrolled; with JavaScript on, it drops out of the tab order while it fits (desktop grid).
- Keyboard focus and in-page links in the page body stop below the sticky header (scroll margin, so focus in the header or buy bar never moves the page).

## 0.3.1

- Product pages show the star ratings form of the ratings plugin under the details, when the plugin
  is installed and `product` is among its entity types, so the links in the cart's review request
  emails open a page where the buyer can rate. Without the plugin nothing changes.

## 0.3.0

- The footer shows a “Powered by Hatamoto CMS” link to hatamoto.dev after the copyright.
  Turn it off in the theme settings (`show_credit`, on by default).
  A builder footer part replaces the theme footer, so the link is absent on a site that uses one.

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
- Cart drawer: with the cart plugin 0.2 or later, the Cart link in the header shows how many items are in the cart and opens a side panel with the lines, the subtotal and links to check out or view the cart. Without scripts, or with an older cart plugin, the link opens the cart page as before. On phones a cart button sits in the header when the header menu links the cart.
- Styles for the cart plugin's newer blocks, ready before each release ships: option groups, price pairs and the back-in-stock form in the buy box, the discount code and gift card box on the cart page (beside the lines on wide screens), the email and reminder tick and postcode at checkout, the collection filter, sort and pager, the order timeline and downloads, the order lookup, the gift card balance page and the orders on the account page.
- Elements of the design that the cart plugin prints no markup for are not styled yet: a delivery estimate on the cart page, a checkout steps bar, a free-delivery bar, thumbnails and quantity buttons in the drawer, facet counts and colour swatches on collections, a gift card designer, account tabs, a dated delivery promise. They will be added when the plugin provides them.

## 0.1.0

- First version, for the retail site type.
- Shop archive, category archive and product search with product cards ("from" prices, compare-at prices).
- Product page with the cart plugin's buy box after the summary.
- Styles for the cart plugin's pages (buy box, cart, checkout, pay, order, withdrawal) in light and dark.
- Sections `product_grid` and `category_tiles`.
- Setting `currency_symbol`.
