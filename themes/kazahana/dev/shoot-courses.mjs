// Dev only. Shoots the courses fixture (dev/courses-fixture.html) inside seed pages, and every seed page in dark,
// then probes focus and contrast, the DOM order of the lesson page, the outline rail, the phone outline
// without JavaScript and the certificate in print.
// Usage: node themes/kazahana/dev/shoot-courses.mjs <base> <outdir>
// Run the site first: themes/kazahana/dev/courses-site.sh --serve
// Light and dark, 1440 and 390 wide. Fails on console errors, horizontal overflow at 390, a focus outline under
// 2px, text under AA contrast, a wrong DOM order, a missing sticky rail, an outline that does not open without
// JavaScript and a certificate that does not print on one A4 page.
// ONLY=lesson-real,signin re-shoots those fixtures and skips the other checks. AXE_JS is not used here.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = process.argv[3] || 'build/shots/kazahana-courses-fx';
mkdirSync(OUT, { recursive: true });
const fixture = readFileSync(new URL('./courses-fixture.html', import.meta.url), 'utf8');
const seed = JSON.parse(readFileSync(new URL('../../../site-types/courses/seed.json', import.meta.url), 'utf8'));
const tpl = (id) => { const m = fixture.match(new RegExp(`<template id="${id}">\\n([\\s\\S]*?)\\n</template>`)); if (!m) throw new Error('no template ' + id); return m[1]; };

// Gate scenes are rendered by dev/gate-render (needs Go): the enrolled cases of gate-cases.json.
const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const gateOut = mkdtempSync(`${tmpdir()}/kzg-`);
execFileSync('go', ['run', here('gate-render/main.go'), here('..'), here('gate-cases.json'), gateOut], { stdio: 'ignore' });

// id -> [path, host selector, mode (replace | append | afterend), template id, { side: template id for .kz-course__side }]
const C = '/courses/watercolour-from-zero', L = C + '/watercolour-from-zero-what-you-need', LK = C + '/watercolour-from-zero-your-first-wash';
const fixtures = {
  'course-real': [C, '.kz-course__main', 'append', 'r-outline', { side: 'r-enrol' }],
  'course-closed': [C, '.kz-course__main', 'append', 'r-outline', { side: 'r-enrol-closed' }],
  'course-appendix': [C, '.kz-course__main', 'append', 'a-outline', { side: 'a-enrol' }],
  'lesson-real': [L, '.kz-lesson__body', 'afterend', 'r-player'],
  'lesson-done': [L, '.kz-lesson__body', 'afterend', 'r-player-done'],
  'lesson-appendix': [L, '.kz-lesson__body', 'afterend', 'a-player'],
  'catalogue-real': ['/about', 'main', 'replace', 'r-catalogue'], 'catalogue-appendix': ['/about', 'main', 'replace', 'a-catalogue'],
  'enrol-paid': ['/enrol', 'main', 'replace', 'r-enrol-form-paid'], 'enrol-free': ['/enrol', 'main', 'replace', 'r-enrol-form-free'],
  'enrol-closed': ['/enrol', 'main', 'replace', 'r-enrol-form-closed'], 'enrol-appendix': ['/enrol', 'main', 'replace', 'a-enrol-form'],
  'account-real': ['/account', 'main', 'replace', 'r-account'], 'account-appendix': ['/account', 'main', 'replace', 'a-account'],
  'signin': ['/signin', 'main', 'replace', 'r-signin'], 'welcome': ['/about', 'main', 'replace', 'r-welcome'],
  'certificate': ['/certificate', 'main', 'replace', 'a-certificate'],
};
const gateScenes = { 'gate-enrolled': 'enrolled-anon', 'gate-enrolled-free': 'enrolled-free', 'gate-enrolled-two': 'enrolled-two', 'gate-enrolled-none': 'enrolled-no-plans' };
for (const id of Object.keys(gateScenes)) fixtures[id] = [LK, '.kz-lesson__body', 'replace', null];

const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const problems = [];
const photoPage = await (await fetch(BASE + '/courses')).text();
const photo = (photoPage.match(/src="(\/media\/[^"]+)"/) || [])[1] || '';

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

const stepsOf = (id) => {
  const [, host, insert, tid, o] = fixtures[id];
  if (gateScenes[id]) return [[host, 'replace', tpl('lesson-teaser') + readFileSync(`${gateOut}/${gateScenes[id]}.html`, 'utf8')], [host, 'afterend', tpl('r-player-locked')]];
  return [[host, insert, tpl(tid)], ...(o?.side ? [['.kz-course__side', 'append', tpl(o.side)]] : [])];
};

// Puts the fixture into the page. Pages that do not link the course stylesheet themselves (the kit pages) get it,
// which stands in for the head helper that test-courses.mjs covers.
async function place(page, id) {
  await page.evaluate(async ([steps, photo]) => {
    if (!document.querySelector('link[href*="courses.css"]')) {
      const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/theme/assets/courses.css';
      await new Promise((res) => { l.onload = l.onerror = res; document.head.append(l); });
    }
    for (const [host, insert, html] of steps) {
      const el = document.querySelector(host), out = html.replaceAll('/media/photo.png', photo);
      if (insert === 'append') el.insertAdjacentHTML('beforeend', out);
      else if (insert === 'afterend') el.insertAdjacentHTML('afterend', out);
      else el.innerHTML = out;
    }
  }, [stepsOf(id), photo]);
}

async function visit(where, path, w, mode, { setup, check, file, fullPage = true, ignore404 = false, toggle = false }) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: mode });
  if (toggle) await ctx.addInitScript(() => localStorage.setItem('hm-theme', 'dark'));
  const page = await ctx.newPage();
  page.on('console', (m) => { // core rate-limits the comment form fetch when one lesson is loaded many times in a minute; that is not the theme
    if (m.type() === 'error' && !/status of 429/.test(m.text()) && !(ignore404 && /Failed to load resource/.test(m.text()))) problems.push(`${where}: console: ${m.text()}`); });
  page.on('pageerror', (e) => problems.push(`${where}: ${e.message}`));
  await page.goto(BASE + path);
  if (setup) await setup(page);
  await page.keyboard.press('Tab');
  const outline = await page.evaluate(() => parseFloat(getComputedStyle(document.activeElement).outlineWidth) || 0);
  if (outline < 2) problems.push(`${where}: focus outline ${outline}px`);
  if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) problems.push(`${where}: horizontal overflow`);
  for (const f of await page.evaluate(probe)) problems.push(`${where}: contrast ${f}`);
  if (check) for (const p of await check(page)) problems.push(`${where}: ${p}`);
  if (file) await page.screenshot({ path: `${OUT}/${file}.png`, fullPage });
  console.log('ok  ', where);
  await ctx.close();
}

// DOM order and rail checks, run once per fixture at 1440 light
const checks = {
  'course-real': (page) => page.evaluate(() => {
    const out = [];
    if (!document.querySelector('.kz-course__side .hm-section--members_course_enrol')) out.push('the enrol card is not in .kz-course__side');
    if (!document.querySelector('.kz-course__main .hm-section--members_course_outline')) out.push('the outline is not in .kz-course__main');
    return out;
  }),
  'lesson-real': (page) => page.evaluate(() => {
    const out = [], q = (s) => document.querySelector(s);
    const [body, player, toc, rail] = ['.kz-lesson__body', '.hm-section--members_course_player', '.kz-lesson__toc', '.hm-crs-player > .hm-crs-outline'].map(q);
    if (!body || !player || !toc || !rail) return ['a lesson element is missing'];
    const before = (a, b) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    if (!before(body, player)) out.push('the lesson text is not before the player');
    if (!before(player, toc)) out.push('the player is not before the outline toggle');
    if (!(rail.getBoundingClientRect().x < body.getBoundingClientRect().x)) out.push('the outline is not left of the lesson text');
    if (getComputedStyle(rail).position !== 'sticky') out.push(`the outline rail is ${getComputedStyle(rail).position}, not sticky`);
    return out;
  }),
};

// every fixture, light and dark, both widths; dark at 390 once more through the toggle
const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
for (const [id, [path]] of Object.entries(fixtures)) {
  if (only && !only.includes(id)) continue;
  for (const mode of ['light', 'dark']) {
    for (const w of [1440, 390]) {
      for (const toggle of mode === 'dark' && w === 390 ? [false, true] : [false]) {
        await visit(`${id} ${mode} ${w}${toggle ? ' toggle' : ''}`, path, w, mode, {
          setup: (page) => place(page, id), toggle, file: toggle ? null : `${id}-${mode}-${w}`,
          check: mode === 'light' && w === 1440 ? checks[id] : null,
        });
      }
    }
  }
}

// no JS: the phone outline opens with the Course outline disclosure (the player is added to the served page by a route)
if (!only) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 900 }, javaScriptEnabled: false });
  const page = await ctx.newPage();
  const html = tpl('r-player');
  await page.route('**' + L, async (route) => {
    const res = await route.fetch();
    await route.fulfill({ response: res, body: (await res.text()).replace(/(<div class="kz-prose[^>]*kz-lesson__body[^>]*>[\s\S]*?<\/div>)/, `$1${html}`) });
  });
  await page.goto(BASE + L);
  const vis = () => page.locator('.hm-crs-player .hm-crs-outline').first().isVisible();
  if (await vis()) problems.push('no-js: the outline is visible before the disclosure is opened');
  await page.click('.kz-lesson__toc summary');
  if (!(await vis())) problems.push('no-js: the outline did not open with the disclosure');
  console.log('ok   no-js outline');
  await ctx.close();
}

// print: the certificate is one A4 page and keeps its code line
if (!only) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + '/certificate');
  await place(page, 'certificate');
  await page.emulateMedia({ media: 'print' });
  const pdf = await page.pdf({ format: 'A4', printBackground: true });
  const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  if (pages !== 1) problems.push(`print: the certificate is ${pages} pages, not 1`);
  if (!(await page.locator('.hm-crs-certificate .hm-crs-notice').isVisible())) problems.push('print: the certificate code is not visible');
  await (await import('node:fs')).promises.writeFile(`${OUT}/certificate.pdf`, pdf);
  console.log('ok   print certificate,', pages, 'page');
  await ctx.close();
}

// every seed page in dark
for (const s of only ? [] : seed.shots || []) {
  for (const w of [1440, 390]) {
    await visit(`${s.name} dark ${w}`, s.path, w, 'dark', { file: `seed-${s.name}-dark-${w}`, ignore404: (s.status || 200) === 404 });
  }
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
