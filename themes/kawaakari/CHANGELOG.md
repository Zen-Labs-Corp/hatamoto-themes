# Changelog

## 0.2.0

- The footer shows a “Powered by Hatamoto CMS” link to hatamoto.dev after the copyright.
  Turn it off in the theme settings (`show_credit`, on by default).
  A builder footer part replaces the theme footer, so the link is absent on a site that uses one.

## 0.1.4

- A tab bar that is wider than the page fades at the edge where more tabs wait, and the fade follows the scroll.
- A link to a heading inside a tab opens that tab and scrolls to the heading, on load and when the address changes.
- Collapsible boxes (details) need Hatamoto core v1.5.2 or newer. The theme is now checked against that version.

## 0.1.3

- Code comments are darker in light and dark mode so they meet WCAG AA contrast.
- Code blocks that scroll sideways can be reached with the keyboard and are named after their title.
- Each search box has its own name, the announcement bar is a named region, and the search dialog shows a focus ring.
- The header and footer show the site logo (a wordmark fits at 24 px high) with the site name kept for screen readers only (when a logo is set it replaces the visible name, like the built-in theme); the new setting "Invert the logo in dark mode" (off by default) lightens a dark-ink logo on the dark theme.
- The theme script budget is 9728 bytes (was 9216).

## 0.1.2

- Steps, tabs and collapsible boxes in docs: numbered steps on a rail, tabs you can switch with the mouse or the arrow keys (the theme script builds the tab bar from the panel labels), and bordered boxes that open and close (on a Hatamoto core whose page content keeps details and summary; older cores show their text as plain paragraphs). Without JavaScript every tab shows, each under its own label.
- The current page in the sidebar is marked with a neutral fill and bold text instead of a coloured bar; "On this page" loses its accent glow.
- The theme script budget is 9216 bytes (was 8192) to fit the tabs.

## 0.1.1

- Copy page is one pill again at every width.
- The feedback form shows without JavaScript and on first paint, Copy page on first paint with JavaScript; both hide when the docs tools plugin does not answer. Markdown links and prompt links show only after it answered.
- Copy page waits for the plugin and shows Failed instead of copying an error page.
- Home: no empty "Browse by section" when the sidebar menu has no sections.
- Search dialog: the first result is selected, so Enter in the field opens it (never a stale result, and not from the filter tabs or links); Esc closes the dialog when the field is empty.

## 0.1.0

- First version: a docs theme with a three-column reader, home, section, search and 404 pages.
- Search in the header, home and 404 page, plus a search dialog, Copy page menu and feedback form when the docs tools plugin is installed.
- Light, System and Dark modes, callouts, copyable code cards, heading anchors and an "On this page" rail.
- Accent, version chip, announcement bar, repository and edit links as settings.
