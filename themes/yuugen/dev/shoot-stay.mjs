// Dev only. Shoots the stay-page fixture (dev/stay-fixture.html) inside a seed page.
// Usage: node themes/yuugen/dev/shoot-stay.mjs <base> <outdir>
// Run the site first: scripts/dev-site.sh hotel themes/yuugen --serve
// Light and dark, 1440 and 390 wide. Fails on console errors, and on
// horizontal overflow at 390.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = process.argv[3] || 'build/shots/yuugen-stay';
mkdirSync(OUT, { recursive: true });
const fixture = readFileSync(new URL('./stay-fixture.html', import.meta.url), 'utf8');
const ids = ['book', 'book-details', 'book-confirmed', 'my-booking', 'check-in', 'check-in-done'];
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const problems = [];

for (const mode of ['light', 'dark']) {
  for (const w of [1440, 390]) {
    for (const id of ['bar', ...ids]) {
      const where = `${id} ${mode} ${w}`;
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: mode });
      if (mode === 'dark') await ctx.addInitScript(() => localStorage.setItem('hm-theme', 'dark'));
      const page = await ctx.newPage();
      page.on('console', (m) => { if (m.type() === 'error') problems.push(`${where}: console: ${m.text()}`); });
      page.on('pageerror', (e) => problems.push(`${where}: ${e.message}`));
      // the bar goes into the booking bar of the home page, the rest replaces main
      await page.goto(BASE + (id === 'bar' ? '/' : '/privacy'));
      await page.evaluate(([html, tid]) => {
        const t = new DOMParser().parseFromString(html, 'text/html').getElementById(tid);
        const host = tid === 'bar' ? document.querySelector('.yg-bar__slot') : document.querySelector('main');
        host.innerHTML = t.innerHTML;
      }, [fixture, id]);
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) problems.push(`${where}: horizontal overflow`);
      await page.screenshot({ path: `${OUT}/stay-${id}-${mode}-${w}.png`, fullPage: id !== 'bar' });
      console.log('ok  ', where);
      await ctx.close();
    }
  }
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
