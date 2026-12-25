// Dev only. Shoots the association fixture (dev/association-fixture.html: the members plugin's directory, profile, dues
// and account markup and the event widgets) inside seed pages, and every seed page plain, then probes focus, contrast,
// overflow at 390 and the directory without JavaScript.
// Usage: node themes/kazahana/dev/shoot-association.mjs <base> <outdir>
// Run the site first: themes/kazahana/dev/association-site.sh [--institutional] --serve
// Light and dark (the header toggle for dark), 1440 and 390 wide. Fails on console errors, horizontal overflow at 390,
// a focus outline under 2px, text under AA contrast (body text under 7:1 when the page is in the institutional colour
// mode), and a directory that needs JavaScript. ONLY=directory,dues re-shoots those fixtures and skips the other checks.
// AXE_JS=<axe.min.js> adds an axe run on the fixture (serious and critical only); without it, run axe manually.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = process.argv[3] || 'build/shots/kazahana-association-fx';
mkdirSync(OUT, { recursive: true });
const fixture = readFileSync(new URL('./association-fixture.html', import.meta.url), 'utf8');
const seed = JSON.parse(readFileSync(new URL('../../../site-types/association/seed.json', import.meta.url), 'utf8'));
const tpl = (id) => { const m = fixture.match(new RegExp(`<template id="${id}">\\n([\\s\\S]*?)\\n</template>`)); if (!m) throw new Error('no template ' + id); return m[1]; };

// id -> [path, host selector, mode, template id]. The plugins are not installed on the dev site, so their sections
// render nothing and the fixture is appended inside <main>.
const D = '/directory', P = '/directory/harrow-pike-timber';
const fixtures = {
  directory: [D, 'main', 'append', 'r-directory'], 'directory-empty': [D, 'main', 'append', 'r-directory-empty'], 'directory-locked': [D, 'main', 'append', 'r-directory-locked'],
  profile: [P, 'main', 'append', 'r-profile'], 'profile-hidden': [P, 'main', 'append', 'r-profile-hidden'], 'profile-not-listed': ['/directory/pennine-stave-works', 'main', 'append', 'r-profile-not-listed'],
  dues: ['/subscribe', 'main', 'append', 'r-dues'], 'dues-error': ['/subscribe', 'main', 'append', 'r-dues-error'],
  account: ['/account', 'main', 'append', 'r-account'], 'account-lapsed': ['/account', 'main', 'append', 'r-account-lapsed'],
  'event-card': ['/events', 'main', 'append', 'r-event-card'], 'event-details': ['/events', 'main', 'append', 'r-event-details'], tickets: ['/events', 'main', 'append', 'r-tickets'],
};

const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const problems = [];

// Contrast and focus probes run in the page.
const probe = () => {
  const lum = (c) => { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const parse = (s) => {
    const c = s.match(/color\(srgb ([^)]+)\)/);
    if (c) { const p = c[1].split(/[ /]+/).filter(Boolean).map(Number); return [p[0] * 255, p[1] * 255, p[2] * 255, p.length > 3 ? p[3] : 1]; }
    const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
  const over = (f, b) => [0, 1, 2].map((i) => f[i] * f[3] + b[i] * (1 - f[3]));
  const bgOf = (el) => {
    for (let n = el; n; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.backgroundImage !== 'none' || cs.maskImage !== 'none' || cs.webkitMaskImage !== 'none') return null;
      const c = parse(cs.backgroundColor);
      if (c && c[3] > 0) return c[3] === 1 ? c : over(c, bgOf(n.parentElement) || [255, 255, 255]);
    }
    return [255, 255, 255];
  };
  const out = [];
  const sel = 'p, li, a, h1, h2, h3, small, dt, dd, legend, span.kz-tag, .kz-eyebrow, .kz-label, .kz-meta, .kz-dek, figcaption, summary, label, button';
  const inst = document.documentElement.dataset.kzMode === 'institutional';
  for (const el of document.querySelectorAll(sel)) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    if (!Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.opacity === '0') continue;
    const bg = bgOf(el);
    if (!bg) continue;
    let op = 1; for (let n = el; n; n = n.parentElement) op *= Number(getComputedStyle(n).opacity);
    const fg = parse(cs.color); if (!fg) continue;
    const f = over([fg[0], fg[1], fg[2], fg[3] * op], bg);
    const [a, b] = [lum(f), lum(bg)];
    const ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    const px = parseFloat(cs.fontSize), bold = Number(cs.fontWeight) >= 700;
    const body = inst && ['P', 'LI', 'DD'].includes(el.tagName) && !el.closest('small, .kz-eyebrow, .kz-meta, .hm-dir-initials');
    const need = body ? 7 : px >= 24 || (px >= 18.66 && bold) ? 3 : 4.5;
    if (ratio < need) out.push(`${el.tagName.toLowerCase()}${el.className ? '.' + String(el.className).trim().split(/\s+/).join('.') : ''} "${el.textContent.trim().slice(0, 24)}" ${ratio.toFixed(2)}<${need}`);
  }
  return out;
};


// Puts the fixture into the page. A page whose seed block cannot reach the plugin does not link the sheet, so it is added.
async function place(page, id) {
  const [, host, insert, tid] = fixtures[id];
  await page.evaluate(async ([host, insert, html]) => {
    if (!document.querySelector('link[href*="association.css"]')) {
      const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/theme/assets/association.css';
      await new Promise((res) => { l.onload = l.onerror = res; document.head.append(l); });
    }
    const el = document.querySelector(host);
    if (insert === 'append') el.insertAdjacentHTML('beforeend', html); else el.innerHTML = html;
  }, [host, insert, tpl(tid)]);
}

async function visit(where, path, w, mode, { setup, file, ignore404 = false, toggle = false, fixture: fx = false }) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: mode, bypassCSP: !!process.env.AXE_JS });
  if (toggle) await ctx.addInitScript(() => localStorage.setItem('hm-theme', 'dark'));
  const page = await ctx.newPage();
  page.on('console', (m) => {
    if (m.type() === 'error' && !(ignore404 && /Failed to load resource/.test(m.text()))) problems.push(`${where}: console: ${m.text()}`); });
  page.on('pageerror', (e) => problems.push(`${where}: ${e.message}`));
  await page.goto(BASE + path);
  if (setup) await setup(page);
  await page.keyboard.press('Tab');
  const outline = await page.evaluate(() => parseFloat(getComputedStyle(document.activeElement).outlineWidth) || 0);
  if (outline < 2) problems.push(`${where}: focus outline ${outline}px`);
  if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) problems.push(`${where}: horizontal overflow`);
  for (const f of await page.evaluate(probe)) problems.push(`${where}: contrast ${f}`);
  if (fx) { // the controls of the fixture: every text, search, select and checkbox is a 44px target; focus shows
    const small = await page.evaluate(() => [...document.querySelectorAll('main :is(input[type=text],input[type=search],input[type=email],input[type=url],input[type=tel],select)')]
      .filter((e) => e.getBoundingClientRect().width && e.getBoundingClientRect().height < 43.5).map((e) => e.name || e.type));
    for (const n of small) problems.push(`${where}: control "${n}" is under 44px high`);
  }
  if (process.env.AXE_JS && fx) {
    await page.addScriptTag({ path: process.env.AXE_JS });
    const v = await page.evaluate(async () => (await axe.run('main')).violations.filter((x) => ['serious', 'critical'].includes(x.impact)).map((x) => `${x.id} (${x.nodes.length})`));
    for (const x of v) problems.push(`${where}: axe ${x}`);
  }
  if (file) await page.screenshot({ path: `${OUT}/${file}.png`, fullPage: true });
  console.log('ok  ', where);
  await ctx.close();
}

// every fixture, light and dark, both widths; dark through the header toggle (the saved choice the toggle writes)
const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
for (const [id, [path]] of Object.entries(fixtures)) {
  if (only && !only.includes(id)) continue;
  for (const mode of ['light', 'dark']) {
    for (const w of [1440, 390]) {
      await visit(`${id} ${mode} ${w}`, path, w, mode, { setup: (page) => place(page, id), toggle: mode === 'dark', file: `${id}-${mode}-${w}`, fixture: true });
    }
  }
}

// no JS: the search is a plain GET form, the letters and pages are links, the details open on their own
if (!only) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 900 }, javaScriptEnabled: false });
  const page = await ctx.newPage();
  const html = tpl('r-directory') + tpl('r-dues');
  await page.route('**' + D, async (route) => {
    const res = await route.fetch();
    await route.fulfill({ response: res, body: (await res.text()).replace('</main>', `${html}</main>`) });
  });
  await page.goto(BASE + D);
  const f = page.locator('main form[action="/directory"]').first();
  if ((await f.getAttribute('method')) !== 'get') problems.push('no-js: the directory form is not method=get');
  if (!(await page.locator('main .hm-dir-letters a[href]').count())) problems.push('no-js: the A to Z letters are not links');
  if (!(await page.locator('main .hm-dir-pages a[href]').count())) problems.push('no-js: the pager is not links');
  if (!(await page.locator('main .hm-dir-card').first().isVisible())) problems.push('no-js: the member cards are not visible');
  const sum = page.locator('main details.hm-inv > summary').first();
  await sum.focus(); await page.keyboard.press('Enter');
  if (!(await page.locator('main details.hm-inv input[name="company"]').isVisible())) problems.push('no-js: the invoice details do not open from the keyboard');
  console.log('ok   no-js directory and invoice details');
  await ctx.close();
}

// every seed page, plain: light and dark, both widths
for (const s of only ? [] : seed.shots || []) {
  for (const mode of ['light', 'dark']) {
    for (const w of [1440, 390]) {
      await visit(`${s.name} ${mode} ${w}`, s.path, w, mode, { file: `seed-${s.name}-${mode}-${w}`, toggle: mode === 'dark', ignore404: (s.status || 200) === 404 });
    }
  }
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
