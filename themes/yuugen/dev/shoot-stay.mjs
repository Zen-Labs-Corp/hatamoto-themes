// Dev only. Shoots the stay-page fixture (dev/stay-fixture.html) inside a seed page.
// Usage: node themes/yuugen/dev/shoot-stay.mjs <base> <outdir>
// Run the site first: scripts/dev-site.sh hotel themes/yuugen --serve
// The from-price-* ids add the plugin's price line to every room card (/ and /rooms) and the room aside.
// Light and dark, 1440 and 390 wide. Fails on console errors, and on
// horizontal overflow at 390, and when a plugin section does not
// start at the header's left edge at 390.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = process.argv[3] || 'build/shots/yuugen-stay';
mkdirSync(OUT, { recursive: true });
const fixture = readFileSync(new URL('./stay-fixture.html', import.meta.url), 'utf8');
const hosts = {
  bar: ['/', '.yg-bar__slot'], 'bar-block': ['/', '.yg-bar__slot'],
  'bar-room': ['/rooms/courtyard-double', '.yg-room__side .yg-bar__slot'],
  'bar-offer': ['/offers/the-long-weekend', '.yg-offer__cta .yg-bar__slot'],
  // [path, host, mode, template id]: mode appends/prepends the template instead of replacing the host
  'from-price-home': ['/', '.yg-card--room', 'append', 'from-price'],
  'from-price-rooms': ['/rooms', '.yg-card--room', 'append', 'from-price'],
  'from-price-room': ['/rooms/courtyard-double', '.yg-room__side', 'prepend', 'from-price'],
};
const ids = ['bar', 'bar-block', 'bar-room', 'bar-offer', 'search-block', 'search', 'results', 'rates', 'details', 'pay', 'pay-restart', 'confirmed', 'confirmed-pending', 'manage', 'notice', 'check-in', 'check-in-done', 'calendar', 'calendar-leave', 'manage-balance', 'stay-guide', 'from-price-home', 'from-price-rooms', 'from-price-room'];
// a seed photo that loads, for the room cards
const room = await (await fetch(BASE + '/rooms/courtyard-double')).text();
const photo = (room.match(/src="(\/media\/[^"]+)"/) || [])[1] || '';
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const problems = [];

for (const mode of ['light', 'dark']) {
  for (const w of [1440, 390]) {
    for (const id of ids) {
      const [path, sel, insert, tid] = hosts[id] || ['/privacy', 'main'];
      const where = `${id} ${mode} ${w}`;
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: mode });
      if (mode === 'dark') await ctx.addInitScript(() => localStorage.setItem('hm-theme', 'dark'));
      const page = await ctx.newPage();
      page.on('console', (m) => { if (m.type() === 'error') problems.push(`${where}: console: ${m.text()}`); });
      page.on('pageerror', (e) => problems.push(`${where}: ${e.message}`));
      // bar ids go into a booking bar slot, from-price ids are added to the room cards and aside, the rest replaces main
      await page.goto(BASE + path);
      await page.evaluate(([html, tid, host, photo, insert]) => {
        const t = new DOMParser().parseFromString(html, 'text/html').getElementById(tid);
        const out = t.innerHTML.replaceAll('/media/photo.jpg', photo);
        if (insert) document.querySelectorAll(host).forEach((el) => el.insertAdjacentHTML(insert === 'append' ? 'beforeend' : 'afterbegin', out));
        else document.querySelector(host).innerHTML = out;
      }, [fixture, tid || id, sel, photo, insert]);
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      if (w === 390 && sel === 'main') {
        const edges = await page.evaluate(() => {
          const sb = document.querySelector('main .sb');
          const hd = document.querySelector('.yg-header__inner');
          return sb && hd ? [Math.round(sb.getBoundingClientRect().left), Math.round(hd.getBoundingClientRect().left)] : null;
        });
        if (edges && edges[0] !== edges[1]) problems.push(`${where}: side padding ${edges[0]}px, header ${edges[1]}px`);
      }
      if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) problems.push(`${where}: horizontal overflow`);
      await page.screenshot({ path: `${OUT}/stay-${id}-${mode}-${w}.png`, fullPage: id !== 'bar' && id !== 'bar-block' });
      console.log('ok  ', where);
      await ctx.close();
    }
  }
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
