# Kasumi: design brief

- **Name:** kasumi (mist). **Title:** Kasumi. **Type:** studio (`dev/site-type` = `studio`).
- **Description (theme.json, 141 chars):** `Photo-led, calm and bold theme for yoga, pilates and boutique fitness studios: timetable, classes, team and pricing, ready for class booking.`
- **Class prefix:** `km` (classes `km-*`, partial defines `km-*`, data attributes `data-km-*`).
- **Who for:** yoga, pilates, barre and boutique fitness studios with 1-3 rooms; first-timers on a
  phone who want "what is on today, can I get in, what does it cost".
- **Vibe:** calm and bold. Big, tight, heavy headings over quiet photography; lots of air;
  deep green and warm sand; one strong action per screen (Book, Start here).
- **Palette, light:** primary `#1f3a2e` (deep green; buttons, header CTA, links via a darkened ink,
  focus ring), secondary `#e8d9c4` (sand; bands, offer chip, badges), background `#fbf8f3`
  (warm paper), surface `#f3ede4`, text `#1a1f1c`, muted `#55605a`, line `#dcd3c6`,
  ok (spaces left) `#1e6b43`, warn (Full, late cancel) `#8a4b00`, danger `#a3261f`.
- **Palette, dark:** background `#111613`, surface `#1a211d`, text `#ece6dc`, muted `#a9b2ab`,
  line `#2c3530`; primary lifted for text and buttons (`oklch(from primary max(l, .72) c h)`),
  sand as a tint (`color-mix(in oklch, secondary 14%, bg)`); ok `#7fd1a1`, warn `#f0b46a`,
  danger `#ff9a8f`.
- **Computed text colour (A6):** as `themes/ikigai/assets/css/ikigai.css:76-83`:
  `--km-on-primary`, `--km-on-secondary` = `oklch(from <colour> clamp(0.18, (0.62 - l) * 1000, 1) 0 0)`
  (white on dark, near-black on light), `--km-primary-ink` = `oklch(from primary min(l, .45) c h)`
  for links on the light background, lifted in dark; static fallbacks first (`#fff`, `#1a1f1c`,
  `var(--hm-primary)`) outside `@supports`.
- **Fonts (Fontsource ids, OFL-1.1, self-hosted with `scripts/add-font.sh`, variable wght):**
  headings `archivo` (700-800, tight tracking -0.02em, line-height 1.05); labels `ibm-plex-mono`
  (400/500/600). Tabular numerals (`font-variant-numeric: tabular-nums`) for times and prices.
- **Type scale:** 0.875 / 1 / 1.125 / 1.375 / 1.75 / 2.375 / clamp(2.5rem, 6vw, 4.5rem) rem.
- **Shape:** radius sm 8px, md 14px, lg 22px; buttons are pills (999px); cards md; photos lg.
- **Spacing:** 0.5 / 1 / 1.5 / 2.5 / 4 / 6 rem steps times `--km-space` (1, compact 0.8).
- **Signature details:**
  1. Photo hero (`intro_offer`): full-bleed photo with a deep-green bottom scrim, headline
     bottom-left, the offer price on a sand chip ("EUR 39"), one pill button.
  2. "Today" strip: time-first rows (large tabular time, bold class name, small meta line),
     spaces on the right as text ("3 left" ok ink, "Full" warn ink), Book as a small pill.
     The same row style is the full schedule.
  3. Sand bands: every other home section sits on the secondary tint, edge to edge.
  4. Photo cards with a category kicker and an intensity meter (three bars plus the words
     "Intensity 2 of 3"); 4:5 portrait cards for the team.
  5. Header: brand (optional round crest + name), nav, "Book a class" as the one filled pill.
- **Layouts owned:** `base`, `home`, `single-class`, `archive-class`, `single-instructor`,
  `archive-instructor`, `single-class-booking-page`, `404`. Pricing is a page with core's
  `pricing` section plus the plugin's `.cb-pricing`; kasumi styles both (no `pricing` layout
  exists in the core contract). Everything else falls back to the built-in theme.
- **Partials (A7):** `km-brand` (header brand + crest), `km-footer-cols` (footer columns),
  `km-card` (generic card: image, kicker, title, meta, text, heading level, shape),
  `km-class-card` / `km-person-card` (map an entity or listing item into `km-card`),
  `km-section-head` (eyebrow, heading, intro, link), `km-today` (dispatch + empty state).
- **Theme sections (with schemas):** `intro_offer`, `class_cards`, `team_cards`.
- **Settings (`settings_schema`):** `color_mode` (light/dark/auto, default light) and `density`
  (comfortable/compact) from the template; `primary` and `secondary`: string,
  `pattern` `^(#[0-9a-fA-F]{6})?$`, `maxLength` 7, default `""` (empty = studio default);
  `crest`: string, `x-hm-field` `image`, default `""` (empty = name only).
- **Menus:** locations `header` (Schedule, Classes, Pricing, Team, New here, Book a class) and
  `footer` (Location, Private sessions, FAQ, Policies, Contact, Privacy, My account).
- **Distribution:** listed in the public registry.
- **Out of scope:** club and cowork templates, sections and styles (brief Non-goals); plugin
  markup; JSON-LD (core prints the one business node; kasumi prints none).

