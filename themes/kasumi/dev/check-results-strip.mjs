// Dev only. Regression check for the results_strip section: it must list only matches
// where the club played (home_team or away_team set), stop at the limit, show an
// outcome only when exactly one side is the club, and print nothing when no match
// qualifies.
// Usage:
//   node themes/kasumi/dev/check-results-strip.mjs seed <club seed.json> <out seed.json>
//   DEV_SITE_SEED=<out seed.json> scripts/dev-site.sh club themes/kasumi --serve
//   node themes/kasumi/dev/check-results-strip.mjs check <base>
// `seed` adds a stand-in `match` type (the Fixtures plugin owns the real one), eight played
// matches and a results_strip block (limit 3) on the home page.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const [mode, a, b] = process.argv.slice(2);

// oldest first; name, home, away, home_score, away_score, home_team, away_team (set = the club's side)
const matches = [
  ['Other A', 'Brookside Albion', 'Hollins United', 2, 1, '', ''],
  ['Other B', 'Kestrel Park', 'Mill Lane', 0, 0, '', ''],
  ['Home win', 'Kestrel Park', 'Orchard Rangers', 2, 1, 'mens-1st', ''],
  ['Away loss', 'Ferncliffe', 'Kestrel Park', 3, 0, '', 'mens-1st'],
  ['Other C', 'Westbrook Town', 'Ferncliffe', 1, 1, '', ''],
  ['Home draw', 'Kestrel Park', 'Westbrook Town', 1, 1, 'mens-1st', ''],
  ['Away win', 'Orchard Rangers', 'Kestrel Park', 0, 2, '', 'mens-1st'],
  ['Derby', "Men's 1st", "Men's 2nd", 3, 0, 'mens-1st', 'mens-2nd'],
];

if (mode === 'seed') {
  const seed = JSON.parse(readFileSync(a, 'utf8'));
  seed.schemas.push({ slug: 'match', name: 'Matches', like: 'post', settings: { url_pattern: '/match/{slug}' }, schema: { type: 'object', title: 'Match', properties: {
    match_state: { type: 'string', title: 'State' }, kickoff: { type: 'string', title: 'Kickoff' },
    home_name: { type: 'string', title: 'Home' }, away_name: { type: 'string', title: 'Away' },
    home_score: { type: 'integer', title: 'Home score' }, away_score: { type: 'integer', title: 'Away score' },
    home_team: { type: 'string', title: 'Home team' }, away_team: { type: 'string', title: 'Away team' } } } });
  seed.entries.match = matches.map(([name, h, aw, hs, as, ht, at], i) => ({ name, slug: `m-${i}`, days_ago: 40 - i, attributes: {
    match_state: 'played', kickoff: `2026-01-${String(10 + i).padStart(2, '0')}T14:00:00Z`, home_name: h, away_name: aw, home_score: hs, away_score: as, home_team: ht, away_team: at } }));
  const home = seed.pages.find((p) => p.home);
  home.sections = [...home.sections, { id: 'rs', type: 'results_strip', content: { heading: 'Results', limit: 3 } }];
  writeFileSync(b, JSON.stringify(seed, null, 1));
} else if (mode === 'check') {
  const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
  const base = (a || 'http://127.0.0.1:8080').replace(/\/$/, '');
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  const rows = await page.$$eval('.km-results .km-result', (els) => els.map((e) => ({ t: e.querySelector('.km-result__sides').textContent.replace(/\s+/g, ' ').trim(), o: e.querySelector('.km-result__o')?.textContent.trim() || '' })));
  await browser.close();
  console.log(JSON.stringify(rows));
  const want = [["Men's 1st 3-0 Men's 2nd", ''], ['Orchard Rangers 0-2 Kestrel Park', 'W'], ['Kestrel Park 1-1 Westbrook Town', 'D']];
  const problems = [];
  if (rows.length !== 3) problems.push(`expected 3 rows, got ${rows.length}`);
  rows.forEach((r, i) => {
    if (/Brookside|Mill Lane|Westbrook Town 1-1 Ferncliffe/.test(r.t)) problems.push(`other clubs' match listed: ${r.t}`);
    if (want[i] && r.o !== want[i][1]) problems.push(`row ${i} outcome "${r.o}", want "${want[i][1]}"`);
  });
  if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
  console.log('results_strip: ok');
} else { console.error('usage: seed <in> <out> | check <base>'); process.exit(64); }
