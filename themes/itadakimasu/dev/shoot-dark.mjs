// Dev only. Dark-mode shots of every seed page (scripts/shoot.mjs shoots light only).
// Usage: node themes/itadakimasu/dev/shoot-dark.mjs <base> <outdir> [seed.json]
// The seed defaults to dev/seed.json (the restaurant); pass another to shoot its pages.
// Run the site first: scripts/dev-site.sh restaurant themes/itadakimasu --serve
// Writes <outdir>/<name>-dark-<width>.png at 1440 and 390 wide. Fails on a
// console error, a wrong status, a page that is not dark, or horizontal
// overflow at 390.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = process.argv[3] || 'build/shots/itadakimasu-dark';
mkdirSync(OUT, { recursive: true });
const seedPath = process.argv[4] ? process.argv[4] : new URL('./seed.json', import.meta.url);
const shots = JSON.parse(readFileSync(seedPath, 'utf8')).shots;
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const problems = [];

for (const shot of shots) {
  for (const w of [1440, 390]) {
    const where = `${shot.name} dark ${w}`;
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: 'dark' });
    await ctx.addInitScript(() => localStorage.setItem('hm-theme', 'dark'));
    const page = await ctx.newPage();
    page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) problems.push(`${where}: console: ${m.text()}`); });
    page.on('pageerror', (e) => problems.push(`${where}: ${e.message}`));
    const resp = await page.goto(BASE + shot.path, { waitUntil: 'networkidle' });
    const want = shot.status || 200;
    if (!resp || resp.status() !== want) problems.push(`${where}: status ${resp && resp.status()}, want ${want}`);
    await page.evaluate(() => document.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; }));
    await page.waitForLoadState('networkidle');
    if ((await page.evaluate(() => document.documentElement.dataset.theme)) !== 'dark') problems.push(`${where}: not dark`);
    if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) problems.push(`${where}: horizontal overflow`);
    await page.screenshot({ path: `${OUT}/${shot.name}-dark-${w}.png`, fullPage: true });
    console.log('ok  ', where);
    await ctx.close();
  }
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
