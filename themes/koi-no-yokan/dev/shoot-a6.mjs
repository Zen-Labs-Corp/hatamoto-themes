// Dev only. Checks the shared grid and hero on lists that are not projects.
// Usage: node themes/koi-no-yokan/dev/shoot-a6.mjs <base> <outdir>
// Run the site first: DEV_SITE_SEED=themes/koi-no-yokan/dev/grid-seed.json scripts/dev-site.sh photo themes/koi-no-yokan --serve
// Writes <outdir>/<name>-<width>.png for /series and /blog at 1440 and 390 wide.
// Fails on a wrong status, fewer than 3 grid items, an unloaded grid image,
// horizontal overflow, not exactly one h1, or a project-only word in the shared parts.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = process.argv[3] || 'build/shots/koi-no-yokan-a6';
mkdirSync(OUT, { recursive: true });
const problems = [];

for (const part of ['hero-fullbleed', 'grid-justified']) {
  const src = readFileSync(new URL(`../partials/${part}.html`, import.meta.url), 'utf8');
  if (/project|\/work/.test(src)) problems.push(`partials/${part}.html names a project type or /work`);
}

const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
for (const [name, path] of [['series', '/series'], ['blog', '/blog']]) {
  for (const w of [1440, 390]) {
    const where = `${name} ${w}`;
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
    const page = await ctx.newPage();
    const resp = await page.goto(BASE + path, { waitUntil: 'networkidle' });
    if (!resp || resp.status() !== 200) problems.push(`${where}: status ${resp && resp.status()}`);
    // shots do not scroll, so load every lazy image first
    await page.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach((i) => { i.loading = 'eager'; }));
    await page.waitForLoadState('networkidle');
    const r = await page.evaluate(() => ({
      items: document.querySelectorAll('.kn-grid .kn-grid__item').length,
      broken: [...document.querySelectorAll('.kn-grid img')].filter((i) => !i.complete || i.naturalWidth === 0).length,
      h1: document.querySelectorAll('h1').length,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    }));
    if (r.items < 3) problems.push(`${where}: ${r.items} grid items, want >= 3`);
    if (r.broken) problems.push(`${where}: ${r.broken} grid images not loaded`);
    if (r.h1 !== 1) problems.push(`${where}: ${r.h1} h1`);
    if (r.overflow > 1) problems.push(`${where}: horizontal overflow ${r.overflow}px`);
    await page.screenshot({ path: `${OUT}/${name}-${w}.png`, fullPage: true });
    console.log('ok  ', where);
    await ctx.close();
  }
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
