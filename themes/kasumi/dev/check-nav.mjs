// Dev only. Checks that only one header link is marked as the current page.
// Usage: node themes/kasumi/dev/check-nav.mjs <base> <outdir>
// Run the site first: scripts/dev-site.sh studio themes/kasumi --serve
// Needs the dev seed's nested duplicate ("Classes" > "Timetable" to /schedule, ahead of the
// top-level "Schedule"), and "Book a class" pointing at /book (the filled header button).
// On /schedule and /pricing, exactly one .km-nav link and one .km-menu__panel
// link carries aria-current="page", and it is the first item for that page in document order, nested or not.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = process.argv[3] || 'build/shots/kasumi-nav';
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const problems = [];

for (const w of [1440, 390]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') problems.push(`${w}: console: ${m.text()}`); });
  page.on('pageerror', (e) => problems.push(`${w}: ${e.message}`));
  for (const [path, label] of [['/schedule', 'Timetable'], ['/pricing', 'Pricing']]) {
    await page.goto(BASE + path);
    for (const sel of ['.km-nav', '.km-menu__panel']) {
      const cur = await page.$$eval(`${sel} a[aria-current="page"]`, (as) => as.map((a) => a.textContent.trim()));
      if (cur.length !== 1 || cur[0] !== label) problems.push(`${w} ${path} ${sel}: current ${JSON.stringify(cur)}, want ["${label}"]`);
    }
    await page.screenshot({ path: `${OUT}/nav-${path.slice(1)}-${w}.png` });
  }
  await page.goto(BASE + '/schedule');
  const dup = await page.$$eval('.km-nav a[href="/schedule"]', (as) => as.map((a) => !!a.closest('ul')));
  if (dup.length < 2 || !dup[0]) problems.push('seed: the header needs two items to /schedule, the first one nested (dev/seed.json)');
  const pill = await page.$eval('.km-nav a[href="/book"]', (a) => getComputedStyle(a).backgroundColor).catch(() => null);
  if (!pill || pill === 'rgba(0, 0, 0, 0)') problems.push(`${w}: the header "Book a class" item must point at /book and be filled (got ${pill})`);
  console.log('ok  ', w);
  await ctx.close();
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
