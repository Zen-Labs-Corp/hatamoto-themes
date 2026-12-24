# Koi no yokan: design brief

- Name: `koi-no-yokan` ("premonition of love"), site type `photo` (`dev/site-type`), class prefix `kn`.
- Description: Image-first theme for photographers and bands: full-bleed hero, justified photo grids, long story pages, light and dark colour modes and a dark private-gallery mode.
- Audience and job: a couple or brand looking at a photographer's work; the home page must make them look at the work and press Enquire.
- Vibe: quiet, editorial, confident. Not loud, not template-y, no heavy chrome around the photos.
- Palette light: paper `#faf8f5`, ink `#1c1b19`, muted `#6b6760`, line `#e4dfd8`, primary `#8a5a3c` (warm clay; AA on paper). Dark: paper `#121110`, ink `#f1eee9`, muted `#a39e96`, line `#2b2926`, primary `#d9a07a`. Galleries are always dark with the dark tokens.
- Type: headings Fraunces (OFL), body Inter (OFL); modular scale, large light headings, small caps labels.
- Signature details: edge-to-edge hero with the text on a soft scrim; justified rows (flex rows with aspect-ratio driven grow, no JS); a thin meta line (date . venue . area) in small caps under story titles; numbered steps on the investment page.
- Owns: shell (header with mobile menu and colour toggle, footer with social row), `home`, `single-project`, `archive-project`, `single-package`, `archive-package`, section CSS for hero, entry_list, features, testimonials, process_steps, faq, cta, contact_info, content.
- Shared base:
  - `partials/hero-fullbleed.html`: image, heading, line, up to two buttons.
  - `partials/grid-justified.html`: any list of items with cover, title, link, or plain media URLs.
  - `color_mode` setting (light/dark/auto, default light) applied site-wide, plus a header toggle.
  - Per-type layouts `archive-<type>` / `single-<type>`, each type's CSS in its own file (`photo.css`).
  - A footer social row from the site's social links (`.Site.SocialLinks`, else `.Business.SameAs`), hidden when empty.
- Gallery mode: `cg-*` classes in `assets/css/koi-no-yokan-gallery.css` keyed on `data-cg-mode` / `.cg-*`, always dark; the theme does not define `section-client_gallery_*`.
- Settings: `color_mode`, `density`, `show_credit`, plus `hero_overlay` (`soft` / `none`, default soft) and `grid_row_height` (`compact` / `comfortable`, default comfortable).
- Out of scope: band layouts, shop and lists styling, plugin or kit code, theme JS beyond the colour toggle.
