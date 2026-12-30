# Changelog

## 0.2.3

- The plan comparison table is reachable by keyboard when it scrolls sideways: it takes focus and is announced as a region named by its heading. A small script does this only while the table overflows; without JavaScript it still scrolls.
- Conference schedule: the star (save session) button has a border that clears 3:1 contrast in light and dark mode.
- Conference schedule list links and footer links have taller tap targets (24px or more).

## 0.2.2

The call for proposals page lines up with the rest of the page: the status line, the form and the edit and confirm messages sit in the same column as the page title instead of against the left edge of the window. The shaded break rows on the agenda use a lighter fill and a slightly darker link, so the link in them keeps its contrast on every palette.

## 0.2.1

Calendar event pages keep the event details and the ticket form in the page column, at every width. On the agenda the day and track links look like the theme's switches (only the current one is filled, tracks keep their colour dot), and the agenda sits right under its intro instead of a large gap.

## 0.2.0

Conference pages for the `conference` site type, without changing how other sites look: session pages (with the video and slides), a session list by day, speaker pages and a speaker photo wall, sponsor pages and a sponsor wall by tier, styles for the agenda grid and the event-calendar and event-tickets widgets, and a header slot for the my-agenda count. The `logo_wall` section gains an optional group order.

## 0.1.1

The pricing compare table no longer widens the page on a phone: the screen-reader text inside its cells is now clipped by the sideways-scrolling table instead of sticking out past the page edge.

## 0.1.0

First version: a product-marketing theme for the `saas` site type, in a light and a dark mode. App buttons and a no-JS mobile menu in the header, a restyled home page, pricing cards with a period switch that works without JavaScript and an accessible compare table, a date-first changelog, feature and customer pages, a `logo_wall` section, a page layout that keeps one `<h1>` per page, and optional SoftwareApplication price data for sites that set a currency.
