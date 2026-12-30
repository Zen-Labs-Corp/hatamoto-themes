// Dev only (never packaged). Verification of the theme beyond scripts/check.sh:
// no-JS pricing period switch, compare table semantics, JSON-LD, logo wall,
// header tab order, one h1 per page and dark-mode shots of every seed page.
// Usage: node themes/kyouka-suigetsu/dev/check-saas.mjs <base> <outdir> [--no-currency]
// Run the site first: scripts/dev-site.sh saas themes/kyouka-suigetsu --serve
// --no-currency: the site was seeded without offer_currency, so no page may
// carry an Offer or a SoftwareApplication. EXPECT_OFFERS overrides the Offer
// count computed from the pricing page. CHROME overrides the browser path.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const NO_CUR = process.argv.includes('--no-currency');
const BASE = (args[0] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = args[1] || 'build/shots/kyouka-suigetsu-dark';
mkdirSync(OUT, { recursive: true });
const shots = JSON.parse(readFileSync(new URL('./seed.json', import.meta.url), 'utf8')).shots;
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const problems = [];
const bad = (where, msg) => problems.push(`${where}: ${msg}`);

// JSON-LD @type counts of a page, nested nodes and @graph included.
async function ldTypes(page) {
  return page.evaluate(() => {
    const types = [];
    const walk = (n) => {
      if (Array.isArray(n)) return n.forEach(walk);
      if (n && typeof n === 'object') {
        [].concat(n['@type'] || []).forEach((t) => types.push(t));
        Object.values(n).forEach(walk);
      }
    };
    for (const s of document.querySelectorAll('script[type="application/ld+json"]')) {
      try { walk(JSON.parse(s.textContent)); } catch { types.push('INVALID'); }
    }
    return types;
  });
}
const count = (types, t) => types.filter((x) => x === t).length;

// ---- A3: pricing period switch without JavaScript ----
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(BASE + '/pricing', { waitUntil: 'networkidle' });
  const where = 'A3 /pricing no-JS';
  const shown = (sel) => page.$$eval(sel, (els) => els.map((e) => getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden'));
  if ((await shown('.hm-pricing__price--p2')).some(Boolean)) bad(where, 'yearly price visible at load');
  if (!(await shown('.hm-pricing__price--p1')).every(Boolean)) bad(where, 'monthly price hidden at load');
  await page.locator('label.hm-pricing__period-label').nth(1).click();
  if (!(await shown('.hm-pricing__price--p2')).every(Boolean)) bad(where, 'yearly price hidden after the switch');
  if ((await shown('.hm-pricing__price--p1')).some(Boolean)) bad(where, 'monthly price still visible after the switch');
  const notes = await page.$$eval('.hm-pricing__price--p2', (els) => els.filter((e) => e.querySelector('.hm-pricing__note')).map((e) => getComputedStyle(e.querySelector('.hm-pricing__note')).display !== 'none'));
  if (!notes.length || !notes.every(Boolean)) bad(where, 'a yearly price note is hidden');
  const checked = () => page.$$eval('.hm-pricing__period-input', (els) => els.findIndex((e) => e.checked));
  await page.focus('.hm-pricing__period-input--1');
  await page.keyboard.press('ArrowRight');
  if ((await checked()) !== 1) bad(where, 'ArrowRight did not select the next period');
  await page.keyboard.press('ArrowLeft');
  if ((await checked()) !== 0) bad(where, 'ArrowLeft did not select the previous period');
  if (await page.isVisible('.ks-mode')) bad(where, 'the dark toggle shows without JavaScript');
  console.log('done A3');
  await ctx.close();
}

// ---- pages with a normal context: A4, A5, A7, header ----
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  await page.goto(BASE + '/pricing', { waitUntil: 'networkidle' });
  let where = 'A4 /pricing table';
  const tiers = await page.locator('.hm-pricing__tier').count();
  const table = await page.evaluate(() => {
    const t = document.querySelector('table');
    if (!t) return null;
    const bodyRows = [...t.querySelectorAll('tbody tr')];
    return {
      cols: t.querySelectorAll('th[scope=col]').length,
      noRowHead: bodyRows.filter((r) => !r.querySelector('th[scope=row], th[scope=rowgroup]')).length,
      badGroup: bodyRows.filter((r) => r.querySelector('th[colspan]') && !r.querySelector('th[scope=rowgroup]')).length,
      groups: t.querySelectorAll('th[scope=rowgroup]').length,
    };
  });
  if (!table) bad(where, 'no compare table');
  else {
    if (table.cols !== tiers + 1) bad(where, `th[scope=col] ${table.cols}, want ${tiers + 1}`);
    if (table.noRowHead) bad(where, `${table.noRowHead} body rows without a row header`);
    if (table.badGroup) bad(where, `${table.badGroup} group rows without scope=rowgroup`);
    if (!table.groups) bad(where, 'no th[scope=rowgroup] group row');
  }
  await page.setViewportSize({ width: 390, height: 900 });
  const hint = await page.evaluate(() => {
    const m = document.querySelector('.hm-pricing__matrix');
    return { scrolls: m.scrollWidth > m.clientWidth, cue: getComputedStyle(m.querySelector('.hm-pricing__matrix-heading'), '::after').content };
  });
  if (hint.scrolls && !/swipe/i.test(hint.cue)) bad(where, 'the compare table scrolls at 390px with no visible hint');
  if (hint.scrolls) {
    const sc = await page.evaluate(() => {
      const m = document.querySelector('.hm-pricing__matrix');
      const h = document.getElementById(m.getAttribute('aria-labelledby') || '');
      return { tab: m.tabIndex, role: m.getAttribute('role'), name: h ? h.textContent.trim() : '' };
    });
    if (sc.tab !== 0 || sc.role !== 'region' || !sc.name) bad(where, `the scrolling compare table is not a named, focusable region at 390px (${JSON.stringify(sc)})`);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  console.log('done A4');

  where = 'A5 JSON-LD';
  const priced = await page.$$eval('.hm-pricing__tier', (ts) => ts.filter((t) => t.querySelector('.hm-pricing__price--p1 .hm-pricing__currency, .hm-pricing__price .hm-pricing__currency')).length);
  const expect = Number(process.env.EXPECT_OFFERS || priced || 3);
  const pt = await ldTypes(page);
  if (pt.includes('INVALID')) bad(where, '/pricing has invalid JSON-LD');
  if (NO_CUR) {
    if (count(pt, 'SoftwareApplication')) bad(where, '/pricing has SoftwareApplication without offer_currency');
    if (count(pt, 'Offer')) bad(where, `/pricing has ${count(pt, 'Offer')} Offer(s) without offer_currency`);
  } else {
    if (count(pt, 'SoftwareApplication') !== 1) bad(where, `/pricing SoftwareApplication ${count(pt, 'SoftwareApplication')}, want 1`);
    if (count(pt, 'Offer') !== expect) bad(where, `/pricing Offer ${count(pt, 'Offer')}, want ${expect}`);
  }
  for (const p of ['/about', '/features', '/changelog']) {
    await page.goto(BASE + p, { waitUntil: 'networkidle' });
    const t = await ldTypes(page);
    if (t.includes('INVALID')) bad(where, `${p} has invalid JSON-LD`);
    if (count(t, 'SoftwareApplication')) bad(where, `${p} has SoftwareApplication`);
  }
  console.log('done A5');

  where = 'A7';
  await page.goto(BASE + '/logo-wall', { waitUntil: 'networkidle' });
  const groups = await page.locator('.ks-logo-wall__group-title').count();
  if (groups < 2) bad(where, `/logo-wall has ${groups} group titles, want >= 2`);
  await page.goto(BASE + '/pricing-single', { waitUntil: 'networkidle' });
  const sizes = await page.$$eval('.hm-pricing__tier', (ts) => ts.map((t) => ({
    amount: (t.querySelector('.hm-pricing__amount') || {}).textContent || '',
    h: t.getBoundingClientRect().height,
  })));
  const text = sizes.filter((s) => !/^\s*[\d.,]+\s*$/.test(s.amount));
  if (!text.length) bad(where, '/pricing-single has no tier with a non-numeric amount');
  for (const s of text) {
    for (const o of sizes) if (Math.abs(o.h - s.h) > 2) bad(where, `tier "${s.amount.trim()}" is ${s.h}px high, sibling ${o.h}px`);
  }
  console.log('done A7');

  where = 'header /';
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.focus('.ks-header a');
  let reached = false;
  for (let i = 0; i < 20 && !reached; i++) {
    await page.keyboard.press('Tab');
    reached = await page.evaluate(() => document.activeElement.classList.contains('ks-signin'));
  }
  if (!reached) bad(where, 'Tab never reaches .ks-signin');
  else {
    await page.keyboard.press('Tab');
    if (!(await page.evaluate(() => document.activeElement.classList.contains('ks-signup')))) bad(where, '.ks-signup does not follow .ks-signin');
  }
  const subs = await page.$$eval('.ks-nav__sub a', (as) => as.map((a) => a.getAttribute('href')));
  const flat = await page.$$eval('.ks-menu__panel nav a', (as) => as.map((a) => a.getAttribute('href')));
  if (!subs.includes('/features/client-portal')) bad(where, 'desktop nav has no submenu link');
  if (!flat.includes('/features/client-portal')) bad(where, 'mobile menu has no submenu link');
  if (subs.length) await page.hover('.ks-nav__item:first-child > a');
  if (!(await page.isVisible('.ks-nav__sub a'))) bad(where, 'submenu not shown on hover');
  console.log('done header');

  // A large uploaded logo (the seed has no site logo) must stay header sized.
  where = 'header logo';
  for (const w of [1440, 390]) {
    await page.setViewportSize({ width: w, height: 900 });
    const box = await page.evaluate(() => {
      const c = document.createElement('canvas');
      c.width = 1200; c.height = 300;
      const brand = document.querySelector('.ks-brand');
      brand.innerHTML = `<img src="${c.toDataURL()}" alt="Logo" height="28">`;
      const r = brand.querySelector('img').getBoundingClientRect();
      return { w: r.width, h: r.height, scroll: document.documentElement.scrollWidth };
    });
    if (box.h > 40 || box.w > 200) bad(where, `1200x300 logo renders ${box.w}x${box.h} at ${w}px`);
    if (w === 390 && box.scroll > 391) bad(where, 'wide logo overflows horizontally at 390');
  }
  await page.setViewportSize({ width: 1440, height: 900 });

  // Button ink follows the fill: a light owner primary gets dark text.
  where = 'button ink';
  const ink = await page.evaluate(() => {
    document.documentElement.style.setProperty('--hm-primary', '#f59e0b');
    const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    c.fillStyle = getComputedStyle(document.querySelector('.ks-signup')).color;
    c.fillRect(0, 0, 1, 1);
    return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3);
  });
  if (Math.max(...ink) > 60) bad(where, `text on an amber primary is rgb(${ink}), want dark`);
  await ctx.close();
}

// ---- every seed page: theme active, one h1, dark shots, no overflow ----
for (const shot of shots) {
  for (const w of [1440, 390]) {
    const where = `${shot.name} dark ${w}`;
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: 'dark' });
    await ctx.addInitScript(() => localStorage.setItem('hm-theme', 'dark'));
    const page = await ctx.newPage();
    page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) bad(where, `console: ${m.text()}`); });
    page.on('pageerror', (e) => bad(where, e.message));
    const resp = await page.goto(BASE + shot.path, { waitUntil: 'networkidle' });
    const want = shot.status || 200;
    if (!resp || resp.status() !== want) bad(where, `status ${resp && resp.status()}, want ${want}`);
    if (!(await page.evaluate(() => document.body.classList.contains('ks-body')))) bad(where, 'body has no ks-body (theme not active)');
    const noSrc = await page.$$eval('img', (els) => els.map((e) => e.getAttribute('src')).filter((v) => !v || /nil/i.test(v)));
    if (noSrc.length) bad(where, `img with an empty or <nil> src: ${JSON.stringify(noSrc)}`);
    const owner = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--ks-owner-primary').trim());
    const fill = await page.evaluate(() => { const b = document.querySelector('.ks-signup'); return b && getComputedStyle(b).backgroundColor; });
    const m = /^#([0-9a-f]{6})$/i.exec(owner);
    const got = fill && fill.match(/[\d.]+/g).map((v) => (fill.startsWith('color(') ? v * 255 : Number(v)));
    if (!m || !got) bad(where, `dark primary not checked (owner ${owner}, fill ${fill})`);
    else {
      const want = [0, 2, 4].map((i) => Math.round(0.55 * parseInt(m[1].slice(i, i + 2), 16) + 0.45 * 255));
      if (want.some((v, i) => Math.abs(v - Number(got[i])) > 2)) bad(where, `dark primary button ${fill}, want the owner's ${owner} lightened (${want})`);
    }
    const h1 = await page.locator('h1').count();
    if (h1 !== 1) bad(where, `${h1} h1, want 1`);
    if ((await page.evaluate(() => document.documentElement.dataset.theme)) !== 'dark') bad(where, 'not dark');
    if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) bad(where, 'horizontal overflow');
    await page.screenshot({ path: `${OUT}/${shot.name}-dark-${w}.png`, fullPage: true });
    console.log('ok  ', where);
    await ctx.close();
  }
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('check-saas: OK');
