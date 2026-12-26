// Dev only. Writes a dealer seed for hinata from site-types/dealer/seed.json.
// Usage: node themes/hinata/dev/dealer-seed.mjs [--no-phone | --wa-only]
// Then: DEV_SITE_SEED=build/dev/hinata-dealer-seed.json scripts/dev-site.sh dealer themes/hinata --serve
// It also turns /terms into a kit-shaped page (first block a content headline, no hero) and adds an empty reviews band to the home.
// Output goes under build/ only; the site type and the realty dev seed are never touched.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const root = new URL('../../../', import.meta.url);
const s = JSON.parse(readFileSync(new URL('site-types/dealer/seed.json', root), 'utf8'));
const noPhone = process.argv.includes('--no-phone');
const waOnly = process.argv.includes('--wa-only');

const home = s.pages.find((p) => p.home);
if (!home) throw new Error('dealer seed has no home page');
const i = home.sections.findIndex((x) => x.type === 'hero');
if (i < 0) throw new Error('dealer seed home has no hero section');
const hero = home.sections[i].content;

// Replace the home hero with the theme's vehicle search card; the seed's own featured sections stay as they are.
home.sections.splice(
  i,
  1,
  {
    id: 'search',
    type: 'search_hero',
    content: {
      variant: 'vehicle',
      headline: 'Used cars, checked and ready to drive away',
      image: hero.heroImage,
      imageAlt: hero.imageAlt || '',
      action: '/used-cars',
      chips: [
        { label: 'Automatic', href: '/used-cars?f4=Automatic' },
        { label: 'Under 30,000 miles', href: '/used-cars?f5=30000' },
        { label: 'Hybrid and electric', href: '/used-cars?f3=Hybrid' },
        { label: 'Under £10,000', href: '/used-cars?max=10000' },
      ],
    },
  },
);

// kit-shaped page: the title is the first content block (no hero), as the dealer kit ships its pages
const terms = s.pages.find((p) => p.slug === 'terms');
if (!terms) throw new Error('dealer seed has no terms page');
terms.sections = [
  { id: 'kit-title', type: 'content', content: { headline: terms.name, body: '<p>The terms for using this website and buying from us.</p>' } },
  ...terms.sections.filter((x) => x.type !== 'hero'),
];
// a reviews band with nothing in it must print nothing
home.sections.push({ id: 'proof-empty', type: 'reviews_band', content: {} });

s.site.colour = '#f2c200';
s.theme_settings = { ...(s.theme_settings || {}), hinata: { accent_text: 'dark', listing_archive_url: '/used-cars' } };
// the shoot script checks wa.me drops the trunk zero and the punctuation
if (!noPhone && !waOnly) s.business.contact_points[0].phone = '+44 (0)113 496.0123';
if (noPhone) {
  delete s.business;
  delete s.site.phone;
}
// WhatsApp contact point only: no business or site phone, so the bar has no Call link
if (waOnly) {
  delete s.business.phone;
  delete s.site.phone;
}

mkdirSync(new URL('build/dev/', root), { recursive: true });
const out = noPhone ? 'build/dev/hinata-dealer-nophone-seed.json' : waOnly ? 'build/dev/hinata-dealer-waonly-seed.json' : 'build/dev/hinata-dealer-seed.json';
writeFileSync(new URL(out, root), JSON.stringify(s, null, 1));
console.log('wrote', out);
