## Theme

- name: hanagasumi (花霞, "flower mist")
- type: blog (`site-types/blog`)
- description: Photo-led blog theme in cool mist and sakura rose: a hanko-seal header, a collage hero with falling petals, a sideways story rail, a bento of long reads, arch-shaped topics and a journal with filters, in light and dark.
- prefix: hg
- title: Hanagasumi
- palette (light): paper #ffffff, haze #f4f5fa, line #e2e4ee, ink #14141c, muted #6a6d80, lilac #e9e8fb,
  indigo accent #3e46a6, rose primary #d43c74 (text and soft tints derived from it). Cool only, no warm tones.
- palette (dark): the same roles on a deep blue-grey, set in the stylesheet; AA contrast in both modes.
- shell: a hanko-style seal stands in for the logo when the site has none.
- The owner's primary colour (Theme > Colours) maps to the accent; primary-text/soft derive from
  it (color-mix) so a changed primary restyles the theme. Contrast AA in both modes.
- fonts: Instrument Sans (`instrument-sans`, variable, headings + body), IBM Plex Mono
  (`ibm-plex-mono`, 400 + 500, labels/meta/code). Both OFL, self-hosted via `add-font.sh`.
- type scale: xs .75, sm .875, md 1.0625, lg 1.375, xl clamp(1.75,2.6vw,2.25), 2xl
  clamp(2.5,5vw,4.25) rem; headings 600, tight negative tracking.
- radii: sm 12, md 18, lg 28 px, pill 999 px (soft corners tighten them).
- spacing: .25 .5 .75 1 1.5 2 3 4.5 rem; max width 1360px.
- dark: yes, follows the system by default (template `color_mode`, default auto).
- signature details: (1) collage hero with falling petals; (2) sideways story rail; (3) arch-shaped
  topics and a bento of long reads; (4) mono micro-labels (index numbers, dates, counts); (5) a
  journal list with topic filters. Photos come from the site's own featured images.
- layouts owned: shell (header, nav incl. mobile, footer), home, single, archive (incl.
  taxonomy), 404/search. Everything else falls back to the built-in theme. Partial theme.
- settings (on top of the template's colour mode and spacing):
  - `story_rail` boolean, default true: sideways rail of the six newest stories on the
    homepage.
  - `corner_style` enum `soft|round`, default `round` (the approved scale); `soft` = tighter
    radii (4/6/10/14/18).
  - `show_newsletter` boolean, default true: the intro-panel card, the homepage newsletter
    panel and the footer field.
  - `post_toc` boolean, default true: the sticky "On this page" list on single posts.
  Newsletter fields link to the site's subscribe/contact target (no form backend is invented;
  follow whatever the built-in theme/hanshi do for subscribe CTAs).
- distribution: listed in the theme directory.
- ship policy: auto (queue auto-merge on green); publish gate before the first push.
- out of scope: page-load animations, smooth scrolling, JS-driven horizontal scroll hijack,
  members/sign-in UI, any remote host, Mono's bracket styling.

