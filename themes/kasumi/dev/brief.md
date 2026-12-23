# Kasumi: design brief

Source: the approved kasumi design direction (a timetable you can read from across the room).

- **Name:** kasumi. **Title:** Kasumi. **Type:** studio (`dev/site-type` = `studio`).
- **Class prefix:** `km` (classes `km-*`, partial defines `km-*`, data attributes `data-km-*`).
- **Who for:** class-based studios with one to three rooms; first-timers on a phone who want
  "what is on today, can I get in, what does it cost".
- **Idea:** a ruled sheet in ink on warm paper. A condensed caps headline on the left, today's
  classes on the right with a tally of places left, one block of colour that carries the offer.
  The same sheet carries a club or a cowork variation by swapping ink, paper and the one colour.
- **Type:** Archivo variable (`wdth` 62, weight 800, caps, tracking -0.01em, line-height 0.88)
  for display; Archivo 400/500/700 for text (17px desktop, 16px phone); IBM Plex Mono 400/500/600,
  tabular numbers, for times, prices, tallies and labels (labels caps, 12px, tracking 0.08em).
- **Grid:** 12 columns, max 1440, side padding `clamp(20px, 4vw, 56px)`; ruled, not carded:
  1.5px ink rules between bands, 1px hairlines inside lists. Breakpoints 1100, 900 (phone layout:
  bottom bar, menu sheet, list instead of week grid) and 560. 8px vertical rhythm.
- **Palette (studio preset):** paper `#F3F2EE`, ink `#151515`, accent `#E4512B` (a fill with ink
  text, or large display words; never small text on paper), tint `#EBE9E3`, muted `#5F5E5A`.
  One accent per site; paper, ink and accent are theme settings.
- **Images:** rooms 3:2, people 4:5, always in a 1.5px ink frame with square corners and a mono
  caption strip; natural colour, no text on photos.
- **Signature details:** the live board (time-first rows with a tally of places left), the ruled
  sheet (spec rows, no cards), one colour block per page, the giant wordmark closing every page.
- **Not this:** a full-bleed photo hero with a scrim; rounded cards, pill buttons, soft shadows
  or alternating grey bands (the 0.1 look); gradients, glass, blobs, emoji, icon-in-circle rows;
  colour-only states (full, waitlist, shut always carry a word); made-up stats or partner logos;
  a band without content.
- **Dev:** `scripts/dev-site.sh studio themes/kasumi --serve`; the checks are in `dev/README.md`.
