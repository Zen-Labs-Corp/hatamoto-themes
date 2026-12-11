// Dev only. Shoots the publisher fixture (dev/publisher-fixture.html) inside a
// seed page, and every seed page in dark, then probes focus and contrast.
// Usage: node themes/kazahana/dev/shoot-publisher.mjs <base> <outdir>
// Run the site first: scripts/dev-site.sh publisher themes/kazahana --serve
// Light and dark, 1440 and 390 wide. Fails on console errors, horizontal
// overflow at 390, a focus outline under 2px, and text under AA contrast.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = process.argv[3] || 'build/shots/kazahana-pub';
mkdirSync(OUT, { recursive: true });
const fixture = readFileSync(new URL('./publisher-fixture.html', import.meta.url), 'utf8');
const seed = JSON.parse(readFileSync(new URL('./seed.json', import.meta.url), 'utf8'));

// Gate scenes are rendered by dev/gate-render (needs Go; AXE_JS=<axe.min.js> adds an axe run on .kz-gate).
const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const gateOut = mkdtempSync(`${tmpdir()}/kzg-`);
execFileSync('go', ['run', here('gate-render/main.go'), here('..'), here('gate-cases.json'), gateOut], { stdio: 'ignore' });
const GATE_PATH = '/blog/what-a-15-kg-roaster-really-costs-to-run';
const gateScenes = { 'gate-picker': 'picker-anon', 'gate-upgrade': 'picker-upgrade', 'gate-fallback': 'fallback-paid' };
const teaser = [...fixture.matchAll(/<template id="gate-paid">\s*((?:<p>[^\n]*<\/p>\s*){2})/g)][0][1];

// id -> [path, host selector, mode (replace | append | prepend), template id]
const fixtures = {
  blocks: ['/blog/why-green-coffee-prices-moved-again', '.kz-prose', 'replace'],
  'gate-paid': ['/blog/what-a-15-kg-roaster-really-costs-to-run', '.kz-prose', 'replace'],
  'gate-members': ['/blog/what-a-15-kg-roaster-really-costs-to-run', '.kz-prose', 'replace'],
  gated: ['/blog/what-a-15-kg-roaster-really-costs-to-run', '.kz-prose', 'replace'],
  'signin-form': ['/about', 'main', 'replace'],
  'signin-sent': ['/about', 'main', 'replace'],
  'welcome-member': ['/about', 'main', 'replace'],
  'account-member': ['/about', 'main', 'replace'],
  'signup': ['/about', 'main', 'replace'],
  'pricing': ['/about', 'main', 'replace'],
  ...Object.fromEntries(Object.keys(gateScenes).map((id) => [id, [GATE_PATH, '.kz-prose', 'replace']])),
  player: ['/podcast/the-price-of-a-pound', '.kz-post-hd', 'append'],
};

const photoPage = await (await fetch(BASE + '/blog/why-green-coffee-prices-moved-again')).text();
const photo = (photoPage.match(/src="(\/media\/[^"]+)"/) || [])[1] || '';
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
  const sel = 'p, li, a, h1, h2, h3, small, span.kz-tag, .kz-eyebrow, .kz-label, .kz-meta, .kz-dek, figcaption, summary, label, button';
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
    const need = px >= 24 || (px >= 18.66 && bold) ? 3 : 4.5;
    if (ratio < need) out.push(`${el.tagName.toLowerCase()}${el.className ? '.' + String(el.className).trim().split(/\s+/).join('.') : ''} "${el.textContent.trim().slice(0, 24)}" ${ratio.toFixed(2)}<${need}`);
  }
  return out;
};

async function visit(where, path, w, mode, { setup, file, fullPage = true, ignore404 = false, toggle = false }) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: mode, bypassCSP: !!process.env.AXE_JS }); // axe is injected as a script, which the page CSP blocks
  if (toggle) await ctx.addInitScript(() => localStorage.setItem('hm-theme', 'dark'));
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error' && !(ignore404 && /Failed to load resource/.test(m.text()))) problems.push(`${where}: console: ${m.text()}`); });
  page.on('pageerror', (e) => problems.push(`${where}: ${e.message}`));
  await page.goto(BASE + path);
  if (setup) await setup(page);
  await page.keyboard.press('Tab');
  const outline = await page.evaluate(() => parseFloat(getComputedStyle(document.activeElement).outlineWidth) || 0);
  if (outline < 2) problems.push(`${where}: focus outline ${outline}px`);
  if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) problems.push(`${where}: horizontal overflow`);
  for (const f of await page.evaluate(probe)) problems.push(`${where}: contrast ${f}`);
  if (file) await page.screenshot({ path: `${OUT}/${file}.png`, fullPage });
  console.log('ok  ', where);
  await ctx.close();
}

// Picker probes: labels, legends, email autocomplete, the sticky action row and the hidden mobile bar at 390, optional axe.
async function gateChecks(page, id, w) {
  const bad = await page.evaluate(() => {
    const out = [];
    for (const i of document.querySelectorAll('.kz-gate input:not([type=hidden])')) if (!i.labels.length) out.push(`input ${i.name} has no label`);
    for (const f of document.querySelectorAll('.kz-gate fieldset')) if (!f.querySelector(':scope > legend')) out.push('fieldset without legend');
    for (const i of document.querySelectorAll('.kz-gate input[type=email]')) if (i.autocomplete !== 'email') out.push('email without autocomplete');
    return out;
  });
  for (const b of bad) problems.push(`${id} ${w}: ${b}`);
  if (id === 'gate-picker' && w === 390) {
    const r = await page.evaluate(() => {
      document.querySelector('.kz-gate').scrollIntoView({ block: 'start' });
      const act = document.querySelector('.kz-gate__act').getBoundingClientRect();
      const bar = document.querySelector('.kz-mbar');
      return { bottom: act.bottom, h: innerHeight, bar: bar ? getComputedStyle(bar).display : 'none' };
    });
    if (r.bottom > r.h + 1) problems.push(`${id} 390: action row bottom ${r.bottom} below the viewport ${r.h}`);
    if (r.bar !== 'none') problems.push(`${id} 390: .kz-mbar is ${r.bar} with the picker on the page`);
  }
  if (process.env.AXE_JS) {
    await page.addScriptTag({ path: process.env.AXE_JS });
    const v = await page.evaluate(async () => (await axe.run('.kz-gate')).violations.map((x) => `${x.id} (${x.nodes.length})`));
    for (const x of v) problems.push(`${id} ${w}: axe ${x}`);
  }
}

// no JS: the Monthly / Yearly choice works on CSS alone (the fragment is added to the served page by a route)
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
  const page = await ctx.newPage();
  const frag = readFileSync(`${gateOut}/picker-anon.html`, 'utf8');
  await page.route('**' + GATE_PATH, async (route) => {
    const res = await route.fetch();
    await route.fulfill({ response: res, body: (await res.text()).replace(/(<div class="kz-prose[^>]*>)/, `$1${frag}`) });
  });
  await page.goto(BASE + GATE_PATH);
  const vis = (sel) => page.locator(sel).first().isVisible();
  if (!(await vis('.kz-gate .kz-py')) || (await vis('.kz-gate .kz-pm'))) problems.push('no-js: yearly is not the starting view');
  await page.click('label[for=hm-kz-int-m]');
  if (!(await vis('.kz-gate .kz-pm')) || (await vis('.kz-gate .kz-py'))) problems.push('no-js: Monthly did not switch the prices');
  console.log('ok   no-js toggle');
  await ctx.close();
}

// every fixture, light and dark, both widths; dark at 390 once more through the toggle
const only = process.env.ONLY ? process.env.ONLY.split(',') : null; // ONLY=signup,pricing re-shoots those fixtures and skips the seed pages
for (const [id, [path, host, insert, tid]] of Object.entries(fixtures)) {
  if (only && !only.includes(id)) continue;
  for (const mode of ['light', 'dark']) {
    for (const w of [1440, 390]) {
      for (const toggle of mode === 'dark' && w === 390 ? [false, true] : [false]) {
        const setup = async (page) => { await page.evaluate(([html, tid, host, photo, insert, own]) => {
          const t = new DOMParser().parseFromString(html, 'text/html').getElementById(tid);
          const out = own || t.innerHTML.replaceAll('/media/photo.png', photo);
          const el = document.querySelector(host);
          if (insert === 'append') el.insertAdjacentHTML('beforeend', out);
          else if (insert === 'prepend') el.insertAdjacentHTML('afterbegin', out);
          else el.innerHTML = out;
        }, [fixture, tid || id, host, photo, insert, gateScenes[id] ? teaser + readFileSync(`${gateOut}/${gateScenes[id]}.html`, 'utf8') : '']);
          if (gateScenes[id]) await gateChecks(page, id, w); };
        await visit(`${id} ${mode} ${w}${toggle ? ' toggle' : ''}`, path, w, mode, { setup, file: toggle ? null : `${id}-${mode}-${w}`, toggle });
      }
    }
  }
}

// the home page rail (about card with the email field)
if (!only) for (const mode of ['light', 'dark']) for (const w of [1440, 390]) await visit(`home ${mode} ${w}`, '/', w, mode, { file: `home-${mode}-${w}` });

// every seed page in dark
for (const s of only ? [] : seed.shots || []) {
  for (const w of [1440, 390]) {
    await visit(`${s.name} dark ${w}`, s.path, w, 'dark', { file: `seed-${s.name}-dark-${w}`, ignore404: (s.status || 200) === 404 });
  }
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
