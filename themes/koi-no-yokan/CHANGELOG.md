# Changelog

## 0.2.4

- Gallery pages (door, grid, photo, find, closed): the dark gallery sits flush under the header and above the footer; the 72 px light bands above and below it are gone.
- A gallery section heading set as an `h2` (the find page under its page heading) looks like the `h1` one.

## 0.2.3

- Buttons, ticket links and brand-coloured text in light mode darken the site colour just enough for readable contrast (WCAG AA), whatever colour the owner picks; darker colours and dark mode are unchanged.
- Tour lists use today's date: Upcoming starts with the nearest show and Past with the latest one, also after a quiet spell without new posts and with more than 100 shows announced.

## 0.2.2

- A section with an anchor (the Book the band section on Contact) prints it as an in-page address, so the footer link to `/contact#booking` lands on the form.

## 0.2.1

- Show page: a `single-calendar-event` layout prints the event details card (date, venue, lineup, ticket status as text, tickets, add to calendar) instead of the plain post layout with the day it was created.
- One `h1` per band page: the release, video, show and press sections use `h2` under the page heading; the links page gets a heading (set or "Links").

## 0.2.0

- Band pages: releases archive and single release with tracklist, listen buttons and sign-up, shows, videos and press layouts.
- Release hero section and listen buttons section, styled by the new band stylesheet.
- Dev seed extension for a band site with twelve shows.

## Unreleased

- Band pages: release page with cover, listen buttons, tracklist with lyrics and credits and a sign-up block; release archive; video page.
- Sections: release hero, release grid, listen buttons, video grid, show list, press bio, press photos, press contacts, link list and social row.
- Players sit in a closed block and load when opened (with scripts off the browser loads them with the page), and only for the providers switched on in Settings > Embeds; every release and video also links to the service.
- Tour lists from the event calendar, with sold out, few left, rescheduled and cancelled states.
- Plugin styles for members, payment links, share buttons and event details on band pages.
- Photo pages are unchanged.

## 0.1.0

First release.

- Full-bleed hero and justified photo grids, as shared parts any site kind can use.
- Pages for photographers: work archive with category filters, long story pages, investment and package pages, numbered process steps, FAQ, enquire and contact, journal.
- Light, dark and auto colour modes with a header toggle; `dark` renders every page dark, also without JavaScript. AA contrast in both modes.
- Dark gallery mode for the client-gallery plugin's sections, styled by class only.
- Settings: `color_mode`, `density`, `show_credit`, `hero_scrim`, `grid_row_height`.
- Self-hosted Fraunces and Inter.
