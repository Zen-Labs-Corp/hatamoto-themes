// Dev only. Checks the event pages of the winery run (dev/winery-event.jq) and shoots the event
// page with the event-calendar and event-tickets widgets (dev/winery-fixture.html) placed where
// the event's blocks render.
// Usage: node themes/itadakimasu/dev/event-page.mjs <base> <outdir>
// Run the site first: scripts/dev-site.sh winery themes/itadakimasu --serve (with the seed of dev/check.sh)
// Fails on: a missing date, time, venue, status or ticket link, a second h1, an empty facts list,
// a console error, horizontal overflow at 390, a page that is not dark in dark mode, no focus ring.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = process.argv[3] || 'build/shots/itadakimasu-event';
mkdirSync(OUT, { recursive: true });
const fixture = readFileSync(new URL('./winery-fixture.html', import.meta.url), 'utf8');
const problems = [];
const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const long = (n) => new Date(Date.now() + n * 864e5).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).replace(/,/g, '');
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });

// 1 and 2: the two seeded events, read as text and structure
async function facts(path, fn) {
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const res = await page.goto(BASE + path, { waitUntil: 'networkidle' });
  const where = (what) => `${path}: ${what}`;
  if (!res || res.status() !== 200) { problems.push(where(`status ${res && res.status()}`)); return; }
  const d = await page.evaluate(() => {
    const main = document.querySelector('main');
    const t = (sel) => [...main.querySelectorAll(sel)].map((e) => e.textContent.replace(/\s+/g, ' ').trim());
    return {
      h1: t('h1'), when: t('.ita-event__when'), iso: [...main.querySelectorAll('.ita-event__when time')].map((e) => e.getAttribute('datetime')),
      where: t('.ita-event__where'), status: t('.ita-event__status'), facts: t('.ita-event__facts dd'),
      emptyFacts: [...main.querySelectorAll('dl')].filter((e) => !e.children.length).length,
      tickets: [...main.querySelectorAll('a')].filter((a) => a.textContent.includes('Get tickets')).map((a) => a.getAttribute('href')),
    };
  });
  fn(d, (ok, what) => { if (!ok) problems.push(where(what)); });
  if (!problems.some((p) => p.startsWith(path + ':'))) console.log('ok  ', path);
}

await facts('/harvest-supper', (d, check) => {
  check(d.h1.length === 1 && d.h1[0] === 'Harvest supper', `expected one h1 "Harvest supper", got ${JSON.stringify(d.h1)}`);
  check(d.iso.length === 1 && d.iso[0] === `${day(9)}T18:30`, `time datetime ${JSON.stringify(d.iso)}, want ${day(9)}T18:30`);
  check(d.when.join().includes('18:30 to 22:30'), `date line without "18:30 to 22:30": ${d.when}`);
  check(d.where.join() === 'The Barn, Mossfield Estate, Wealdbridge', `venue line: ${d.where}`);
  check(d.facts.includes('£65') && d.facts.includes('Few left'), `facts: ${d.facts}`);
  check(d.status.length === 0, `unexpected status ${d.status}`);
  check(d.tickets.length === 0, 'Get tickets without a ticket_url');
  check(d.emptyFacts === 0, 'empty <dl>');
});
await facts('/cider-pressing', (d, check) => {
  check(d.h1.length === 1, `expected one h1, got ${d.h1.length}`);
  check(d.when.join().includes('all day'), `date line without "all day": ${d.when}`);
  check(d.status.join() === `Rescheduled from ${long(16)}`, `status: ${d.status}, want "Rescheduled from ${long(16)}"`);
  check(d.when.join() === `${long(23)}, all day`, `all-day date line: ${d.when}, want "${long(23)}, all day"`);
  check(d.tickets.join() === '/events', `Get tickets link: ${d.tickets}`);
  check(d.facts.includes('Free'), `facts: ${d.facts}`);
  check(d.where.length === 0, `venue line without a venue: ${d.where}`);
  check(d.emptyFacts === 0, 'empty <dl>');
});

// venue as a reference to a Venue entry (no typed venue fields), and an all-day event over three days
await facts('/blending-evening', (d, check) => {
  check(d.where.join() === 'The Cellar Door, 1 Press Lane, Wealdbridge', `venue line from the venue entry: ${d.where}`);
});
await facts('/harvest-weekend', (d, check) => {
  check(d.iso.join() === day(30), `all-day datetime ${JSON.stringify(d.iso)}, want ${day(30)}`);
  check(d.when.join() === `${long(30)} to ${long(32)}`, `all-day date line "${d.when}", want "${long(30)} to ${long(32)}"`);
  check(!d.when.join().includes('all day') || d.when.join().includes(' to '), `multi-day event shows one day: ${d.when}`);
});

// 3: the plugin widgets where the event's blocks render
for (const mode of ['light', 'dark']) {
  for (const w of [1440, 390]) {
    for (const id of ['event-card', 'tickets']) {
      const where = `${id} ${mode} ${w}`;
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: mode });
      if (mode === 'dark') await ctx.addInitScript(() => localStorage.setItem('hm-theme', 'dark'));
      const page = await ctx.newPage();
      page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) problems.push(`${where}: console: ${m.text()}`); });
      page.on('pageerror', (e) => problems.push(`${where}: ${e.message}`));
      await page.goto(BASE + '/harvest-supper', { waitUntil: 'networkidle' });
      await page.evaluate(([html, id]) => {
        const t = new DOMParser().parseFromString(html, 'text/html').getElementById(id);
        let slot = document.querySelector('.ita-event__body');
        if (!slot) {
          slot = document.createElement('div');
          slot.className = 'ita-event__body';
          document.querySelector('.ita-entry__top').after(slot);
        }
        slot.innerHTML = t.innerHTML;
      }, [fixture, id]);
      await page.waitForLoadState('networkidle');
      if (mode === 'dark' && (await page.evaluate(() => document.documentElement.dataset.theme)) !== 'dark') problems.push(`${where}: not dark`);
      const box = await page.locator('.ita-event__when').boundingBox();
      const slot = await page.locator('.ita-event__body').boundingBox();
      if (!box || !slot || box.y >= slot.y) problems.push(`${where}: date line is not above the widget`);
      let ring = null;
      for (let i = 0; i < 40 && ring === null; i++) {
        await page.keyboard.press('Tab');
        ring = await page.evaluate(() => {
          const a = document.activeElement;
          if (!a || !a.closest('main')) return null;
          const s = getComputedStyle(a);
          return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0;
        });
      }
      if (ring !== true) problems.push(`${where}: no visible focus outline in main`);
      if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) problems.push(`${where}: horizontal overflow`);
      await page.screenshot({ path: `${OUT}/${id}-${mode}-${w}.png`, fullPage: true });
      console.log('ok  ', where);
      await ctx.close();
    }
  }
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
