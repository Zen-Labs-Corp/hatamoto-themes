// Dev only. Dark-mode shots of the main surfaces (scripts/shoot.mjs shoots light only).
// Usage: node themes/omotenashi/dev/shoot-dark.mjs <base> <outdir>
// Run the site first: scripts/dev-site.sh charity themes/omotenashi --serve
// Writes <outdir>/<name>-dark-<width>.png at 1440 and 390 wide. Fails on a
// console error, a wrong status, a page that is not dark, or horizontal
// overflow at 390.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = process.argv[3] || 'build/shots/omotenashi-dark';
mkdirSync(OUT, { recursive: true });
const shots = [
  { name: 'home', path: '/' },
  { name: 'cause', path: '/causes/breakfast-clubs' },
  { name: 'campaign', path: '/campaigns/winter-warmth-appeal' },
  { name: 'report', path: '/impact/impact-2025' },
  { name: 'role', path: '/volunteer/van-driver' },
  { name: 'donate', path: '/donate' },
  { name: 'cause-larder', path: '/causes/saturday-larder' },
  { name: 'cause-warm-homes', path: '/causes/warm-homes' },
];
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
    if (!resp || resp.status() !== 200) problems.push(`${where}: status ${resp && resp.status()}, want 200`);
    if ((await page.evaluate(() => document.documentElement.dataset.theme)) !== 'dark') problems.push(`${where}: not dark`);
    if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) problems.push(`${where}: horizontal overflow`);
    await page.screenshot({ path: `${OUT}/${shot.name}-dark-${w}.png`, fullPage: true });
    console.log('ok  ', where);
    await ctx.close();
  }
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
