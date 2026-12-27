// Dev only. Shoots the parish surfaces, light and dark, 1440 and 390 wide.
// Usage: node themes/omotenashi/dev/shoot-parish.mjs <base-url> <out-dir>
// Run the site first: python3 themes/omotenashi/dev/parish-seed.py /tmp/omo-parish &&
//   DEV_SITE_SEED=/tmp/omo-parish/seed.json scripts/dev-site.sh parish themes/omotenashi --serve
// The seeder installs no plugin, so parish-fixture.html (the week_times markup) is swapped into
// the footer box (appended) and into /times (main). Fails on a console error, a wrong status,
// a dark run that is not dark, and horizontal overflow at 390.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = process.argv[3] || 'build/shots/omotenashi-parish-x';
mkdirSync(OUT, { recursive: true });
const fixture = readFileSync(new URL('./parish-fixture.html', import.meta.url), 'utf8');
const shots = [
  { name: 'home', path: '/' },
  { name: 'times', path: '/times', week: 'main' },
  { name: 'sermons', path: '/sermons' },
  { name: 'sermon', path: '/sermons/joseph-waits' },
  { name: 'sermon-video', path: '/sermons/through-the-roof' },
  { name: 'series', path: '/series/advent-waiting-well' },
  { name: 'groups', path: '/groups' },
  { name: 'group', path: '/groups/tuesday-evening-group?group=tuesday-evening-group' },
  { name: 'notices', path: '/notices' },
  { name: 'life-events', path: '/life-events' },
  { name: 'live', path: '/live' },
];
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const problems = [];
for (const shot of shots) {
  for (const mode of ['light', 'dark']) {
    for (const w of [1440, 390]) {
      const where = `${shot.name} ${mode} ${w}`;
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: mode });
      if (mode === 'dark') await ctx.addInitScript(() => localStorage.setItem('hm-theme', 'dark'));
      const page = await ctx.newPage();
      page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) problems.push(`${where}: console: ${m.text()}`); });
      page.on('pageerror', (e) => problems.push(`${where}: ${e.message}`));
      const resp = await page.goto(BASE + shot.path, { waitUntil: 'networkidle' });
      if (!resp || resp.status() !== 200) problems.push(`${where}: status ${resp && resp.status()}, want 200`);
      if (mode === 'dark' && (await page.evaluate(() => document.documentElement.dataset.theme)) !== 'dark') problems.push(`${where}: not dark`);
      const done = await page.evaluate(([html, main]) => {
        const t = new DOMParser().parseFromString(html, 'text/html').getElementById('week');
        const foot = document.querySelector('.om-times');
        if (!t || !foot) return false;
        foot.insertAdjacentHTML('beforeend', t.innerHTML);
        if (main) document.querySelector('main').insertAdjacentHTML('beforeend', `<div class="om-wrap">${t.innerHTML}</div>`);
        return true;
      }, [fixture, shot.week]);
      if (!done) problems.push(`${where}: no fixture or no .om-times`);
      if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) problems.push(`${where}: horizontal overflow`);
      await page.screenshot({ path: `${OUT}/${shot.name}-${mode}-${w}.png`, fullPage: true });
      console.log('ok  ', where);
      await ctx.close();
    }
  }
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
