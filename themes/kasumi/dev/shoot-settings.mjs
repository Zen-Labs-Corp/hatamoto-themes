// Dev only. Proves the primary / secondary / crest theme settings: saves each
// case through the admin form, shoots home and a class page (light and dark,
// 1440 and 390), and measures the contrast of every pair the two colours reach
// (computed in the page, canvas-resolved so oklch() works). Then clears the
// settings and checks the studio defaults are back.
// Usage: node themes/kasumi/dev/shoot-settings.mjs <base> <outdir> [crest-url]
// Run the site first: scripts/dev-site.sh studio themes/kasumi --serve
// The owner login is the one dev-site.sh prints (OWNER_EMAIL / OWNER_PASSWORD override it).
// Writes <outdir>/<case>-<page>-<mode>-<width>.png and <outdir>/RESULTS.md. Exits 1 on any pair under
// 4.5:1 (text) or a focus ring under 3:1, or when the defaults do not come back.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = process.argv[3] || 'build/shots/kasumi-settings';
const EMAIL = process.env.OWNER_EMAIL || 'owner@example.com';
const PASSWORD = process.env.OWNER_PASSWORD || 'theme-dev-password';
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const admin = await (await browser.newContext()).newPage();
await admin.goto(`${BASE}/admin/login`);
await admin.fill('input[name=email]', EMAIL);
await admin.fill('input[name=password]', PASSWORD);
await admin.keyboard.press('Enter');
await admin.waitForLoadState('networkidle');

async function save(primary, secondary, crest, paper = '', ink = '') {
  await admin.goto(`${BASE}/admin/theme/themes/kasumi/settings`);
  await admin.fill('input[name=primary]', primary);
  await admin.fill('input[name=secondary]', secondary);
  await admin.fill('input[name=crest]', crest);
  await admin.fill('input[name=paper]', paper);
  await admin.fill('input[name=ink]', ink);
  await admin.locator('form[action$="/themes/kasumi/settings"] button[type=submit]').last().click();
  await admin.waitForLoadState('networkidle');
}

// a crest: any media URL of the site
const crestPath = (await (await fetch(BASE + '/')).text()).match(/\/media\/[^"? ]+\.png/)?.[0] || '';
const crest = process.argv[4] || (crestPath && BASE + crestPath); // the field is a url input: absolute
const cases = [
  { id: 'plum-navy', primary: '#7a1f5c', secondary: '#2b4c7e', crest },
  { id: 'light-primary', primary: '#e8d9c4', secondary: '', crest: '' },
  { id: 'mid-grey', primary: '#7a7a7a', secondary: '', crest: '' },
  { id: 'gold-light-secondary', primary: '#f2c94c', secondary: '#f6efe0', crest: '' },
  { id: 'light-accent', primary: '', secondary: '#ffd23f', crest: '' },
  { id: 'paper-ink', primary: '', secondary: '', crest: '', paper: '#fbfaf6', ink: '#1a1a18' },
];
const pages = [['home', '/'], ['class', '/classes/reformer-foundations']];

// runs in the page: every pair the settings can reach
function measure() {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgba = (css) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#000'; cv.fillStyle = css; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const over = (top, under) => top.slice(0, 3).map((v, i) => v * top[3] + under[i] * (1 - top[3]));
  const bgOf = (el) => { const stack = []; for (let e = el; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if (c[3] > 0) { stack.push(c); if (c[3] === 1) break; } } let base = [255, 255, 255]; for (const c of stack.reverse()) base = over(c, base); return base; };
  const visible = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
  const first = (sel) => [...document.querySelectorAll(sel)].find(visible);
  const text = (name, el, need = 4.5) => el ? { name, need, ratio: ratio(rgba(getComputedStyle(el).color), bgOf(el)) } : null;
  const out = [];
  const probe = document.createElement('div');
  probe.innerHTML = '<p><a href="#probe">probe link</a></p><div class="cb"><button type="button">probe plugin button</button></div>';
  document.querySelector('main').append(probe);
  const link = probe.querySelector('a');
  const menu = document.querySelector('.km-menu');
  if (menu && visible(menu)) menu.open = true;
  out.push(text('header CTA', first('.km-cta, .km-nav a[href="/book"], .km-menu__panel a[href="/book"]')));
  out.push(text('button (.hm-btn)', first('main .hm-btn:not(.hm-btn--secondary):not(.km-offer *)')));
  out.push(text('secondary button', first('main .hm-btn--secondary:not(.km-offer *)')));
  out.push(text('link', link));
  out.push(text('plugin button (.cb)', probe.querySelector('button')));
  out.push(text('hero button', first('.km-offer .hm-btn:not(.hm-btn--secondary)')));
  out.push(text('hero secondary button', first('.km-offer .hm-btn--secondary')));
  out.push(text('hero text', first('.km-offer__title')));
  // display accent words: large text, 3:1 (the element exists once the home lead prints accent words)
  out.push(text('accent words (large)', first('.km-offer__accent'), 3));
  out.push(text('offer chip (secondary)', first('.km-offer__price')));
  out.push(text('kicker chip (secondary)', first('.km-card__kicker, .km-entity__kicker')));
  out.push(text('footer text', first('.km-footer__tag, .km-footer__legal')));
  out.push(text('footer link', first('.km-footer a')));
  for (const s of document.querySelectorAll('.hm-section, .km-today')) {
    if (rgba(getComputedStyle(s).backgroundColor)[3] === 0) continue;
    out.push(text('band heading', s.querySelector('h2')));
    out.push(text('band body text', s.querySelector('p, li')));
    break;
  }
  // focus ring against the page: 3:1 (the open menu sheet hides the page behind it, so close it first)
  if (menu) menu.open = false;
  link.focus();
  const st = getComputedStyle(link);
  out.push({ name: 'focus ring (link)', need: 3, ratio: st.outlineStyle !== 'none' && parseFloat(st.outlineWidth) >= 2 ? ratio(rgba(st.outlineColor), bgOf(link)) : 0 });
  for (const [name, btn] of [['focus ring (button)', first('main .hm-btn:not(.km-offer *)')], ['focus ring (hero button)', first('.km-offer .hm-btn')]]) {
    if (!btn) continue;
    btn.focus();
    const b = getComputedStyle(btn);
    // the ring sits outside the button: measure it against what is around it
    out.push({ name, need: 3, ratio: b.outlineStyle !== 'none' && parseFloat(b.outlineWidth) >= 2 ? ratio(rgba(b.outlineColor), bgOf(btn.parentElement)) : 0 });
  }
  const root = getComputedStyle(document.documentElement);
  return { rows: out.filter(Boolean), primary: root.getPropertyValue('--hm-primary').trim(), secondary: root.getPropertyValue('--km-secondary').trim(), paper: root.getPropertyValue('--hm-bg').trim(), body: getComputedStyle(document.body).backgroundColor, crest: !!document.querySelector('.km-brand__crest') };
}
const hexRgb = (h) => `rgb(${[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(', ')})`;

const problems = [];
const md = ['# Kasumi settings: contrast results', '', 'Measured in the page (getComputedStyle, canvas-resolved). Text needs 4.5:1, focus rings 3:1.', ''];
async function run(c) {
  await save(c.primary, c.secondary, c.crest, c.paper, c.ink);
  md.push(`## ${c.id}: primary \`${c.primary || '(empty)'}\`, secondary \`${c.secondary || '(empty)'}\`, crest ${c.crest ? 'set' : 'empty'}`, '');
  md.push('| page | mode | width | pair | ratio | need | |', '|---|---|---|---|---|---|---|');
  for (const mode of ['light', 'dark']) {
    for (const w of [1440, 390]) {
      for (const [name, path] of pages) {
        const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: mode });
        if (mode === 'dark') await ctx.addInitScript(() => localStorage.setItem('hm-theme', 'dark'));
        const page = await ctx.newPage();
        page.on('console', (m) => { if (m.type() === 'error') problems.push(`${c.id} ${name} ${mode} ${w}: console: ${m.text()}`); });
        await page.goto(BASE + path, { waitUntil: 'networkidle' });
        await page.evaluate(() => document.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; }));
        await page.screenshot({ path: `${OUT}/${c.id}-${name}-${mode}-${w}.png`, fullPage: true });
        await page.keyboard.press('Tab'); // so focus() below draws the :focus-visible ring
        const r = await page.evaluate(measure);
        if (c.primary && r.primary.toLowerCase() !== c.primary) problems.push(`${c.id} ${name}: --hm-primary is ${r.primary}`);
        if (c.secondary && r.secondary.toLowerCase() !== c.secondary) problems.push(`${c.id} ${name}: --km-secondary is ${r.secondary}`);
        if (c.paper && mode === 'light' && r.paper.toLowerCase() !== c.paper) problems.push(`${c.id} ${name}: --hm-bg is ${r.paper}`);
        if (c.paper && mode === 'light' && r.body !== hexRgb(c.paper)) problems.push(`${c.id} ${name}: body background is ${r.body}`);
        if (!!c.crest !== r.crest) problems.push(`${c.id} ${name}: crest ${r.crest}`);
        for (const x of r.rows) {
          const ok = x.ratio >= x.need;
          if (!ok) problems.push(`${c.id} ${name} ${mode} ${w}: ${x.name} ${x.ratio.toFixed(2)} < ${x.need}`);
          md.push(`| ${name} | ${mode} | ${w} | ${x.name} | ${x.ratio.toFixed(2)} | ${x.need} | ${ok ? 'ok' : 'FAIL'} |`);
        }
        if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) problems.push(`${c.id} ${name} ${mode}: horizontal overflow`);
        await ctx.close();
      }
    }
  }
  md.push('');
}

for (const c of cases) await run(c);

// empty values: the studio defaults come back
await save('', '', '', '', '');
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto(BASE + '/', { waitUntil: 'networkidle' });
const back = await page.evaluate(() => {
  const r = getComputedStyle(document.documentElement);
  return { primary: r.getPropertyValue('--hm-primary').trim(), secondary: r.getPropertyValue('--km-secondary').trim(), paper: r.getPropertyValue('--hm-bg').trim(), crest: !!document.querySelector('.km-brand__crest') };
});
md.push('## cleared', '', `--hm-primary \`${back.primary}\`, --km-secondary \`${back.secondary}\`, crest ${back.crest ? 'shown' : 'none'}`);
if (back.primary.toLowerCase() !== '#151515' || back.secondary.toLowerCase() !== '#e4512b' || back.paper.toLowerCase() !== '#f3f2ee' || back.crest) problems.push(`defaults did not return: ${JSON.stringify(back)}`);
await browser.close();
md.push('', problems.length ? '## Problems\n\n' + problems.map((p) => `- ${p}`).join('\n') : 'No problems.');
writeFileSync(`${OUT}/RESULTS.md`, md.join('\n') + '\n');
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('ok: settings repaint, contrast holds, defaults return; results in', `${OUT}/RESULTS.md`);
