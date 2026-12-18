// Dev only. Writes a jobs seed for hinata from site-types/jobs/seed.json.
// Usage: node themes/hinata/dev/jobs-seed.mjs [--forced]
// Then: DEV_SITE_SEED=build/dev/hinata-jobs-seed.json scripts/dev-site.sh jobs themes/hinata --serve
// The home hero becomes the jobs search_hero, the latest and company lists give way to featured_entries,
// and pages (jobs, post-a-job, employers, job-alerts, candidate-privacy) are added, with the kit menus: shoot-jobs.mjs
// swaps the plugin and form fixtures (dev/jobs-fixture.html) into them.
// --forced writes build/dev/hinata-jobs-forced-seed.json instead: the realty dev seed with Listing layout
// set to Job, a smoke test of the job templates on listings that have no job fields.
// Output goes under build/ only; the site type and the realty dev seed are never touched.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const root = new URL('../../../', import.meta.url);
const forced = process.argv.includes('--forced');

mkdirSync(new URL('build/dev/', root), { recursive: true });

if (forced) {
  const r = JSON.parse(readFileSync(new URL('themes/hinata/dev/seed.json', root), 'utf8'));
  r.theme_settings = { ...(r.theme_settings || {}), hinata: { listing_variant: 'job', listing_archive_url: '/properties' } };
  writeFileSync(new URL('build/dev/hinata-jobs-forced-seed.json', root), JSON.stringify(r, null, 1));
  console.log('wrote build/dev/hinata-jobs-forced-seed.json');
  process.exit(0);
}

const s = JSON.parse(readFileSync(new URL('site-types/jobs/seed.json', root), 'utf8'));
const home = s.pages.find((p) => p.home);
if (!home) throw new Error('jobs seed has no home page');
home.sections = [
  { id: 'search', type: 'search_hero', content: { variant: 'jobs', headline: 'Find your next job', action: '/jobs' } },
  { id: 'featured', type: 'featured_entries', content: { heading: 'Featured jobs', schema: 'listing', attr: 'featured', limit: 6, linkText: 'All jobs', linkUrl: '/jobs' } },
];

// a featured job of the one company with no logo puts an initials tile on the home page
const scarth = s.entries.listing.find((e) => e.slug === 'marketing-executive-scarth-and-co');
if (!scarth) throw new Error('jobs seed has no Scarth and Co job');
scarth.attributes.featured = true;

// plain pages the fixtures are swapped into
const plain = [
  ['jobs', 'Jobs', 'Every open job on the board.'],
  ['post-a-job', 'Post a job', 'Reach designers and product people across the North.'],
  ['employers', 'Employers', 'Your jobs and the people who applied.'],
  ['job-alerts', 'Job alerts', 'Manage your job alerts.'],
  ['candidate-privacy', 'How we handle applications', 'Applications go to the company you apply to and are kept for 180 days.'],
];
// /jobs and /employers are builder pages whose first block is not a headline (the kit has only a plugin
// section there, which prints no h1); featured_entries stands in for it until shoot-jobs.mjs swaps the fixture in
const builder = new Set(['jobs', 'employers']);
for (const [slug, name, text] of plain) {
  if (s.pages.some((p) => p.slug === slug)) continue;
  const page = { slug, name, description: text };
  if (builder.has(slug)) {
    page.sections = [{ id: 'list', type: 'featured_entries', content: { heading: name, schema: 'listing', attr: 'featured', limit: 3 } }];
  } else {
    page.content = `<p>${text}</p>`;
  }
  s.pages.push(page);
}

// the kit's menus: flat url items, 7 in the header and 9 in the footer
const links = (items) => items.map(([label, url]) => ({ label, url }));
s.menus = {
  header: links([['Jobs', '/jobs'], ['Remote', '/remote-jobs'], ['Companies', '/companies'], ['Job alerts', '/job-alerts'], ['Pricing', '/pricing'], ['Employers', '/employers'], ['Post a job', '/post-a-job']]),
  footer: links([['About', '/about'], ['Contact', '/contact'], ['Help', '/help'], ['Jobs', '/jobs'], ['Companies', '/companies'], ['Post a job', '/post-a-job'], ['Privacy', '/candidate-privacy'], ['Terms', '/terms'], ['Cookies', '/cookies']]),
};
s.shots = [
  ...s.shots,
  ...plain.filter(([slug]) => slug !== 'candidate-privacy').map(([slug]) => ({ name: slug, path: `/${slug}` })),
];

s.site.colour = '#2340c4';
s.theme_settings = { ...(s.theme_settings || {}), hinata: { listing_archive_url: '/jobs' } };

writeFileSync(new URL('build/dev/hinata-jobs-seed.json', root), JSON.stringify(s, null, 1));
console.log('wrote build/dev/hinata-jobs-seed.json');
