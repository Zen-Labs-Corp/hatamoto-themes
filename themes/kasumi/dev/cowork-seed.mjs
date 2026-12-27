// Dev only. Writes the kasumi cowork dev seed from site-types/cowork/seed.json: the home's space entry_list
// becomes space_cards, a location_card follows the testimonials, the theme setting preset=bright, and one space names its location by slug.
// Usage: node themes/kasumi/dev/cowork-seed.mjs [out=build/kasumi-cowork-seed.json]
// Then: DEV_SITE_SEED=build/kasumi-cowork-seed.json scripts/dev-site.sh cowork themes/kasumi --serve
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
const root = new URL('../../../', import.meta.url);
const out = process.argv[2] || 'build/kasumi-cowork-seed.json';
const s = JSON.parse(readFileSync(new URL('site-types/cowork/seed.json', root), 'utf8'));
const home = s.pages.find((p) => p.home) || s.pages[0];
home.sections = home.sections.flatMap((b) => {
  if (b.type === 'entry_list' && b.content?.schema === 'space') {
    return [{ id: 'space_cards-1', type: 'space_cards', content: { heading: b.content.heading, intro: b.content.subheading, limit: 6, linkLabel: 'All spaces', linkUrl: '/spaces' } }];
  }
  if (b.type === 'testimonials') return [b, { id: 'location_card-1', type: 'location_card', content: { eyebrow: 'Visit', heading: 'Find us' } }];
  return [b];
});
// one space names its location by slug (the field is free text): the page must still find it
s.entries.space.find((e) => e.slug === 'desk-area').attributes.location = 'canal-street';
// a location with an address and nothing else: no empty facts list
s.entries.location.push({ name: 'Westside', slug: 'westside', days_ago: 10, content: '<p>Opening soon.</p>', attributes: { address: '2 Mill Lane, Fennick FN1 2AB' } });
s.theme_settings = { ...(s.theme_settings || {}), kasumi: { ...(s.theme_settings?.kasumi || {}), preset: 'bright' } };
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(s, null, 2) + '\n');
console.log(out);
