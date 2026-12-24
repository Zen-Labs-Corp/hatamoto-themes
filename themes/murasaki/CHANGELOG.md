# Changelog

## 0.4.0

- Case studies: a project with agency details shows its results first, the client quote, a gallery, a live site link, service chips and related work, and a link to the next project. Projects without these details look as before.
- The work index lists featured projects first and, when the site has services, filters by service with plain links (`/work?service=<slug>`).
- New service pages and a services index, and role pages with location, remote, salary range, closing date and an Apply button.
- Roles past their closing date show "Closed" and hide the Apply button when the visitor's browser runs scripts.
- Entry lists (home work cards, the careers list) in murasaki's style, with a Closed tag for past roles.
- Forms that start with a heading and have two or more headings become steps with Next and Back; without script they stay one page.
- The apply page shows "Applying for <role>" when the link names a published role.

## 0.3.0

- The footer shows a “Powered by Hatamoto CMS” link to hatamoto.dev after the copyright.
  Turn it off in the theme settings (`show_credit`, on by default).
  A builder footer part replaces the theme footer, so the link is absent on a site that uses one.

## 0.2.0

- Comments: when the owner turns comments on, posts, projects and pages show the comment form and the thread
  below the text, styled with the theme's own type and colours in light and dark.
- Needs a Hatamoto core with comments; older cores refuse to install this version.

## 0.1.0

- First version: a studio theme for agencies and advisory firms.
- Oversized Bricolage Grotesque headings, numbered section eyebrows, hairline index rows and one vermilion accent.
- Styled home sections (hero, logo strip, features, stats, process, testimonials, FAQ, call to action), services, about and contact pages.
- Blog index, article and search, a work index and project page for portfolio sites, and a 404 page.
- Header with a no-JS mobile menu, optional header button, and a night footer with a giant wordmark.
- Light and dark modes (header toggle, remembered), AA contrast in both.
- Settings: colour mode, spacing, footer wordmark, section numbers, header button, hero accent.
