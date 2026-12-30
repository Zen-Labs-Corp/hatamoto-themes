# Changelog

## 0.3.4

- Placeholder text in form fields uses the secondary text colour at full strength, so it clears 4.5:1 contrast in light and dark mode.

## 0.3.3

- Parish sites: the event calendar's week of service times on the home page, Times and Events pages now sits inside the page gutter instead of touching the screen edge on phones and desktops.
- Parish sites: the sermon list and each sermon with audio link to the podcast feed.

## 0.3.2

- Parish sites: layouts for sermons (with series, speaker and book filters, an audio player or video, notes PDF and the rest of the series), sermon series, groups (day, kind and audience filters; the join form opens from "Ask to join") and weekly notices.
- Seven sections: welcome hero, give call to action, plan your visit, latest sermon, coming up (from the event calendar), page cards and live player.
- A "This week" box in the footer when the event calendar plugin prints a week of services, and styling for the plugin's week board. Sites without the plugin or without a `services` category see no change.
- Pages of the parish kit's nested-page type get their title as the h1.
- New stylesheet `omotenashi-parish.css`. Charity and museum pages are unchanged, except that a charity site using the event calendar's week board now gets the theme's styling for it.

## 0.3.1

- The focused Skip to content link is readable again (its text colour matched its background).
- Day and time buttons in the booking widget use the control border colour (3:1 or better).
- Dark mode: muted text in first-party widgets (booking widget, event calendar) now follows the theme's muted colour and passes 4.5:1.
- Plain pages: the title sits below the header and lines up with the page text.
- A content note is a boxed note with an accent bar, with "Show images" inside it.
- Visit page: ticket prices (from the admission entry), opening hours and a Book tickets button when the **Book tickets bar link** setting is set.
- Exhibition pages show Book a time for ticketed shows when the setting is empty, linking to the header button (or /tickets).
- Exhibition hero and maker portrait images carry alt text. Escape closes the mobile menu.

## 0.3.0

- Layouts for small museums, galleries and heritage sites: exhibitions (a page, and a list sorted into Now, Coming soon, Always on and Past), the collection (browse, search, and an object page with a record table, label, story and provenance), makers, appeals, the tickets page and the shop with product pages.
- Pictures of objects and prints sit whole on a neutral mat and are never cropped.
- A content note hides an object's images until the visitor opens it. Objects whose rights say "no images" show no picture. The Download link appears only for public domain, CC0 and CC BY objects.
- New setting **Book tickets bar link** (`book_url`): a sticky Book tickets bar on phones, and the opening hours in the footer. Empty by default, so nothing changes for sites that do not set it.
- Styling for the tickets, cart, members and event calendar plugins (booking widget, buy box, cart and checkout, pricing, sign-in and account, calendar).
- Donate, thank-you and manage pages of the museum kit start with the page title as an h1.

## 0.2.0

- The footer shows a “Powered by Hatamoto CMS” link to hatamoto.dev after the copyright.
  Turn it off in the theme settings (`show_credit`, on by default).
  A builder footer part replaces the theme footer, so the link is absent on a site that uses one.

## 0.1.3

- Get involved and Apply to volunteer now start with the page title as an h1. The kit builds them on the charity-page type, which the 0.1.2 title check skipped, so every page of the kit has exactly one h1.
- On phones 420px wide and narrower the site name gets its own row and wraps in full, with the buttons underneath, instead of being cut to one letter.

## 0.1.2

- Builder pages without a heading of their own (donate, thank you, manage gifts, apply, and the kit's content pages) now start with the page title as an h1.
- The light/dark button keeps one name and only changes its pressed state, so screen readers no longer say it twice.
- On narrow phones the site name in the header shrinks and cuts off with an ellipsis instead of wrapping onto three lines.
- The donate form's frequency links look like a segmented control with 48px targets.

## 0.1.1

- The donate, manage and thank-you sections keep the page gutter on narrow screens instead of touching the screen edge.

## 0.1.0

- First version.
