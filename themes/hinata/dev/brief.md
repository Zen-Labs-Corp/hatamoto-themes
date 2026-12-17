# Hinata: design brief

- Site type: realty
- One line: Paper and ink listings theme: search hero, listing cards with status slips, ruled fact ledgers, results with a map slot, agent and area pages. Light and dark.

## Who the site is for

Home buyers and renters looking for a place within a budget and an area, and the local agent who wants a calm window for its listings. The question each page answers: what can I get, where, and can I see it this week.

## Vibe (three words, and what it is NOT)

Printed, ruled, local. Not a centred hero with a floating search box, not soft-shadow rounded cards, not black and gold luxury.

## References (URLs, and what to take from each)

None online. The model is a good high-street agent's window card: a photo, a printed slip with the price, a ruled row of facts.

## Palette (light and dark, contrast checked)

- Light: paper `#f5f2ec`, ink `#1d1c19`, one accent, bottle green `#1e4b3b`, text on accent paper.
- Dark: warm black `#151513`, ink `#efebe3`, accent lightened to `#8fc2a8` with dark text on it.
- Status colours (energy bands) are data, not a second accent.

## Type (heading, body, mono; self-hosted, OFL)

- Headings: Spectral, light weight at large sizes.
- Text and data: Mona Sans (variable), tabular lining figures.
- No monospace.

## Signature details (two or three things that make it recognisable)

1. The status slip: a small printed label in the accent on the photo's top-left corner.
2. The ledger: key facts as value over label in a ruled strip, a 2 px ink rule on top. No icon rows.
3. A hatched placeholder that names the missing photo.

## Must-haves and out of scope

- Search hero with Buy and Rent, listing cards, results with a filter rail and a map slot, listing page with gallery, ledger, agent card and enquiry, agent and area pages.
- Everything works with JavaScript off.
- Map and payment estimate are slots filled by a plugin; the theme only reserves the space.
- Out of scope: directory, dealer and jobs variants. The jobs variant is checked with `dev/jobs-seed.mjs`, `dev/jobs-fixture.html` and `dev/shoot-jobs.mjs`.
