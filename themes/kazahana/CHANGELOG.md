# Changelog

## 1.9.2

- The "Powered by Hatamoto CMS" link in the footer is underlined again, so it does not rely on colour alone.
- Header and footer links, and the site name, are at least 24 px high.
- Lesson pages: in the narrow outline column a lesson title keeps its own line and the "Free preview" badge and minutes sit below it.
- Certificate: a long name without spaces wraps inside the card.

## 1.9.1

- Episode pages show the -15 s, +30 s, play and speed controls for every episode with audio, also when the episode has no type or guests set. The speed button now steps through 1x, 1.25x, 1.5x and 2x.
- The player is named after the episode for screen readers, and every episode's transcript can be linked with `#transcript` (it opens by itself on episodes with audio).
- Form fields, for example on a Be a guest page, have borders that stand out in light and dark mode. Help text, the error message and fields marked as invalid are styled to match.
- The colour mode button is wider on phones.

## 1.9.0

- Listen links: the feed address is shown, linked and copied as the full address (with the site address in front) when the feed is set as a path such as `/p/members/podcast.xml`.

## 1.8.0

- Podcast pages: an episode page plays its audio with -15 s, +30 s and 1x / 1.5x / 2x controls (the browser's own player without JavaScript), lists its guests and folds the transcript at `#transcript`.
- Guest pages (`/guests/<name>`) with the role, links and every episode with that guest, and a guest list.
- The episode list filters by season (`?season=2`); trailers and bonus episodes are labelled.
- Three new sections: Latest episode (`episode_hero`), Episode list (`episode_list`) and Listen links (`listen_links`: app buttons and "Copy feed link").
- Styles for the members plugin's "Your private feed" block on the account page and for the core team section.
- Paid episodes no longer show the player or the transcript to readers without access (the gate shows instead), on every site.
- These styles and the player script load only on pages that show podcast content. Publisher, courses and association pages are unchanged.
- Needs Hatamoto 1.5.6 or newer (guest links use content references); an older Hatamoto refuses to install this version and keeps the previous one.

## 1.7.0

- Association pages for the members plugin: the member directory (search, filters, A to Z, pages; no JavaScript needed) and member profiles, annual dues with "Pay by card" or an invoice, and the directory listing and renewal on the account page.
- A resource library: a list with type and year, and a resource page with the gate at the cut for members-only guides and a Download row for readers who may open it.
- With the Institutional mode, event details, event card, ticket blocks and the core team section for a board page match the theme.
- A new colour mode, Institutional: a calm high-contrast palette (light, and dark through the toggle). The default stays as before.
- These styles load only on pages that show association content, or on every page when Institutional is chosen.
- Publisher, podcast and courses pages are unchanged.

## 1.6.0

- Course pages for the members plugin's courses: a course list, a course page with the facts and the price card beside the course's own blocks, and a lesson page with the course outline as a side rail (in place on phones, height-limited), Mark complete and previous / next.
- Locked lessons show "This lesson is part of <course>" with Enrol now and Sign in; paid and members posts keep their gate.
- Styles for the enrol page, My courses on the account page and a printable certificate (one A4 page). They load only on pages that show course content.
- A home page with no posts shows the courses; a teacher's page lists their courses.
- Publisher and podcast pages are unchanged.

## 1.5.0

- The footer shows a “Powered by Hatamoto CMS” link to hatamoto.dev after the copyright.
  Turn it off in the theme settings (`show_credit`, on by default).
  A builder footer part replaces the theme footer, so the link is absent on a site that uses one.

## 1.4.0

- New look: Geist for everything (Geist Mono for the cut line and plan prices), white, grey and black, two weights, hairlines, 6/8/12 px corners. The accent is neutral by default and still follows your colour setting. Dark mode is black with light grey text.
- Header: the site name, your menu links, Sign in and one Subscribe button; the Menu button on small screens holds the menu, topics, reader links and search. The dateline and the topic row are gone ("Dateline in the header" no longer shows anything; "Topics in the header" now applies to the Menu button only).
- Footer: one row with the copyright, your footer menu, Sign in and Account, and your social links. Topics are no longer listed there.
- Home: one column: the site name, tagline, email field and price line, then the latest posts and a link to all posts. The lead story, Most read strip, Latest/Top switch, subscribe band and side column are gone; "Most read on the front page" no longer shows anything. The home page's own text now comes after the posts.
- Post rows: title, two-line summary, author, date, reading time and a lock on paid posts; no topic label or Free mark.
- Posts: same order, quieter; the drop cap is in the text colour. The cut: a dashed line in Geist Mono under a fade, then the plan card.
- Margin notes are gone; footnotes stay as the numbered list at the end of the post.
- Fonts: Newsreader and Schibsted Grotesk are replaced by Geist and Geist Mono (OFL-1.1).
- Small screens: the header gives the site name more room (tighter gaps, narrower colour-mode button), so names up to about 20 characters show in full next to Subscribe and Menu.
- Unchanged: every setting and its default, layouts and partial names, the gate and plan picker markup, members links and the session header.

## 1.3.1

- The cut: when the members plugin sends its plans, the gate shows them. The line above the card reads "The cut · 6 more minutes for <plan> readers". The card has a Monthly and Yearly switch, every plan with its price, trial and what it includes, the paid plan already chosen, an email field and one button. Signed-in free readers see Upgrade, with their own plan marked. On phones each plan is one line, only the chosen plan lists what it includes, and the button stays at the bottom of the screen. It works without JavaScript.
- Without plan data (an older Hatamoto or members plugin) the gate card is the same as in 1.3.0.
- Link buttons in the gate card keep their light or dark text on the accent colour; inside the post column they had taken the link colour.
- Home: with "Sign in and account links" on, the about card in the side column has an email field that signs readers up, and an optional price line under it.
- New setting "Price line under the sign-up field", empty by default.
- Unchanged: every other setting and its default, the members-only gate, the Subscribe button elsewhere.

## 1.3.0

- New look, in the style of a newsletter publication: Newsreader for text and headlines, Schibsted Grotesk for menus, labels and forms, a warmer paper colour and a quieter, softer dark mode. The accent still follows your colour setting.
- Header: the site name is set as a nameplate over a double rule, with the issue line, the Subscribe button and your menu and topics under it. Post pages get a slim bar alone; their menu and topics are behind the Menu button. Other pages keep the menu row. On phones the menu and topics become one scrolling line.
- Home: the newest post is the lead story, then a Most read strip, a Latest and Top switch, post rows with a short summary, a subscribe block after the third row, and a side column with the about card, Start here, the latest episode and who writes it. The side column drops below the posts on small screens. On phones Most read is a list.
- New setting "Most read on the front page": the posts read most in the last 30 days (default), the links of a new "Start here" menu, or off, which also removes the Top switch.
- New menu location "Start here", shown in the side column and, if you choose it, in the Most read strip. It has no items until you add some.
- Post rows no longer have a date column. Each row shows the topic, title, summary, a Paid, Members or Free mark, date, author and reading time, with a thumbnail when the post has an image.
- Posts: a byline with the author's photo or initial, a 680 px reading column, a full-width cover, a subscribe card at the end, then older and newer posts, the author card, the comments and "More from" three related posts. In dark mode, links in the text use the accent colour. A bar with Comments and Subscribe stays at the bottom of the screen on phones.
- Margin notes: footnotes sit in the margin on wide screens and open on a tap on small ones. This needs JavaScript. Without it the numbered list stays at the end of the post, as before.
- The cut: a dashed line with a fade, then the gate card with one "See plans" or "Join free" button and a Sign in link.
- Archive, topic, search and 404 pages share a new page header with the post count, topic chips and rows grouped by month; the archive has a search field. Author, podcast and episode pages use the same header. The author page's Subscribe button reads "Get <first name>'s posts by email" when Subscribe goes to email.
- Members sign-up, sign-in, welcome, account and pricing sections, and plain pages such as About and Start here, follow the new type and colours. The sign-up form is a single row.
- The "On this page" list on posts is gone; the margin now holds the notes.
- The Subscribe button goes to the site's header button when set, then to `/subscribe` when "Sign in and account links" is on, then to the feed.
- Unchanged: every setting and its default, the signed-in header, the Free, Paid and Members marks and the footnote links in teasers.

## 1.2.2

- Posts: free posts show a green Free tag in the post header, in section rows on the home page and in post lists; the lead story stays untagged.
- Lists: the home page's recent notes, the archive by month, topic, author and search lists show the Paid, Members and Free tags.
- Members: with "Sign in and account links" on, a signed-in reader sees their name in the header and Account, Saved posts and Sign out in the menu (new setting "Signed-in reader in the header", on by default; it needs a members plugin that answers /p/members/session). Without JavaScript or that address the Sign in links stay.
- Home: the lead story comes first; the page's own content (such as a sign-up block) replaces the subscribe band below the rows, and the intro follows.
- Home: builder sections on the Home page (a hero, columns, a call to action) now render after the lead story and the rows, not above them.

## 1.2.1

- Members: the gate card's "See plans" / "Join free" and "Sign in" links carry the post's path, so a reader returns to the post after paying or signing in.
- Members: a "Save for later" button at the end of each post when "Sign in and account links" is on; it saves the post to the reader's account (signing in first when needed). Works without JavaScript.
- Posts: a share row at the end of each post when the share-buttons plugin is installed; nothing shows without it.

## 1.2.0

- Home: a masthead line, the newest post as the lead story, a row per section (category) with its three latest posts, and a pine signup band that needs no plugin.
- Posts: styles for footnotes, pull quotes, galleries, audio and file blocks; Paid and Members tags; the byline falls back to the site name when a post credits no person; author photos in the author row.
- Members: the gate card at the cut (`members_gate`), the cut and the gated part, and the sign-up, sign-in, welcome, account and pricing sections of a members plugin follow the theme's type and colours, light and dark.
- Podcast: an episode page with season and episode number, length, a native audio player when the episode has audio, and the transcript in a disclosure; an episode list with numbers and lengths.
- Author pages with a photo or an initial; the post archive grouped by month.
- New setting "Sign in and account links" (off by default).
- Stronger focus ring, larger touch targets, contrast checked in light and dark.
- The gate card and gated styles take effect on a Hatamoto core that renders gated entries; older cores ignore them.

## 1.1.0

- Comments: when the owner turns comments on, posts and pages show the comment form and the thread
  below the text, styled with the theme's own type and colours in light and dark.
- Needs a Hatamoto core with comments; older cores refuse to install this version.

## 1.0.0

- First release: masthead header with a topic row and a mobile menu that works without JavaScript.
- Home with a pine intro block, newest note, recent notes grid, quote band and archive list.
- Single post with a table of contents, drop cap, author row and older/newer pair.
- Archive, topic, author and search lists with thumbnails and a Newer/Older pager; a 404 page.
- Pine footer with the site and topic menus and a subscribe link.
- Light and dark, following the system by default; settings for the intro, drop cap, header topics and dateline.
