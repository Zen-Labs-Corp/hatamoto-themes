// Dev only. Shoots the event-tickets widget fixture (dev/tickets-fixture.html) inside the tour panel.
// Usage: node themes/yuugen/dev/shoot-tickets.mjs <base> <outdir>
// Run the site first: DEV_SITE_SEED=site-types/tours/seed.json scripts/dev-site.sh tours themes/yuugen --serve
// Light and dark, 1440 and 390 wide. Fails on console errors, horizontal overflow at 390, a panel that
// is not sticky at 1440, a bottom bar that covers the footer at 390, and a JS-off page without h1 or #hm-yg-tour-book.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = process.argv[3] || 'build/shots/yuugen-tickets';
mkdirSync(OUT, { recursive: true });
const fixture = readFileSync(new URL('./tickets-fixture.html', import.meta.url), 'utf8');
// [path, host, mode, template id]
const hosts = {
  panel: ['/tours/old-harbour-walk', '.yg-tour-panel__body', 'replace', 'panel'],
  'book-time': ['/tours/old-harbour-walk', '.yg-tour-panel__body', 'replace', 'book-time'],
};
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const problems = [];

for (const mode of ['light', 'dark']) {
  for (const w of [1440, 390]) {
    for (const id of Object.keys(hosts)) {
      const [path, sel, , tid] = hosts[id];
      const where = `${id} ${mode} ${w}`;
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: mode });
      if (mode === 'dark') await ctx.addInitScript(() => localStorage.setItem('hm-theme', 'dark'));
      const page = await ctx.newPage();
      page.on('console', (m) => { if (m.type() === 'error') problems.push(`${where}: console: ${m.text()}`); });
      page.on('pageerror', (e) => problems.push(`${where}: ${e.message}`));
      await page.goto(BASE + path);
      await page.evaluate(([html, tid, host]) => {
        const t = new DOMParser().parseFromString(html, 'text/html').getElementById(tid);
        document.querySelector(host).innerHTML = t.innerHTML;
      }, [fixture, tid, sel]);
      if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) problems.push(`${where}: horizontal overflow`);
      if (w === 1440) {
        const pos = await page.evaluate(() => getComputedStyle(document.querySelector('.yg-tour__side')).position);
        if (pos !== 'sticky') problems.push(`${where}: panel position ${pos}, want sticky`);
      } else {
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
        const edges = await page.evaluate(() => {
          const bar = document.querySelector('.yg-tour-bar');
          const foot = document.querySelector('footer');
          const last = foot && foot.lastElementChild;
          return bar && last ? [Math.round(last.getBoundingClientRect().bottom), Math.round(bar.getBoundingClientRect().top)] : null;
        });
        if (!edges) problems.push(`${where}: no .yg-tour-bar or footer`);
        else if (edges[0] > edges[1]) problems.push(`${where}: footer bottom ${edges[0]}px under bar top ${edges[1]}px`);
      }
      await page.screenshot({ path: `${OUT}/tickets-${id}-${mode}-${w}.png`, fullPage: true });
      console.log('ok  ', where);
      await ctx.close();
    }
  }
}

// JS off, no injection: the pages and the panel anchor must exist without script
for (const path of ['/tours', '/tours/old-harbour-walk', '/guides/mara-quayle']) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
  const page = await ctx.newPage();
  const res = await page.goto(BASE + path);
  const name = path.replace(/\W+/g, '-').replace(/^-|-$/g, '');
  if (!res || res.status() !== 200) problems.push(`nojs ${path}: status ${res && res.status()}`);
  if ((await page.locator('h1').count()) !== 1) problems.push(`nojs ${path}: h1 count`);
  if (path === '/tours/old-harbour-walk' && (await page.locator('#hm-yg-tour-book').count()) !== 1) problems.push(`nojs ${path}: no #hm-yg-tour-book`);
  await page.screenshot({ path: `${OUT}/nojs-${name}.png`, fullPage: true });
  console.log('ok   nojs', path);
  await ctx.close();
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
