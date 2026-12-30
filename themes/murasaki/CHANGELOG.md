# Changelog

## 0.5.2

- Dark mode: the project client label and other small accent text are lighter, so they keep 4.5:1 contrast on the page and on cards for any primary colour.
- Dark mode: the lightened primary is a little lighter, so button text stays at 4.5:1 or more for dark brand colours too.

## 0.5.1

- Multi-step forms: the field that needs attention is scrolled into view below the sticky header instead of behind it, on desktop and phone.
- Mobile menu: choosing an in-page link closes it; Escape closes it and returns focus to the Menu button; Tab and Shift+Tab stay inside it while it is open.
- Call to action: the sub-headline is full strength, so its text clears 4.5:1 contrast in light and dark mode.
- Tables in page content (the fees page): on phones the header row stays above its columns and a wide table scrolls inside itself, reachable by keyboard, named for screen readers and re-checked after fonts load.
- The light/dark toggle keeps the label "Dark mode" and reports its state with aria-pressed.
- The large footer site name is drawn as decoration, not as text, so accessibility audits no longer flag its low contrast.

## 0.5.0

- Person pages: photo, job title and office, focus, qualifications, education and languages, the full biography and the person's articles. A "Book with <first name>" button appears when the Appointments plugin is installed and the person has a booking link or firm details. People with only a name, photo and short biography get a plain profile.
- The people list on a page without a "see all" link shows practice-area filters (`?area=<service>`) that work without script; a person matches when the service name is in their practice areas.
- Service pages can show who the service is for, numbered steps, the fee basis, what to bring, questions and answers, the lead person, related articles and a "Book a consultation" button. Services without these details look as before, with no button.
- Person and article cards in entry lists show job title, office and practice areas, or the category.
- Tables in page and article text (for example a fees table) get a header row, zebra rows and a stacked layout on phones.
- New setting `regulator_line`: a line under the copyright in the footer, for example who regulates the firm. Empty hides it.
- A header menu link to the same address as the header button is not shown twice.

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
