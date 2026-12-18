# Hearth: design brief (2.0)

## Theme

- Name: `hearth`
- Type: `business`
- Prefix: `ht`
- Title: `Hearth`
- Description: `Minimal business theme on the IBM Carbon design system: grey and ink with one accent, a 16-column grid, square 48px controls, mono photos and a dark shell header.`
- Design system: IBM Carbon v11, White theme in light mode and Gray 100 in dark mode.
- Palette light: background `#ffffff`, layer `#f4f4f4`, layer hover `#e8e8e8`, line `#e0e0e0`,
  strong line `#8d8d8d`, ink `#161616`, ink 2 `#525252`, ink 3 `#6f6f6f`, inverse `#161616`,
  accent `#0f62fe` (the owner can change it), accent hover `#0050e6`, focus `#0f62fe`, error
  `#da1e28`, success `#24a148`. Status colours only in forms and notices.
- Palette dark: background `#161616`, layer `#262626`, layer hover `#333333`, line `#393939`,
  strong line `#6f6f6f`, ink `#f4f4f4`, ink 2 `#c6c6c6`, ink 3 `#a8a8a8`, inverse `#0b0b0b`,
  accent `#4589ff`, link `#78a9ff`, focus `#ffffff`, error `#fa4d56`, success `#42be65`.
- Dark mode: `auto` (follows the system), with a header toggle.
- Fonts: IBM Plex Sans (300, 400, 600) for text and headings, light 300 for display; IBM Plex Mono
  (400) for labels, eyebrows and meta. Both self-hosted (OFL).
- Type scale: label 12/16, body 14/20 and 16/24, headings 20/28, 28/36 and 32/40 light, display
  `clamp(2.625rem, 5.4vw, 4.75rem)` light.
- Spacing: 2 4 8 12 16 24 32 40 48 64 80 96 160; section padding 96 (compact 64).
- Grid: 16 columns from 1056px (8 at 672px, 4 below), 32px gutter, 32px page margin (16 on
  mobile), maximum width 1584.
- Shape: radius 0. Buttons are 48px with the label left and a 16px arrow right. Fields are filled
  with the layer colour and a 1px bottom rule; focus is a 2px outline; invalid is a 2px error
  outline with an icon and helper text.

## Signature details

1. Dark 48px shell header: brand, nav with a 3px accent underline on the current page, search and
   colour-mode icons, the header button flush right as a full-height accent block. On small
   screens a side panel menu that works without JavaScript.
2. Faint 16-column hairlines behind the hero (setting `hero_grid_lines`).
3. Mono photos by default (setting `photo_tone`), colour on hover.
4. A square 8px accent marker before Plex Mono eyebrow labels.
5. Tiles separated by 1px gaps, and hairline structured lists.
6. A large light "Let's talk." footer on the inverse background, link columns and a bottom bar
   with "Back to top".

## Surfaces

Only built-in section types are restyled; fields a section lacks are added as optional schema
properties. No own section types.

- Home: hero with a photo, a card and a caption row; centred logo row; centred statement with a
  bar of three facts; three photo cards; stats over a darkened photo; case study with a before and
  after table; progress steps; one large quote with logo tabs; latest posts as tiles; FAQ with a
  contact card; call-to-action band with a photo.
- Services: page header, tiles with tags and checklists, split rows, pricing tiles with the
  popular one outlined.
- Service detail page (`/finance-foundations`): at-a-glance hero, sticky anchor bar, numbered
  signals, a 10-week timeline chart, a deliverables data table, a single-price box, FAQ, related
  tiles.
- About, contact (card plus form with error states), archive, post (sticky table of contents,
  author box, comments), search, 404.

## Settings

`color_mode`, `density`, `hero_grid_lines` (on), `photo_tone` (mono or natural, mono),
`header_cta_label`, `header_cta_url`, `footer_headline` ("Let's talk."), `footer_lead`,
`footer_email`.

## Demo content

Northline Advisory, an invented consultancy: `example.com` addresses, reserved phone numbers, five
one-colour demo logos and Pexels photos kept in `dev/media`.

## Out of scope

Sliders, scroll animations, own section types, any client content.
