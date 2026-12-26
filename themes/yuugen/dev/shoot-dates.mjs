// Dev only. Shoots the dates fixture (dev/dates-fixture.html) inside the venue site and the venue pages.
// Usage: node themes/yuugen/dev/shoot-dates.mjs <base> <outdir>
// Run the venue site first: scripts/dev-site.sh venue themes/yuugen --serve
// The fixture is injected into the served HTML (a routed response), so it also works with JavaScript off.
// Modes: light, dark (JS on), nojs (light), forced (forced colors). Widths 1440 and 390.
// Fails on console errors, horizontal overflow at 390, a missing focus cue, calendar states
// that rely on colour alone, and a hero date bar that is not a plain GET form.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = process.argv[3] || 'build/shots/yuugen-dates';
mkdirSync(OUT, { recursive: true });
const fixture = readFileSync(new URL('./dates-fixture.html', import.meta.url), 'utf8');
const fixtureIds = ['datecheck', 'datecheck-results', 'calendar', 'pricegrid', 'pricegrid-wide', 'quote-held', 'quote-secured'];
const pages = { home: '/', spaces: '/spaces', barn: '/spaces/threshing-barn', orchard: '/spaces/the-orchard', package: '/packages/summer-feast', story: '/stories/ellie-and-sam', suppliers: '/suppliers' };
const ids = [...fixtureIds, ...Object.keys(pages)];
const modes = ['light', 'dark', 'nojs', 'forced'];

const shell = await (await fetch(BASE + '/privacy')).text();
const room = await (await fetch(BASE + '/spaces/threshing-barn')).text();
const photo = (room.match(/src="(\/media\/[^"]+)"/) || [])[1] || '';
const template = (id) => {
  const m = fixture.match(new RegExp(`<template id="${id}">([\\s\\S]*?)</template>`));
  if (!m) throw new Error('no template ' + id);
  return m[1].replaceAll('/media/photo.jpg', photo);
};
const withFixture = (id) => shell.replace(/(<main\b[^>]*>)[\s\S]*?(<\/main>)/, (_, a, b) => a + template(id) + b);

const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const problems = [];

for (const mode of modes) {
  for (const w of [1440, 390]) {
    for (const id of ids) {
      const where = `${id} ${mode} ${w}`;
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: mode === 'dark' ? 'dark' : 'light', javaScriptEnabled: mode !== 'nojs' });
      if (mode === 'dark') await ctx.addInitScript(() => localStorage.setItem('hm-theme', 'dark'));
      const page = await ctx.newPage();
      page.on('console', (m) => { if (m.type() === 'error') problems.push(`${where}: console: ${m.text()}`); });
      page.on('pageerror', (e) => problems.push(`${where}: ${e.message}`));
      if (mode === 'forced') await page.emulateMedia({ forcedColors: 'active' });
      if (fixtureIds.includes(id)) {
        const body = withFixture(id);
        await page.route(BASE + '/__fixture', (r) => r.fulfill({ contentType: 'text/html', body }));
        await page.goto(BASE + '/__fixture');
      } else {
        await page.goto(BASE + pages[id]);
      }
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      const focus = await page.evaluate(() => {
        const s = getComputedStyle(document.activeElement);
        return { tag: document.activeElement.tagName, outline: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0, shadow: s.boxShadow !== 'none' };
      });
      if (focus.tag !== 'BODY' && !focus.outline && !focus.shadow) problems.push(`${where}: focused ${focus.tag} has no outline or box-shadow`);
      if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) problems.push(`${where}: horizontal overflow`);
      if (id === 'calendar') {
        const cells = await page.evaluate(() => {
          const st = (td) => { const s = getComputedStyle(td); const d = td.querySelector('a') || td; return { bg: s.backgroundColor, img: s.backgroundImage, border: s.borderTopStyle + ' ' + s.borderTopWidth, label: (td.querySelector('small')?.textContent || '').trim(), line: getComputedStyle(d).textDecorationLine }; };
          const out = {};
          for (const k of ['free', 'held', 'booked', 'closed', 'covered']) { const td = document.querySelector('td.hm-quotes-cal-' + k); if (td) out[k] = st(td); }
          return out;
        });
        for (const k of ['held', 'booked', 'closed']) {
          const c = cells[k];
          if (!c) { problems.push(`${where}: no ${k} cell`); continue; }
          if (!c.label) problems.push(`${where}: ${k} cell has no text label`);
          if (mode === 'forced') { if (c.img === 'none' && /^none/.test(c.border) && k !== 'closed') problems.push(`${where}: ${k} has no visible cue in forced colors`); continue; }
          if (k === 'held' && c.img === 'none') problems.push(`${where}: held cell has no pattern`);
          if (k === 'booked' && c.bg === cells.free.bg) problems.push(`${where}: booked background equals free`);
          if (k === 'closed' && !c.line.includes('line-through')) problems.push(`${where}: closed day is not struck through`);
        }
      }
      if (id.startsWith('pricegrid') && w === 390) {
        const r = await page.evaluate(() => {
          const box = document.querySelector('.hm-quotes-pricegrid');
          const over = box.scrollWidth > box.clientWidth + 1;
          const split = [...box.querySelectorAll('tbody th small')].some((s) => {
            const t = s.firstChild; if (!t) return false;
            return [...t.textContent.matchAll(/\d{4}-\d{2}-\d{2}/g)].some((m) => { const rg = document.createRange(); rg.setStart(t, m.index); rg.setEnd(t, m.index + 10); return rg.getClientRects().length > 1; });
          });
          const sat = [...box.querySelectorAll('thead th')].find((th) => /^sat/i.test(th.textContent.trim()));
          const satIn = sat && sat.getBoundingClientRect().right <= box.getBoundingClientRect().right + 1;
          const hint = box.previousElementSibling;
          return { over, split, satIn, tab: box.getAttribute('tabindex'), role: box.getAttribute('role'), label: box.getAttribute('aria-label') || '', hint: !!(hint && hint.classList.contains('yg-scroll-hint') && !hint.hidden), bg: getComputedStyle(box).backgroundImage };
        });
        if (r.split) problems.push(`${where}: a season date is split across lines`);
        if (!r.over && !r.satIn) problems.push(`${where}: Saturday column clipped without scrolling`);
        if (r.over && mode !== 'nojs' && (r.tab !== '0' || r.role !== 'region' || !r.label)) problems.push(`${where}: overflowing price box not focusable/labelled`);
        if (r.over && mode !== 'nojs' && !r.hint) problems.push(`${where}: no scroll hint`);
        if (r.over && mode !== 'forced' && !/gradient/.test(r.bg)) problems.push(`${where}: no scroll cue`);
      }
      if (id === 'home' && mode === 'nojs') {
        for (const sel of ['input[name=date]', 'input[name=units]']) {
          const ok = await page.evaluate((s) => { const el = document.querySelector('.yg-hero__bar form[action$="/dates"][method="get"] ' + s); return !!el && el.getBoundingClientRect().width > 0; }, sel);
          if (!ok) problems.push(`${where}: hero date bar lacks a visible ${sel}`);
        }
      }
      await page.screenshot({ path: `${OUT}/dates-${id}-${mode}-${w}.png`, fullPage: true });
      console.log('ok  ', where);
      await ctx.close();
    }
  }
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
