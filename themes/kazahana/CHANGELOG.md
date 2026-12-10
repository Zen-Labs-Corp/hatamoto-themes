# Changelog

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
