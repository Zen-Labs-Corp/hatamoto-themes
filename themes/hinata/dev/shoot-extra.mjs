// Dev only. Dark-mode and JavaScript-off shots of every seed page
// (scripts/shoot.mjs shoots light only, with scripts on).
// Usage: node themes/hinata/dev/shoot-extra.mjs <base> <outdir>
// Run the site first: scripts/dev-site.sh realty themes/hinata --serve
// Writes <outdir>/<name>-dark-<width>.png and <name>-nojs-<width>.png at 1440
// and 390 wide. Fails on a console error, a wrong status, a page that is not
// dark, horizontal overflow, or (scripts off) a missing gallery list, contact
// link or search form. Also: the realty layout still asks for the mortgage estimate (no
// "disclosure"), one h1 per page, and the 404 copy has no "home" or "homes" (homepage is fine).
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = process.argv[3] || 'build/shots/hinata-extra';
mkdirSync(OUT, { recursive: true });
const shots = JSON.parse(readFileSync(new URL('./seed.json', import.meta.url), 'utf8')).shots;
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const problems = [];

for (const shot of shots) {
  for (const w of [1440, 390]) {
    for (const mode of ['dark', 'nojs']) {
      const where = `${shot.name} ${mode} ${w}`;
      const dark = mode === 'dark';
      const ctx = await browser.newContext(dark
        ? { viewport: { width: w, height: 900 }, colorScheme: 'dark' }
        : { viewport: { width: w, height: 900 }, javaScriptEnabled: false });
      if (dark) await ctx.addInitScript(() => localStorage.setItem('hm-theme', 'dark'));
      const page = await ctx.newPage();
      page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) problems.push(`${where}: console: ${m.text()}`); });
      page.on('pageerror', (e) => problems.push(`${where}: ${e.message}`));
      const resp = await page.goto(BASE + shot.path, { waitUntil: 'networkidle' });
      const want = shot.status || 200;
      if (!resp || resp.status() !== want) problems.push(`${where}: status ${resp && resp.status()}, want ${want}`);
      if (dark && (await page.evaluate(() => document.documentElement.dataset.theme)) !== 'dark') problems.push(`${where}: not dark`);
      if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) problems.push(`${where}: horizontal overflow`);
      if (!dark && want === 200) {
        if (shot.path.startsWith('/property/')) {
          if ((await page.locator('.hin-gal__all img').count()) === 0) problems.push(`${where}: no gallery images`);
          if ((await page.locator('a[href^="tel:"], a[href^="mailto:"]').count()) === 0) problems.push(`${where}: no tel: or mailto: link`);
        }
        if ((shot.path === '/' || shot.path === '/properties') && (await page.locator('form[method="get"]').count()) === 0) problems.push(`${where}: no GET search form`);
      }
      await page.screenshot({ path: `${OUT}/${shot.name}-${mode}-${w}.png`, fullPage: true });
      console.log('ok  ', where);
      await ctx.close();
    }
  }
}
// realty keeps the mortgage estimate: the realty layout dispatches payment_estimate without "disclosure"
const realty = readFileSync(new URL('../layouts/single-listing.html', import.meta.url), 'utf8');
if (!/"Type" "payment_estimate" "Content" \(dict "entry" \.ID\)/.test(realty) || /disclosure/.test(realty)) problems.push('realty payment_estimate dispatch changed');
// one h1 per page, neutral 404 copy
for (const shot of shots) {
  const html = await (await fetch(BASE + shot.path)).text();
  const n = (html.match(/<h1[\s>]/g) || []).length;
  if (n !== 1) problems.push(`${shot.name}: ${n} h1`);
  if (shot.status === 404) {
    const m = html.match(/<section class="hin-wrap hin-error">[\s\S]*?<\/section>/);
    if (!m || /\bhomes?\b/i.test(m[0])) problems.push('404 copy says home(s)');
  }
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
