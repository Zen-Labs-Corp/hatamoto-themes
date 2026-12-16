// Dev only. Writes a place seed for hinata from site-types/directory/seed.json.
// Usage: node themes/hinata/dev/place-seed.mjs [--home-variant]
// Then: DEV_SITE_SEED=build/dev/hinata-place-seed.json scripts/dev-site.sh directory themes/hinata --serve
// --home-variant writes build/dev/hinata-place-home-seed.json with the Listing layout set to home:
// area pages must fall back to the realty layout there.
// Output goes under build/ only; the site type and the realty dev seed are never touched.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const root = new URL('../../../', import.meta.url);
const s = JSON.parse(readFileSync(new URL('site-types/directory/seed.json', root), 'utf8'));
const homeVariant = process.argv.includes('--home-variant');

const home = s.pages.find((p) => p.home);
if (!home) throw new Error('directory seed has no home page');
const i = home.sections.findIndex((x) => x.type === 'hero');
if (i < 0) throw new Error('directory seed home has no hero section');
const hero = home.sections[i].content;
if (!home.sections.some((x) => x.type === 'entry_list')) throw new Error('directory seed home has no entry_list section');
for (const need of ['category', 'area', 'listing']) {
  if (!s.entries?.[need]?.length) throw new Error(`directory seed has no ${need} entries`);
}
if (!s.entries.listing.some((e) => e.attributes?.featured)) throw new Error('directory seed has no featured listing');

// The hero becomes the what and where search; the printed index and the featured row follow it,
// the seed's own entry lists stay as they are.
home.sections.splice(
  i,
  1,
  {
    id: 'search',
    type: 'search_hero',
    content: {
      variant: 'place',
      headline: hero.headline,
      lede: 'Cafes, trades, shops and services near you.',
      image: hero.heroImage,
      imageAlt: hero.imageAlt || '',
      action: '/search',
      chips: [
        { label: 'Plumbers', href: '/category/trades/plumbers' },
        { label: 'Cafes', href: '/category/cafes' },
        { label: 'Kettlewick', href: '/area/kettlewick' },
      ],
    },
  },
  { id: 'browse', type: 'ref_index', content: { heading: 'Browse by category', schema: 'category', counts: true } },
  { id: 'new', type: 'featured_entries', content: { heading: 'Featured places', schema: 'listing', attr: 'featured', limit: 3 } },
);

s.site.colour = '#b3261e';
s.theme_settings = { ...(s.theme_settings || {}), hinata: { listing_archive_url: '/search', ...(homeVariant ? { listing_variant: 'home' } : {}) } };

mkdirSync(new URL('build/dev/', root), { recursive: true });
const out = homeVariant ? 'build/dev/hinata-place-home-seed.json' : 'build/dev/hinata-place-seed.json';
writeFileSync(new URL(out, root), JSON.stringify(s, null, 1));
console.log('wrote', out);
