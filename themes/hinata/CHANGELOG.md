# Changelog

## 0.7.2

- The skip link is readable when it appears: paper-coloured text on an ink background, in light and dark mode, with its own focus ring.
- Status pills on a soft accent background (place status, listing tone, dashboard state) use the ink colour, so they clear 4.5:1 contrast.
- Form fields in search, filters, alerts, valuation, payment, finance and part exchange have a border that clears 3:1 against the page, in light and dark mode.
- Placeholder text uses the muted ink at full strength.

## 0.7.1

- On car sites the alert box (email field and button), the List and RSS links, the card titles and the controls on the alerts page are tap-sized.
- Ticked choice chips (finance and part exchange options, the test drive choice and its time of day) show in Windows high contrast, where colour changes are dropped.
- Enquiry name, email and phone fields get browser autofill hints. A field that already has an autocomplete value keeps it.
- On car sites the Daily and Instant choice from listings 0.18.3 is spaced, on the alerts page too, where the radios keep their size and each label is 44px tall. It works with listings 0.18.2 too.
- On job sites the Daily and Instant labels on the alerts page stay 44px tall with listings 0.18.3.
- In Windows high contrast a ticked chip is marked with an outline, so its border does not get thicker and the chip does not move.

## 0.7.0

- The representative example on a car page and on the finance page is styled as a table: one row per figure with the amount on the right, the monthly payment the same size as the other rows, the Deposit, Term and Calculate controls in the theme font and at least 44px tall, and the credit statement last. It works at 390px.
- The car page action bar on phones (Book a test drive, Call, WhatsApp) also shows when the site has no phone: it prints with any one of the enquiry form, a phone or a WhatsApp number.

## 0.6.3

- A home with area precision shows only its town on the property page and in the cards, no street or postcode. Exact homes are unchanged.
- Tap targets are at least 44px: the header links, brand, menu and colour-mode buttons, footer links, buttons and result links.
- The monthly payment estimate and number fields (such as Bedrooms on the valuation form) are styled like the other controls.
- The photo strip on a property page can be scrolled from the keyboard and has a label.
- Entry lists without their own heading (the areas and team pages) use h2 titles under the page h1.

## 0.6.2

- Job boards: when the menu has them, Job alerts, Pricing and Employers sit in a small strip above the header, and Post a job is the header button (it stays in the menu when the site sets its own header button). The footer has four columns.
- The jobs search hero asks What and Where (Anywhere, Remote, Hybrid, On site). Where sends the workplace filter; the section prop `whereKey` names it (default `f2`).
- Search filters are a facet rail on desktop and a set of pills on phones. A filter with a value is drawn filled. Paid results carry a Featured tag, and the paid placement text stays for screen readers. On phones the header fits one row.
- Credit packages show as cards, the alerts sign-up is a card, the employer page has a header row with Sign out, and applicant stages are pills.
- On wide screens the apply block shows its notice beside the form. The form heading names the company, and the success line reads "Application sent. We emailed you a copy; the employer replies to you directly."
- A page that starts with a listings block (search, dashboard, packages, alerts, submit form) or a featured or index section, and has no heading of its own, shows the page name as its heading.
- On-site Apply needs core v1.5.9 or later, which loads the enquiry form on the job page.

## 0.6.1

- The "Email me new matches" box and the RSS link on the homes search are styled: the box title is
  styled as a heading, the link is a small target of its own.
- The property page shows "Request a viewing" and the form on core v1.5.9 or later; the README says so.
  On a site installed from the realty kit, set Search results page to `/property-for-sale` in the theme settings; the kit does not set it.

## 0.6.0

- The footer shows a “Powered by Hatamoto CMS” link to hatamoto.dev after the copyright.
  Turn it off in the theme settings (`show_credit`, on by default).
  A builder footer part replaces the theme footer, so the link is absent on a site that uses one.

## 0.5.1

The search on a homes site (realty) is styled. The filter bar, the Grid and List switch, the "Email me new matches" box and the result cards showed as bare browser controls and full-width images; they now look like the places search. Cars, places and jobs sites are unchanged.

## 0.5.0

Job boards: job rows, a job page with an Apply bar, company pages and the employer blocks. Realty, directory and dealer sites look the same as before.

- Listings with an employment type, or Listing layout set to Job, show as rows: a company logo or an initials tile, title, company and place, workplace and type, salary (`£55k-£68k a year`) and how long ago it was posted. Featured jobs carry a bar and a "Featured" label.
- The job page has the salary, type, place, level and closing date in a ledger, the description and benefits, an Apply card on desktop and a bar fixed to the bottom on phones. Jobs that apply by link go to the plugin's outbound route; jobs that apply on the site go to the application form, under a note on who receives it and how long it is kept. A closed or filled job says so, drops every Apply button and shows similar jobs.
- Company pages (`single-company`, `archive-company`) show the logo or tile, size, website, location, the about text and the company's open jobs.
- `search_hero` has a Jobs search type: one labelled search box that sends `q` to the jobs page.
- The listings plugin's search page gets a filter rail beside the results on desktop and a two column filter grid on a phone, with every result as a row.
- The application form (the `listing-enquiry` form) has labelled fields, 44 px controls, a visible file type and size hint and a boxed error summary.
- Employer account, applications with a stage control, post a job, package cards and job alerts are styled in the same density, light and dark.
- Realty, directory and dealer sites are unchanged.

## 0.4.1

Local business sites: the search page and the account pages the listings plugin prints now match the theme.

- Search results are cards in three columns (two on a tablet, one on a phone) with the photo, rating and "No reviews yet" in grey; the list view shows rows. The filters sit in one bar with What and Where first. Count, "How results are ranked" and the Grid, List and Map switch share one row; with a map the results and the map sit side by side.
- Paid placements show in a marked "Featured" band; the pager, the no-results hints and the "Email me new matches" box are styled.
- Every listings block (search, sign in, account, claim, add your business, advertise) keeps the page margins on a phone.
- On the account page "Delete my account" is a red outline button and the sign-out buttons are secondary.
- Place pages show "✓ Claimed" or an "Is this yours? Claim it" link next to the name when the listings plugin is installed, and a "Message this business" form for claimed places only. Without the plugin the page is unchanged.
- The reviews block is styled wherever the plugin prints it. It is not yet shown on the place page itself: that needs a listings update.
- Realty and dealer sites are unchanged.

## 0.4.0

Local business sites: a place layout, category and area pages, a printed index and a what and where search. Realty and dealer sites look the same as before.

- A place variant for local directories: a place page with trading status, Call, Website and Directions buttons, an opening hours table, features and a map slot. A site with categories gets it by default (Listing layout can force Home, Vehicle or Place).
- Category and area pages show the intro, the next level down and the places in it as rows, with a See all link to the search page.
- A new Browse index section prints the categories (or areas) as a ruled index, with the number of places in each.
- The search hero can be a what and where search that sends the text and the area to the search page.
- The sign in, claim, add your business, advertise and review parts the listings plugin prints are styled to match.
- Realty and dealer sites are unchanged.

## 0.3.0

Dealer fixes.

- Car page: enquiry card and payment fixes.
- Kit pages get a proper h1 in the page title.
- The 404 page is neutral for both realty and dealer sites.
- Reviews band and search hero copy fixes for the vehicle variant.

## 0.2.0

Dealer: vehicle variant, spec table, enquiry tabs, make -> model script, call/WhatsApp bar, finance, part-exchange and recently-sold layouts.

- A vehicle variant for used car dealers: a car listing shows a card with a windscreen price, a key facts ledger and a specification table, chosen by the make and mileage fields (or the Listing layout setting); homes look the same as before.
- A car page with a gallery, status, a test drive and enquiry card that switches between Ask a question and Book a test drive, similar cars, and a phone bar with Call and WhatsApp.
- The search hero can be a car search: make, model, maximum price and maximum mileage, a count of cars in stock and quick filter chips. A small script narrows the models to the chosen make and loads only on sites with cars.
- Used cars, recently sold, finance and part exchange pages are styled, including the credit example (one size for every item) and a number plate registration field.
- New setting Text on the accent colour for bright accents such as yellow.
- A footer slot for a credit statement that appears when the listings plugin provides it.

## 0.1.0

- First version: a paper-and-ink listings theme with a realty variant, in light and dark.
- Home: a search hero (Buy or Rent, area, maximum price), featured homes, a valuation band and a reviews band.
- Search results: a filter form, cards with a status slip (Featured, Reduced, Under offer, Sold STC, Let agreed), paging, and a List and Map switch that appears when a map plugin is active.
- A listing: a photo mosaic (a swipeable row on phones), price, a ruled ledger of facts, features, description, floor plans, energy chart, material information and similar homes. An enquiry card with the agent, call, email and, when the listing loads it, your form sits beside the text; on phones a bar with the same actions stays at the bottom.
- Agent and area pages, with their homes listed on them. A 404 page that points to the search.
- Long text pages, such as fees and privacy, get a 680 px reading column and ruled tables that scroll inside their own width on phones.
- Settings: colour mode, spacing, listing layout, currency symbol, enquiry form slug and search results page.
- Everything works without JavaScript; the only script remembers the visitor's colour mode.
