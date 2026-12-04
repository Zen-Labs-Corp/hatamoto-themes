# Ikigai: design brief

- Site type: business
- One line: A neutral business starter theme that adapts to a migrated WordPress site: brand colours, fonts, four header layouts, 1 to 4 footer columns, optional blog sidebar and dark mode.

## Outcome

A theme that looks good on a fresh site with neutral defaults and, driven only by its theme settings, approximates common WordPress layouts (Astra, GeneratePress, Kadence, Twenty-*): brand colours, fonts, header layout, footer columns, sidebar.

## ikigai settings contract (fixed)

| Key | Type | Values | Default |
|---|---|---|---|
| `color_mode` | string | `light` `dark` `auto` | `light` |
| `header_layout` | string | `logo-left` `centered` `topbar` `transparent` | `logo-left` |
| `footer_columns` | integer | 1 to 4 | 3 |
| `blog_sidebar` | boolean | | false |
| `color_primary` | string | `#rrggbb` or empty | empty (theme default) |
| `color_accent` | string | `#rrggbb` or empty | empty |
| `color_text` | string | `#rrggbb` or empty | empty |
| `color_background` | string | `#rrggbb` or empty | empty |
| `color_header_bg` | string | `#rrggbb` or empty | empty |
| `color_footer_bg` | string | `#rrggbb` or empty | empty |
| `font_heading` | string | `system` `inter` `roboto` `open-sans` `lato` `montserrat` `poppins` `source-sans-3` `nunito` `raleway` `work-sans` `merriweather` `playfair-display` `lora` `libre-baskerville` | `system` |
| `font_body` | string | same list | `system` |
| `container_width` | string | `narrow` (960) `normal` (1200) `wide` (1400) | `normal` |
| `button_radius` | string | `square` `soft` `round` | `soft` |
| `density` | string | `comfortable` `compact` | `comfortable` |

Empty colour = the theme default. Fonts are bundled with the theme (OFL/Apache, self-hosted). Keys are never renamed; additions are fine.

## Design direction

- Neutral business: clean sans (system by default), white background, one accent colour; GeneratePress/Astra default feel, safe for brochure sites and blogs.
- Templates: home (works with or without a static front page), page, post, archive/category, search, 404, contact page with a form.
- Header variants: logo left + menu right, centered logo, top bar + header, transparent over a hero. Footer 1 to 4 columns + copyright bar. Optional blog sidebar.
- Must look right with arbitrary imported WordPress content: long menus (dropdowns), wide images, tables, embeds, galleries, Gutenberg block classes in bodies (alignwide/alignfull, columns, buttons, cover).
- Dark mode via `color_mode`.

## Palette

| Role | Light | Dark |
|---|---|---|
| Primary | `#1d5bd8` | `#6c9cff` |
| Accent | `#0f9f6e` | `#34d399` |
| Text | `#1f2937` | `#e5e7eb` |
| Muted | `#5b6472` | `#9aa3b2` |
| Background | `#ffffff` | `#0d1117` |
| Surface | `#f6f7f9` | `#161b22` |
| Border | `#e4e7ec` | `#2a313c` |
| Footer | `#111827` | `#05070a` |
| Footer text | `#d1d5db` | `#d1d5db` |

## Design rules

1. Colours set in the theme settings are printed before the core token block, so an explicit Theme > Colours choice by the site owner still wins.
2. `color_text`, `color_background`, `color_header_bg` and `color_footer_bg` apply to light mode only (the dark palette is fixed); `color_primary` and `color_accent` apply in both modes.
3. Text on the primary colour (buttons, top bar, call-to-action band) follows a fixed rule: white below a lightness of 0.62, dark ink above, via relative colour syntax with a white fallback. The same rule derives header and footer text from their backgrounds.
4. All 14 bundled font families ship as `@font-face`, but a family name appears only inside `[data-ik-font-h]` / `[data-ik-font-b]` selectors, so only the selected files download. Upright faces only; the default system stack names no bundled family.
5. Own markup uses the class prefix `ik-`; every body wrapper keeps `hm-prose hm-entry` so the WordPress compatibility styles apply.
6. Everything lives inside the theme folder; the built-in theme supplies every template the design does not need to own.
