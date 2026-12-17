// Dev only. Writes a jobs seed for hinata from site-types/jobs/seed.json.
// Usage: node themes/hinata/dev/jobs-seed.mjs [--forced]
// Then: DEV_SITE_SEED=build/dev/hinata-jobs-seed.json scripts/dev-site.sh jobs themes/hinata --serve
// The home hero becomes the jobs search_hero, the latest and company lists give way to featured_entries,
// and plain pages (jobs, post-a-job, employers, job-alerts, candidate-privacy) are added: shoot-jobs.mjs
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
for (const [slug, name, text] of plain) {
  if (!s.pages.some((p) => p.slug === slug)) s.pages.push({ slug, name, description: text, content: `<p>${text}</p>` });
}
s.shots = [
  ...s.shots,
  ...plain.filter(([slug]) => slug !== 'candidate-privacy').map(([slug]) => ({ name: slug, path: `/${slug}` })),
];

s.site.colour = '#2340c4';
s.theme_settings = { ...(s.theme_settings || {}), hinata: { listing_archive_url: '/jobs' } };

writeFileSync(new URL('build/dev/hinata-jobs-seed.json', root), JSON.stringify(s, null, 1));
console.log('wrote build/dev/hinata-jobs-seed.json');
