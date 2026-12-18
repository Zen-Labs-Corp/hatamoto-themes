# Hearth

Minimal business theme on the IBM Carbon design system: grey and ink with one accent, a 16-column grid, square 48px controls, mono photos and a dark shell header.

![Hearth](assets/screenshot.png)

A theme for [Hatamoto](https://hatamoto.dev), built for business sites. On other site types it keeps rendering, with the same header, footer and type.

## Look

Built on the IBM Carbon design system: the White theme in light mode and Gray 100 in dark mode. A grey and ink palette with one accent colour, IBM Plex Sans for text and IBM Plex Mono for labels, a 16-column grid, square 48px buttons and filled form fields. Photos are greyscale until hovered. The header is a dark 48px bar with an accent underline on the current page, and the footer is a large "Let's talk." on the dark background.

## Install

From the registry: **Theme > Themes > Available themes**, then **Install**, **Preview**
and **Activate**. From a terminal on the server:

```sh
hatamoto package install hearth-<version>.hmp
hatamoto theme activate hearth
```

Layouts and sections the theme does not ship come from the built-in theme, so every
page keeps rendering.

## Settings

**Theme > Themes > Hearth > Settings**:

| Setting | Default | What it does |
| --- | --- | --- |
| Colour mode | `auto` | what a first visit shows: `light`, `dark` or `auto` (follows the system); visitors can still switch |
| Spacing | `comfortable` | `compact` tightens the space between sections |
| Header button label | empty | used only when the site has no header button of its own; needs an address too |
| Header button address | empty | where that fallback button leads, in the header, menu and footer |
| Grid lines on the hero | on | faint 16-column hairlines behind the hero on wide screens |
| Photo tone | `mono` | `mono` shows photos in greyscale with colour on hover; `natural` keeps their colour |
| Footer headline | `Let's talk.` | the large line in the dark footer |
| Footer text | `Tell us what you need and we will get back to you.` | the line under the headline |
| Footer email | empty | an email address next to the phone number in the footer |
| Show “Powered by Hatamoto CMS” | on | the link to hatamoto.dev after the copyright in the footer |

Colours, fonts and corners follow **Theme > Colours and fonts**.

## Sections

Hearth restyles these built-in sections. The extra fields are all optional; leave them empty and the section renders as the built-in one does.

| Section | What to fill |
| --- | --- |
| Hero | with a photo: a card over the photo (panel eyebrow, title and text, plus a third button) and a caption row. Without a photo but with outputs: an "at a glance" panel. Neither: a plain page header |
| Content | layout `statement`: a large centred line, the first paragraph as a muted tail and a list of three as a bar of facts |
| Features | variant `cards`: a photo and alt text per item; `minimal`: numbered signals |
| Card columns | a link and link text per column; the label becomes a tag |
| Split | a photo and logo for a case study, a button, and rows style `before-after` with a value for each side (before and after labels) |
| Stats | a background photo with alt text |
| Process steps | layout `progress` (steps marked done get a check) or `timeline`: a week-by-week chart, where the title is the row, the label the bar text, the code the weeks as `start-end`, "where" is `us` or `you`, and the number a milestone week |
| Testimonials | a client logo per quote; the quotes become tabs when scripts run and stack otherwise |
| FAQ | a side card: title, text and a link |
| Link directory | style `anchors`: a sticky bar of links to the sections of the page |
| Call to action | an eyebrow and a photo on the right |
| Pricing | a single tier shows as one price box |

Service pages are ordinary pages: the demo has one at `/finance-foundations` with an at-a-glance hero, an anchor bar, a timeline chart, a data table and a price box.

## Upgrading from 1.x

The two decoration settings (one for the footer, one for the hero) were removed; values stored for them are ignored. The new settings default to mono photos and grid lines on. The palette changed to grey and ink with one accent; **Theme > Colours and fonts** still sets the accent.

## Develop

From the root of the `hatamoto-themes` repository:

```sh
scripts/dev-site.sh business themes/hearth --serve   # a seeded local site with this theme, live reload
scripts/check.sh themes/hearth                            # the full check: package, render, browser, screenshot
```

`dev/` is not part of the package.

## License

Apache-2.0, see [LICENSE](LICENSE).
