// Dev only. Shoots the publisher fixture (dev/publisher-fixture.html) inside a
// seed page, and every seed page in dark, then probes focus and contrast.
// Usage: node themes/kazahana/dev/shoot-publisher.mjs <base> <outdir>
// Run the site first: scripts/dev-site.sh publisher themes/kazahana --serve
// Light and dark, 1440 and 390 wide. Fails on console errors, horizontal
// overflow at 390, a focus outline under 2px, and text under AA contrast.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = process.argv[3] || 'build/shots/kazahana-pub';
mkdirSync(OUT, { recursive: true });
const fixture = readFileSync(new URL('./publisher-fixture.html', import.meta.url), 'utf8');
const seed = JSON.parse(readFileSync(new URL('./seed.json', import.meta.url), 'utf8'));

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
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: mode });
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

// every fixture, light and dark, both widths; dark at 390 once more through the toggle
const only = process.env.ONLY ? process.env.ONLY.split(',') : null; // ONLY=signup,pricing re-shoots those fixtures and skips the seed pages
for (const [id, [path, host, insert, tid]] of Object.entries(fixtures)) {
  if (only && !only.includes(id)) continue;
  for (const mode of ['light', 'dark']) {
    for (const w of [1440, 390]) {
      for (const toggle of mode === 'dark' && w === 390 ? [false, true] : [false]) {
        const setup = (page) => page.evaluate(([html, tid, host, photo, insert]) => {
          const t = new DOMParser().parseFromString(html, 'text/html').getElementById(tid);
          const out = t.innerHTML.replaceAll('/media/photo.png', photo);
          const el = document.querySelector(host);
          if (insert === 'append') el.insertAdjacentHTML('beforeend', out);
          else if (insert === 'prepend') el.insertAdjacentHTML('afterbegin', out);
          else el.innerHTML = out;
        }, [fixture, tid || id, host, photo, insert]);
        await visit(`${id} ${mode} ${w}${toggle ? ' toggle' : ''}`, path, w, mode, { setup, file: toggle ? null : `${id}-${mode}-${w}`, toggle });
      }
    }
  }
}

// every seed page in dark
for (const s of only ? [] : seed.shots || []) {
  for (const w of [1440, 390]) {
    await visit(`${s.name} dark ${w}`, s.path, w, 'dark', { file: `seed-${s.name}-dark-${w}`, ignore404: (s.status || 200) === 404 });
  }
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
