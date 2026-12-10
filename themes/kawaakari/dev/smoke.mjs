// Browser smoke test for Kawaakari against a running local site (dev only, never packaged).
// Usage: node themes/kawaakari/dev/smoke.mjs [base] [outdir]   (needs `npm ci` in scripts/ and Chrome, CHROME overrides the path)
// Covers: no request to the plugin before a user action, the lazy ping (200 JSON, 404), 1440/1024/390 layouts,
// every seed surface, dark mode (OS dark, stored light/dark, persistence), JS off, the search dialog by keyboard,
// the Copy page menu, the feedback form, code cards, the steps, tabs and details blocks, WCAG contrast and the script byte budgets.
// Exits 1 on any problem. Extra shots land in outdir.
import { chromium } from '../../../scripts/node_modules/playwright-core/index.mjs';
import { mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASE = (process.argv[2] || 'http://127.0.0.1:8711').replace(/\/$/, '');
const OUT = process.argv[3] || '/tmp/kawaakari-smoke';
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const problems = [];
const ok = (cond, msg) => { if (!cond) problems.push(msg); console.log((cond ? 'ok   ' : 'FAIL ') + msg); };
const note = (m) => { problems.push(m); console.log('FAIL ' + m); };

const R = (title, section, group, path, excerpt) => ({ title, section, group, path, excerpt });
const SEARCH = {
  mixed: [R('Install', 'Getting started', 'guide', '/docs/getting-started/install', 'Install Tidewater and check the version'), R('CLI reference', '', 'reference', '/docs/cli', 'Every sync flag'), R('Configuration', '', 'other', '/docs/configuration', 'Set sync options')],
  guideOther: [R('Install', 'Getting started', 'guide', '/docs/getting-started/install', 'Install Tidewater'), R('Configuration', '', 'other', '/docs/configuration', 'Set sync options')],
  ten: Array.from({ length: 10 }, (_, i) => R('Result ' + (i + 1), 'Getting started', 'guide', '/docs/getting-started/r' + (i + 1), 'Sync option number ' + (i + 1))),
  uniform: [R('Install', 'Getting started', 'guide', '/docs/getting-started/install', 'Install Tidewater'), R('Quick start', 'Getting started', 'guide', '/docs/getting-started/quick-start', 'Sync once')],
};

// opts: w, h, scheme, js, mode (stored hm-theme), ping ('ok' | 'nocomment' | 404 | false = real server), search (key of SEARCH | 'error')
async function open(opts = {}) {
  const { w = 1440, h = 900, scheme = 'light', js = true, mode, ping = false, search = 'mixed' } = opts;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, javaScriptEnabled: js, permissions: ['clipboard-read', 'clipboard-write'] });
  const p = await ctx.newPage();
  p.hits = [];
  p.posts = [];
  const pingUrl = (u) => u.includes('/p/doc-tools/ping');
  p.on('console', (m) => { if (m.type() === 'error' && !pingUrl(m.location().url || '') && m.location().url !== p.url()) (search === 'error' && /status of 500/.test(m.text())) || note('console: ' + m.text() + ' @' + p.url()); });
  p.on('pageerror', (e) => note('pageerror: ' + e.message));
  p.on('requestfailed', (r) => { if (!/ERR_ABORTED/.test(r.failure()?.errorText || '')) note('requestfailed: ' + r.url()); });
  p.on('response', (r) => { if (r.status() >= 400 && !r.request().isNavigationRequest() && !pingUrl(r.url()) && !(search === 'error' && r.status() === 500)) note('HTTP ' + r.status() + ': ' + r.url()); });
  p.on('request', (r) => {
    const u = new URL(r.url());
    if (u.origin !== BASE && !/^(data|blob):/.test(r.url())) note('remote request: ' + r.url());
    if (u.pathname.startsWith('/p/doc-tools/')) p.hits.push(u.pathname);
  });
  await ctx.addInitScript(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', (e) => window.__csp.push(e.violatedDirective + ' ' + e.blockedURI)); });
  if (mode) await ctx.addInitScript((m) => { try { localStorage.setItem('hm-theme', m); } catch (e) {} }, mode);
  if (ping !== false || search) {
    await ctx.route('**/p/doc-tools/**', async (r) => {
      const u = new URL(r.request().url());
      if (u.pathname.endsWith('/ping')) {
        if (ping === false) return r.continue();
        if (ping === 404) return r.fulfill({ status: 404, body: 'not found' });
        return r.fulfill({ json: { feedback: { retention_days: 90, comment: ping !== 'nocomment' } } });
      }
      if (u.pathname.endsWith('/search')) {
        if (search === 'error') return r.fulfill({ status: 500, body: 'boom' });
        return r.fulfill({ json: { results: SEARCH[search], all_url: '/search?type=doc&q=sync' } });
      }
      if (u.pathname.endsWith('/md')) return r.fulfill({ body: '# Doc\n', contentType: 'text/markdown; charset=utf-8' });
      if (u.pathname.endsWith('/feedback')) {
        p.posts.push(r.request().postData() || '');
        const path = new URLSearchParams(r.request().postData() || '').get('path') || '/';
        return r.fulfill({ status: 303, headers: { location: path + '?fb=thanks' } });
      }
      return r.continue();
    });
  }
  return p;
}
const go = async (p, path) => (await p.goto(BASE + path)).status();
const shot = (p, name, full = true) => p.screenshot({ path: join(OUT, name + '.png'), fullPage: full });
const attr = (p, a) => p.evaluate((a) => document.documentElement.getAttribute(a), a);
const vis = (p, sel) => p.locator(sel).first().isVisible();
const count = (p, sel) => p.locator(sel).count();
const texts = (p, sel) => p.locator(sel).allTextContents().then((t) => t.map((s) => s.trim()));
const overflow = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const arm = async (p) => { await p.mouse.move(40, 300); await p.mouse.move(80, 340); await p.waitForFunction(() => document.documentElement.getAttribute('data-doc-tools') === '1' || sessionStorage.getItem('kw-dt') === '0'); };
const csp = async (p, label) => { const v = await p.evaluate(() => window.__csp || []); ok(v.length === 0, label + ': no CSP violation' + (v.length ? ' ' + v.join(',') : '')); };

// WCAG contrast of every visible text node against its composited background.
async function contrast(p, label) {
  const bad = await p.evaluate(() => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 1;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    const rgba = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const [r, g, b, a] = cx.getImageData(0, 0, 1, 1).data; return [r, g, b, a / 255]; };
    const over = (f, b) => [0, 1, 2].map((i) => f[i] * f[3] + b[i] * (1 - f[3]));
    const lum = ([r, g, b]) => [r, g, b].map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
    const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
    const bg = (el) => {
      const chain = [];
      for (let e = el; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if (c[3] > 0) chain.push(c); if (c[3] === 1) break; }
      let out = [255, 255, 255]; 
      for (let i = chain.length - 1; i >= 0; i--) out = over(chain[i], out).concat(1);
      return out.slice(0, 3);
    };
    const fails = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const seen = new Set();
    for (let n; (n = w.nextNode());) {
      const el = n.parentElement;
      if (!n.data.trim() || seen.has(el) || ['SCRIPT', 'STYLE', 'NOSCRIPT', 'OPTION'].includes(el.tagName)) continue;
      seen.add(el);
      if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) || el.closest('.hm-visually-hidden,[inert]')) continue;
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      const fg = rgba(cs.color);
      const b = bg(el);
      const f = fg[3] < 1 ? over(fg, b) : fg.slice(0, 3);
      const px = parseFloat(cs.fontSize), bold = parseInt(cs.fontWeight, 10) >= 700;
      const need = px >= 24 || (px >= 18.66 && bold) ? 3 : 4.5;
      const c = ratio(f, b);
      if (c < need) fails.push(c.toFixed(2) + ' < ' + need + ' ' + el.tagName.toLowerCase() + '.' + String(el.className).slice(0, 30) + ' "' + n.data.trim().slice(0, 24) + '"');
    }
    return fails;
  });
  ok(bad.length === 0, label + ': contrast' + (bad.length ? ': ' + bad.slice(0, 6).join(' | ') : ''));
}

// ---- 0. static rules and byte budgets (ISC-20, ISC-A-2, ISC-A-4) ----
const jsBytes = statSync(join(ROOT, 'assets/js/kawaakari.js')).size;
const headBytes = statSync(join(ROOT, 'assets/js/kawaakari-head.js')).size;
ok(jsBytes <= 9728, 'budget: kawaakari.js ' + jsBytes + ' B <= 9728');
ok(headBytes <= 1024, 'budget: kawaakari-head.js ' + headBytes + ' B <= 1024');
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
const src = ['layouts', 'partials', 'assets/js'].flatMap((d) => walk(join(ROOT, d))).map((f) => [f, readFileSync(f, 'utf8')]);
ok(!src.some(([, t]) => /data-hm-theme-toggle|site-logo/.test(t)), 'static: no data-hm-theme-toggle, no site-logo');
ok(!src.some(([, t]) => /<script(?![^>]*\ssrc=)|\son[a-z]+\s*=\s*["']|javascript:|https:\/\//.test(t)), 'static: no inline script, on*=, javascript: or https:// in layouts, partials, js');

// ---- 1. no plugin: nothing is requested before a user action (ISC-A-1, ISC-18) ----
let p = await open({ ping: false, search: false });
ok(await go(p, '/docs/configuration') === 200, 'no-plugin: doc loads');
await p.waitForTimeout(700);
ok(p.hits.length === 0, 'no-plugin: no /p/doc-tools request while idle (' + p.hits.join(',') + ')');
ok(await vis(p, '.kw-fb') && await vis(p, '.kw-split') && !(await vis(p, '[data-kw-ai]:not([hidden])')), 'no-plugin: feedback and Copy page show on first paint, AI links stay hidden');
ok(await count(p, '[data-kw-js]:not([hidden])') > 0, 'no-plugin: JS unhides the mode controls');
ok(!(await vis(p, '.kw-tools a[href*="/p/doc-tools/md"]')) && !(await vis(p, '.kw-pop a[href*="/p/doc-tools/md"]')), 'no-plugin: Markdown links are hidden without a successful ping');
await csp(p, 'no-plugin');
await arm(p);
ok(p.hits.length === 1 && p.hits[0].endsWith('/ping'), 'no-plugin: one ping after the first interaction (' + p.hits.join(',') + ')');
ok(await attr(p, 'data-doc-tools') === '0' && !(await vis(p, '.kw-fb')) && !(await vis(p, '.kw-split')) && !(await vis(p, '.kw-tools a[href*="/p/doc-tools/md"]')), 'no-plugin: ping 404 sets data-doc-tools=0 and hides the feedback form, Copy page and Markdown link');
await p.keyboard.press('Control+k');
await p.waitForTimeout(300);
ok(!(await p.evaluate(() => document.getElementById('kw-search').open)), 'no-plugin: Ctrl K does not open the dialog');
await p.context().close();

// ---- 2. seed surfaces, 1440 light (ISC-7, 8, 10, 13, 14) ----
p = await open({ ping: false, search: false });
const h1 = async (label) => ok(await count(p, 'h1') === 1, label + ': one h1');
ok(await go(p, '/') === 200, 'home: 200');
await h1('home');
ok((await texts(p, '.kw-secs li span')).join() === '2,4,3', 'home: section counts 2,4,3 (' + (await texts(p, '.kw-secs li span')).join() + ')');
ok(await count(p, '.hm-hero') === 1 && await count(p, '.hm-features__item') === 3, 'home: hero and three path cards');
ok((await texts(p, '.kw-quick a')).join() === 'Docs,CLI,Changelog', 'home: popular links');
ok(await vis(p, '.kw-hdr .kw-sf--hdr input[type=search]') && await vis(p, '.kw-home .kw-sf--big input[type=search]'), 'home: header and big search forms visible');
await shot(p, 'home-1440');
await go(p, '/docs/configuration');
await h1('configuration');
for (const k of ['note', 'tip', 'warning', 'danger']) ok(await count(p, '.hm-callout--' + k) >= 1, 'configuration: callout ' + k);
const langs = [...new Set(await texts(p, '.kw-codebar__lang'))].sort().join();
ok(langs === 'bash,go,html,yaml', 'configuration: language chips ' + langs);
ok(await count(p, '.kw-codebar') >= 5 && await count(p, '.kw-codebar__copy') >= 5, 'configuration: five code cards with Copy');
ok(await count(p, '.kw-prose h2[id] .kw-anchor') >= 3, 'configuration: heading anchors');
ok(await vis(p, '.kw-doc__side') && await vis(p, '.kw-doc__toc'), 'configuration: sidebar and rail visible at 1440');
ok((await texts(p, '.kw-eyebrow'))[0] === 'Guides', 'configuration: eyebrow Guides');
ok(await count(p, '.kw-doc__side [aria-current="page"]') === 1, 'configuration: sidebar aria-current');
ok(await count(p, '.kw-meta time') === 1, 'configuration: updated date');
await p.evaluate(() => document.querySelectorAll('.kw-prose h2[id]')[1].scrollIntoView());
await p.waitForTimeout(250);
ok(await count(p, '.kw-doc__toc a[aria-current="true"]') === 1, 'configuration: rail marks the active heading');
await p.locator('.kw-codebar__copy').first().click();
await p.waitForFunction(() => document.querySelector('.kw-codebar__copy').textContent === 'Copied', null, { timeout: 3000 }).catch(() => {});
ok((await p.locator('.kw-codebar__copy').first().textContent()) === 'Copied', 'configuration: Copy button confirms');
const clip = await p.evaluate(() => navigator.clipboard.readText());
const want = await p.locator('.kw-prose pre > code').first().evaluate((c) => c.innerText);
ok(clip === want && want.length > 0, 'configuration: Copy writes the code to the clipboard');
await shot(p, 'doc-1440');
await go(p, '/docs/getting-started');
await h1('section');
ok(await count(p, '.kw-doc--section') === 1 && await count(p, '.kw-doc__toc') === 0, 'section: card grid, no rail');
ok((await texts(p, '.kw-eyebrow'))[0] === 'Section' && await count(p, '.hm-doc-card') >= 2, 'section: eyebrow Section and cards');
await shot(p, 'section-1440');
for (const [path, eye] of [['/docs/getting-started/install', 'Getting started'], ['/docs/cli', 'Reference'], ['/docs/overview', '']]) {
  await go(p, path);
  ok((await count(p, '.kw-eyebrow')) === (eye ? 1 : 0) && (!eye || (await texts(p, '.kw-eyebrow'))[0] === eye), path + ': eyebrow ' + (eye || 'none'));
}
for (const path of ['/docs/licence', '/docs/cli']) { await go(p, path); ok(await count(p, '.kw-doc__toc') === 0 && await count(p, 'h1') === 1, path + ': no rail, renders'); }
await shot(p, 'licence-1440');
await go(p, '/docs/settings');
await shot(p, 'settings-1440');
await go(p, '/docs/conflicts');
ok(await count(p, '.hm-callout--warning') >= 1 && await count(p, '.hm-callout--danger') >= 1, 'conflicts: warning and danger callouts');
await go(p, '/changelog');
await h1('changelog');
await shot(p, 'changelog-1440');
await go(p, '/search?q=sync&type=doc');
await h1('search');
ok(await count(p, '.kw-hit') >= 1 && /result/.test((await texts(p, '.kw-sp__count'))[0] || ''), 'search: count and hits');
ok(await count(p, '.kw-hit__snip mark') >= 1, 'search: terms highlighted by the script');
await go(p, '/search?q=zzzqqq&type=doc');
ok(await count(p, '.kw-hit') === 0 && /No results/.test(await p.locator('.kw-sp__empty').textContent()), 'search: empty result message');
await go(p, '/search?q=sync&type=doc');
await shot(p, 'search-1440');
ok(await go(p, '/docs/no-such-page') === 404, '404: status');
await h1('404');
ok((await texts(p, '.kw-nf__code'))[0] === '404', '404: code');
const near = await p.locator('.kw-near a').evaluateAll((a) => a.map((x) => x.getAttribute('href')));
ok(near.join() === '/docs/overview,/docs/getting-started/install,/docs', '404: closest pages ' + near.join());
ok(await vis(p, '.kw-nf .kw-sf input[type=search]'), '404: search form');
await shot(p, '404-1440');
await csp(p, 'surfaces');
await p.context().close();

// ---- 3. 1024 and 390 layouts (ISC-9, ISC-17) ----
p = await open({ w: 1024, h: 800, ping: false, search: false });
await go(p, '/docs/configuration');
ok(await vis(p, '.kw-doc__side') && !(await vis(p, '.kw-doc__toc')), '1024: sidebar visible, rail hidden');
ok(await vis(p, '.kw-mbar'), '1024: On this page disclosure visible');
const cols = await p.evaluate(() => [document.querySelector('.kw-doc__side').getBoundingClientRect().right <= document.querySelector('.kw-doc__main').getBoundingClientRect().left + 1]);
ok(cols[0], '1024: two columns (sidebar left of the article)');
await shot(p, 'doc-1024');
await p.context().close();

p = await open({ w: 390, h: 844, ping: false, search: false });
for (const path of ['/', '/docs/configuration', '/docs/settings', '/docs/conflicts', '/docs/getting-started', '/docs/licence', '/changelog', '/search?q=sync&type=doc', '/docs/no-such-page']) {
  await go(p, path);
  const o = await overflow(p);
  ok(o <= 0, '390 ' + path + ': no horizontal overflow (' + o + ')');
}
await go(p, '/docs/configuration');
ok(await p.evaluate(() => !!(document.querySelector('.kw-doc__main').compareDocumentPosition(document.querySelector('.kw-doc__side')) & Node.DOCUMENT_POSITION_FOLLOWING)), '390: article precedes the sidebar in the DOM');
ok(await vis(p, '.kw-mbar') && !(await vis(p, '.kw-doc__side')) && !(await vis(p, '.kw-nav')), '390: mobile bar, no sidebar, no top nav');
await p.locator('.kw-mbar summary').click();
await shot(p, 'doc-390-toc', false);
await p.locator('.kw-menu > summary').click();
ok(await vis(p, '.kw-drawer .hm-doc-nav') && await vis(p, '.kw-drawer__foot .kw-mode'), 'menu 390: drawer with tree and mode switch');
ok(await count(p, '.kw-drawer [id]') === 0, 'menu 390: no ids inside the drawer tree');
await shot(p, 'menu-390', false);
await p.context().close();

// ---- 4. dark mode (ISC-15, ISC-16) ----
p = await open({ scheme: 'dark', ping: false, search: false });
await go(p, '/');
ok(await attr(p, 'data-theme') === 'dark', 'dark: OS dark with nothing stored gives data-theme dark');
await shot(p, 'home-dark');
await contrast(p, 'dark home');
for (const [path, name] of [['/docs/configuration', 'doc-dark'], ['/docs/getting-started', 'section-dark'], ['/search?q=sync&type=doc', 'search-dark'], ['/docs/no-such-page', '404-dark']]) {
  await go(p, path);
  ok(await attr(p, 'data-theme') === 'dark', 'dark: ' + path + ' is dark');
  await shot(p, name);
  await contrast(p, 'dark ' + path);
}
ok(await p.evaluate(() => getComputedStyle(document.querySelector('.kw-ann') || document.body).backgroundColor !== ''), 'dark: surface renders');
await p.context().close();
p = await open({ scheme: 'dark', mode: 'light', ping: false, search: false });
await go(p, '/docs/configuration');
ok(await attr(p, 'data-theme') === null, 'dark: stored light under an OS dark stays light');
await p.context().close();
p = await open({ scheme: 'light', mode: 'dark', ping: false, search: false });
await go(p, '/docs/configuration');
ok(await attr(p, 'data-theme') === 'dark', 'dark: stored dark under an OS light is dark');
await p.context().close();
// controls and persistence (no stored init script, so reloads keep what the page wrote)
p = await open({ scheme: 'light', ping: false, search: false });
await go(p, '/docs/overview');
await contrast(p, 'light overview');
await p.locator('.kw-ftr [data-kw-mode-set=dark]').click();
ok(await attr(p, 'data-theme') === 'dark' && await p.evaluate(() => localStorage.getItem('hm-theme')) === 'dark', 'mode: Dark sets data-theme and hm-theme');
await p.reload();
ok(await attr(p, 'data-theme') === 'dark', 'mode: Dark survives a reload (head script, no flash)');
ok((await p.locator('.kw-ftr [data-kw-mode-set=dark]').getAttribute('aria-pressed')) === 'true', 'mode: pressed state matches');
await p.locator('.kw-ftr [data-kw-mode-set=light]').click();
await p.reload();
ok(await attr(p, 'data-theme') === null, 'mode: Light survives a reload');
await p.locator('.kw-ftr [data-kw-mode-set=system]').click();
ok(await p.evaluate(() => localStorage.getItem('hm-theme')) === 'system', 'mode: System stores an explicit system choice');
await p.emulateMedia({ colorScheme: 'dark' });
await p.waitForTimeout(150);
ok(await attr(p, 'data-theme') === 'dark', 'mode: System follows the OS change');
const before = await attr(p, 'data-theme');
await p.locator('.kw-ibtn--mode').click();
ok(before === 'dark' && await p.evaluate(() => localStorage.getItem('hm-theme')) === 'dark', 'mode: header button cycles System to Dark');
await p.context().close();

// ---- 4b. steps, tabs and details blocks (ISC-1b, ISC-3, ISC-3b, ISC-3c, ISC-4, ISC-6, ISC-7) ----
p = await open({ ping: false, search: false });
ok(await go(p, '/docs/blocks') === 200, 'blocks: page renders');
const labels = (await p.$$eval('.hm-tabs__label', (e) => e.map((x) => x.textContent.trim())));
ok(labels.length === 6, 'blocks: 6 tab labels in the markup');
ok(await count(p, '.hm-tabs > .hm-tabs__bar[role="tablist"]') === 1 && await p.evaluate(() => document.querySelector('.hm-tabs').firstElementChild.classList.contains('hm-tabs__bar')), 'blocks: the script builds one tablist as the first child');
ok(JSON.stringify(await texts(p, '.hm-tabs__tab[role="tab"][type="button"]')) === JSON.stringify(labels), 'blocks: tab texts equal the panel labels');
ok(await p.evaluate(() => [...document.querySelectorAll('.hm-tabs__tab')].every((t) => { const x = document.getElementById(t.getAttribute('aria-controls')); return x && x.classList.contains('hm-tabs__panel') && x.getAttribute('role') === 'tabpanel' && x.getAttribute('aria-labelledby') === t.id; })), 'blocks: tabs and panels pair through aria-controls and aria-labelledby');
ok(await count(p, '.hm-tabs__panel:visible') === 1 && !(await vis(p, '.hm-tabs__label')), 'blocks: one panel visible, labels hidden');
ok(await count(p, '.hm-tabs__tab[aria-selected="true"]') === 1 && await count(p, '.hm-tabs__tab[tabindex="0"]') === 1, 'blocks: one selected tab, roving tabindex');
const tabStyle = await p.evaluate(() => { const c = getComputedStyle(document.querySelector('.hm-tabs__tab[aria-selected="true"]')); return [c.color, c.borderBottomWidth, c.fontWeight, getComputedStyle(document.querySelector('.kw-prose')).getPropertyValue('--kw-ink')]; });
ok(tabStyle[1] === '2px' && tabStyle[2] === '600', 'blocks: selected tab has a 2px underline and weight 600 (' + tabStyle.slice(0, 3) + ')');
const sel = (i) => p.evaluate((i) => { const t = document.querySelectorAll('.hm-tabs__tab')[i], x = document.getElementById(t.getAttribute('aria-controls')); return t.getAttribute('aria-selected') === 'true' && document.activeElement === t && !x.hidden && x.checkVisibility(); }, i);
await p.locator('.hm-tabs__tab').first().focus();
await p.keyboard.press('ArrowRight');
ok(await sel(1), 'blocks: ArrowRight selects and focuses tab 2');
await p.keyboard.press('ArrowLeft');
await p.keyboard.press('ArrowLeft');
ok(await sel(5), 'blocks: ArrowLeft from tab 1 wraps to tab 6');
await p.keyboard.press('Home');
ok(await sel(0), 'blocks: Home selects the first tab');
await p.keyboard.press('End');
ok(await sel(5), 'blocks: End selects the last tab');
await p.locator('.hm-tabs__tab').nth(2).click();
ok(await count(p, '.hm-tabs__panel:visible') === 1 && await p.evaluate(() => document.querySelectorAll('.hm-tabs__tab')[2].getAttribute('aria-selected') === 'true'), 'blocks: click selects tab 3');
ok(await count(p, 'ol.hm-steps') === 2, 'blocks: both step lists present');
const ink = await p.evaluate(() => { const probe = document.createElement('i'); probe.style.color = 'var(--kw-ink)'; document.body.append(probe); const c = getComputedStyle(probe).color; probe.remove(); return [c, getComputedStyle(document.querySelector('ol.hm-steps > li > strong:first-child')).color, getComputedStyle(document.querySelector('ol.hm-steps > li > p:first-child > strong:first-child')).color]; });
ok(ink[1] === ink[0] && ink[2] === ink[0], 'blocks: both step title shapes are ink (' + ink.join(' / ') + ')');
const dsel = '.kw-prose details';
if (await count(p, dsel) >= 2) {
  ok(await p.evaluate((q) => [...document.querySelectorAll(q)].every((d) => parseFloat(getComputedStyle(d).borderTopWidth) >= 1), dsel), 'blocks: details render as bordered boxes');
  const sm = p.locator(dsel + ' > summary').first();
  await sm.click();
  const o1 = await p.evaluate((q) => document.querySelector(q).open, dsel);
  await sm.click();
  ok(o1 && !(await p.evaluate((q) => document.querySelector(q).open, dsel)), 'blocks: details opens and closes');
} else ok(false, 'blocks: details survive the core sanitiser (core pin needs #622)');
ok(await p.evaluate(() => { const b = document.querySelector('.hm-tabs__bar'); return b.scrollHeight <= b.clientHeight; }), 'blocks: tab bar does not overflow vertically');
await contrast(p, 'light blocks');
await csp(p, 'blocks');
const fade = (pg) => pg.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => { const b = document.querySelector('.hm-tabs__bar'), c = getComputedStyle(b); r({ l: c.getPropertyValue('--kw-fl').trim(), rr: c.getPropertyValue('--kw-fr').trim(), m: String(c.maskImage || c.webkitMaskImage), over: b.scrollWidth > b.clientWidth }); }))));
const f0 = await fade(p);
ok(f0.over ? f0.rr !== '0px' : (f0.l === '0px' && f0.rr === '0px'), 'blocks 1440: tab bar fade only when it overflows (' + JSON.stringify(f0) + ')');
await shot(p, 'blocks-1440');
await p.context().close();
p = await open({ scheme: 'dark', ping: false, search: false });
await go(p, '/docs/blocks');
await contrast(p, 'dark blocks');
await shot(p, 'blocks-dark');
await p.context().close();
p = await open({ w: 390, h: 844, ping: false, search: false });
await go(p, '/docs/blocks');
ok(await overflow(p) <= 0, 'blocks: no horizontal overflow at 390');
ok(await p.evaluate(() => { const b = document.querySelector('.hm-tabs__bar'); return b.scrollWidth > b.clientWidth; }), 'blocks: the tab bar scrolls inside the block at 390');
ok(await p.evaluate(() => [...document.querySelectorAll('.kw-prose pre')].every((e) => (e.scrollWidth > e.clientWidth) ? (e.tabIndex === 0 && e.getAttribute('role') === 'region' && !!e.getAttribute('aria-label')) : (!e.hasAttribute('tabindex') && !e.hasAttribute('role') && !e.hasAttribute('aria-label')))), 'blocks 390: scrolling code blocks are focusable and named, others plain');
ok(await p.evaluate(() => { const n = [...document.querySelectorAll('.kw-prose pre[role=region]')].map((e) => e.getAttribute('aria-label')); return n.length >= 2 && new Set(n).size === n.length; }), 'blocks 390: scrolling code block names are unique');
const f1 = await fade(p);
ok(/gradient/.test(f1.m) && f1.l === '0px' && f1.rr !== '0px', 'blocks 390: tab bar fades on the right at rest (' + JSON.stringify(f1) + ')');
await shot(p, 'blocks-390');
await p.evaluate(() => { const b = document.querySelector('.hm-tabs__bar'); b.scrollLeft = b.scrollWidth; });
const f2 = await fade(p);
ok(f2.l !== '0px' && f2.rr === '0px', 'blocks 390: tab bar fades on the left at the end (' + JSON.stringify(f2) + ')');
await p.locator('.hm-tabs').first().screenshot({ path: join(OUT, 'blocks-390-end.png') }); // the tab block, scrolled to its last tab
await p.evaluate(() => { const b = document.querySelector('.hm-tabs__bar'); b.scrollLeft = 0; b.style.width = '4000px'; });
const f3 = await fade(p);
ok(!f3.over && f3.l === '0px' && f3.rr === '0px', 'blocks: a tab bar that fits shows no fade (' + JSON.stringify(f3) + ')');
await p.context().close();

// hash links into tabs
p = await open({ ping: false, search: false });
await go(p, '/docs/blocks');
const hid = await p.evaluate(() => [...document.querySelectorAll('.hm-tabs__panel')].map((x) => (x.querySelector('h2[id],h3[id]') || {}).id || ''));
const out = await p.evaluate(() => ([...document.querySelectorAll('.kw-prose h2[id]')].find((h) => !h.closest('.hm-tabs')) || {}).id);
ok(hid[1] && hid[2] && out, 'blocks: headings with ids in tab 2 and 3 and outside the tabs (' + [hid[1], hid[2], out] + ')');
const at = (i, id) => p.waitForFunction(([i, id]) => { const t = document.querySelectorAll('.hm-tabs__tab')[i], h = document.getElementById(id); if (!t || !h) return false; const r = h.getBoundingClientRect(); return t.getAttribute('aria-selected') === 'true' && !document.getElementById(t.getAttribute('aria-controls')).hidden && h.checkVisibility() && r.top >= 0 && r.top < innerHeight; }, [i, id], { timeout: 3000 }).then(() => true, () => false);
await p.context().close();
p = await open({ ping: false, search: false });
await go(p, '/docs/blocks#' + hid[1]);
ok(await at(1, hid[1]), 'blocks: a hash to a heading in tab 2 selects the tab and shows the heading on load');
await p.evaluate((id) => { location.hash = '#' + id; }, hid[2]);
ok(await at(2, hid[2]), 'blocks: a hash change to a heading in tab 3 selects the tab and shows the heading');
await p.evaluate(() => { location.hash = '#%E0%A4%A'; }); // malformed: must not raise a pageerror (open() fails the run on one)
await p.waitForTimeout(200);
await p.context().close();
p = await open({ w: 390, h: 844, ping: false, search: false });
await go(p, '/docs/blocks#' + hid[2]);
ok(await p.waitForFunction(() => { const t = document.querySelectorAll('.hm-tabs__tab')[2], b = t && t.parentElement, r = t && t.getBoundingClientRect(), q = b && b.getBoundingClientRect(); return t.getAttribute('aria-selected') === 'true' && r.left >= q.left && r.right <= q.right; }, null, { timeout: 3000 }).then(() => true, () => false), 'blocks 390: a hash into tab 3 brings the selected tab into the bar');
await p.context().close();
p = await open({ ping: false, search: false });
await go(p, '/docs/blocks#' + out);
ok(await p.evaluate(() => document.querySelectorAll('.hm-tabs__tab')[0].getAttribute('aria-selected') === 'true'), 'blocks: a hash outside the tabs keeps tab 1 selected');
await p.context().close();

// ---- 5. JS off (ISC-12, ISC-17, ISC-21) ----
p = await open({ js: false, ping: false, search: false });
for (const path of ['/', '/docs/configuration', '/docs/getting-started', '/docs/licence', '/search?q=sync&type=doc', '/changelog']) ok(await go(p, path) === 200, 'js-off: ' + path + ' renders');
await go(p, '/docs/blocks');
ok(await count(p, '.hm-tabs__bar') === 0 && await count(p, '.hm-tabs button') === 0, 'js-off: blocks have no bar and no button');
ok(await count(p, '.hm-tabs__panel:visible') === 6 && await count(p, '.hm-tabs__label:visible') === 6, 'js-off: every tab panel and label is visible');
ok(await p.evaluate(() => [...document.querySelectorAll('.hm-tabs__panel')].every((x) => x.firstElementChild.classList.contains('hm-tabs__label'))), 'js-off: each label opens its panel');
await shot(p, 'blocks-nojs');
await p.context().close();
p = await open({ js: false, ping: false, search: false }); // a fresh page, so the hash is a real load
await go(p, '/docs/blocks#' + hid[1]);
ok(await count(p, '.hm-tabs__panel:visible') === 6 && await p.evaluate((id) => { const t = document.getElementById(id).getBoundingClientRect().top; return t >= 0 && t < innerHeight; }, hid[1]), 'js-off: a hash into a tab loads with every panel visible and the heading in view');
await go(p, '/docs/configuration');
ok(await count(p, '.kw-prose pre > code') >= 5, 'js-off: plain pre > code present');
const dead = await p.evaluate(() => [...document.querySelectorAll('[data-kw-js],[data-kw-copy-md]')].filter((e) => e.checkVisibility()).map((e) => e.tagName + '.' + e.className));
ok(dead.length === 0, 'js-off: no dead buttons ' + dead.join());
ok(await vis(p, 'form.kw-fb'), 'js-off: the feedback form shows');
ok(await count(p, '.kw-split') === 1 && !(await vis(p, '.kw-split')) && !(await vis(p, '.kw-tools a[href*="/p/doc-tools/md"]')), 'js-off: no split button (no orphan chevron), no Markdown link');
await shot(p, 'nojs-single-doc-1440');
await go(p, '/');
await p.locator('.kw-hdr .kw-sf--hdr input[type=search]').fill('sync');
await p.keyboard.press('Enter');
await p.waitForURL(/\/search\?/);
const u = new URL(p.url());
ok(u.pathname === '/search' && u.searchParams.get('type') === 'doc' && u.searchParams.get('q') === 'sync', 'js-off: header search lands on /search?type=doc&q=sync');
await go(p, '/docs/no-such-page');
await p.locator('.kw-nf .kw-sf input[type=search]').fill('zz');
await p.keyboard.press('Enter');
await p.waitForURL(/\/search\?/);
ok(new URL(p.url()).searchParams.get('type') === 'doc', 'js-off: 404 search lands on the doc search');
await p.setViewportSize({ width: 390, height: 844 });
await go(p, '/docs/configuration');
await p.locator('.kw-menu > summary').click();
ok(await vis(p, '.kw-drawer .hm-doc-nav') && await p.evaluate(() => document.querySelector('.kw-menu').open), 'js-off: drawer opens with <details>');
await shot(p, 'menu-390-jsoff', false);
await csp(p, 'js-off');
await p.context().close();

// ---- 6. doc-tools present: ping, dialog, tabs, keyboard (ISC-11, ISC-18) ----
p = await open({ ping: 'ok', search: 'mixed' });
await go(p, '/docs/configuration');
await p.waitForTimeout(400);
ok(p.hits.length === 0, 'dialog: still no request before interaction');
await arm(p);
ok(await attr(p, 'data-doc-tools') === '1', 'dialog: ping 200 JSON sets data-doc-tools');
ok(p.hits.filter((x) => x.endsWith('/ping')).length === 1, 'dialog: one ping');
ok(await p.evaluate(() => JSON.parse(sessionStorage.getItem('kw-dt')).feedback.retention_days) === 90, 'dialog: ping JSON cached for the session');
ok((await texts(p, '[data-kw-retention]'))[0] === '90', 'feedback: retention days come from the ping');
await p.keyboard.press('Control+k');
await p.waitForSelector('#kw-search[open]');
ok(await p.evaluate(() => document.activeElement.id) === 'kw-search-q', 'dialog: Ctrl K opens it with the field focused');
await p.keyboard.type('sync');
await p.waitForSelector('.kw-dlg__r');
await p.waitForFunction(() => document.querySelectorAll('.kw-dlg__r').length === 3);
ok((await texts(p, '.kw-dlg__sg')).join() === 'Getting started', 'dialog: results grouped by section (' + (await texts(p, '.kw-dlg__sg')).join() + ')');
ok(await count(p, '.kw-dlg__r mark') >= 2, 'dialog: matches highlighted');
const tabs = await p.locator('.kw-dlg__tabs button:visible').allTextContents();
ok(tabs.join() === 'All,Guides,Reference', 'dialog: tabs All, Guides, Reference (' + tabs.join() + ')');
await shot(p, 'dialog-1440', false);
await p.locator('.kw-dlg__tabs button', { hasText: 'Reference' }).click();
ok(await count(p, '.kw-dlg__r') === 1, 'dialog: Reference tab filters to one result');
await p.locator('.kw-dlg__tabs button', { hasText: 'All' }).click();
ok(await count(p, '.kw-dlg__r') === 3, 'dialog: All tab shows every result');
await p.locator('.kw-dlg__tabs button', { hasText: 'Guides' }).focus();
await p.keyboard.press('Enter');
await p.waitForFunction(() => document.querySelectorAll('.kw-dlg__r').length === 1);
ok(p.url().endsWith('/docs/configuration'), 'dialog: Enter on a filter tab filters, it does not open a result');
await p.locator('.kw-dlg__tabs button', { hasText: 'All' }).click();
await p.locator('#kw-search-q').focus();
ok((await p.locator('.kw-dlg__r[aria-selected="true"]').textContent()).includes('Install'), 'dialog: the first result is selected');
await p.keyboard.press('ArrowDown');
ok((await p.locator('.kw-dlg__r[aria-selected="true"]').textContent()).includes('CLI'), 'dialog: arrows move the selection');
ok(await p.evaluate(() => document.getElementById('kw-search-q').getAttribute('aria-activedescendant') === document.querySelector('.kw-dlg__r[aria-selected="true"]').id), 'dialog: aria-activedescendant follows');
ok((await p.locator('.kw-dlg__all').getAttribute('href')) === '/search?type=doc&q=sync', 'dialog: footer links to all results');
await p.keyboard.press('Enter');
await p.waitForURL(/\/docs\/cli$/);
ok(true, 'dialog: Enter opens the selected result');
// Escape returns focus to the opener; / does not open while typing
await p.locator('.kw-hdr .kw-sf--hdr input[type=search]').click();
await p.waitForSelector('#kw-search[open]');
await p.keyboard.press('Escape');
await p.waitForFunction(() => !document.getElementById('kw-search').open);
ok(await p.evaluate(() => document.activeElement === document.querySelector('.kw-hdr .kw-sf--hdr input[type=search]')), 'dialog: Escape closes and focus returns to the opener');
await p.locator('.kw-doc__side input[type=search]').focus();
await p.keyboard.press('/');
ok(!(await p.evaluate(() => document.getElementById('kw-search').open)) && (await p.locator('.kw-doc__side input[type=search]').inputValue()) === '/', 'dialog: / types into another field instead of opening the dialog');
await p.locator('.kw-doc__side input[type=search]').fill('');
await p.locator('main').click({ position: { x: 5, y: 5 } });
await p.keyboard.press('/');
await p.waitForSelector('#kw-search[open]');
ok(true, 'dialog: / opens it outside a field');
await p.keyboard.press('Escape');
await csp(p, 'dialog');
await p.context().close();

p = await open({ ping: 'ok', search: 'guideOther' });
await go(p, '/docs/overview');
await arm(p);
await p.keyboard.press('Control+k');
await p.keyboard.type('sync');
await p.waitForFunction(() => document.querySelectorAll('.kw-dlg__r').length === 2);
ok((await p.locator('.kw-dlg__tabs button:visible').allTextContents()).join() === 'All,Guides', 'dialog: Reference tab hidden when no result is a reference');
await p.context().close();
p = await open({ ping: 'ok', search: 'uniform' });
await go(p, '/docs/overview');
await arm(p);
await p.keyboard.press('Control+k');
await p.keyboard.type('sync');
await p.waitForFunction(() => document.querySelectorAll('.kw-dlg__r').length === 2);
ok(!(await vis(p, '.kw-dlg__tabs')), 'dialog: tablist hidden when every result shares a group');
await p.context().close();
p = await open({ ping: 'ok', search: 'error' });
await go(p, '/docs/overview');
await arm(p);
await p.keyboard.press('Control+k');
await p.keyboard.type('sync');
await p.waitForSelector('.kw-dlg__none');
ok(await vis(p, '.kw-dlg form') && /No results/.test(await p.locator('.kw-dlg__none').textContent()), 'dialog: a failing search shows No results and keeps the form');
await p.context().close();

// phone: full-screen dialog and the header search icon
p = await open({ w: 390, h: 844, ping: 'ok', search: 'mixed' });
await go(p, '/docs/configuration');
await arm(p);
await p.locator('.kw-ibtn--search').click();
await p.waitForSelector('#kw-search[open]');
await p.keyboard.type('sync');
await p.waitForFunction(() => document.querySelectorAll('.kw-dlg__r').length === 3);
const box = await p.locator('#kw-search').boundingBox();
ok(box.width >= 389 && box.height >= 843, 'dialog 390: full screen (' + Math.round(box.width) + 'x' + Math.round(box.height) + ')');
ok(await overflow(p) <= 0, 'dialog 390: no horizontal overflow');
await shot(p, 'dialog-390', false);
await p.keyboard.press('Escape');
await p.context().close();

// ---- 6b. Enter opens the first result, one Esc closes an empty dialog ----
p = await open({ ping: 'ok', search: 'mixed' });
await go(p, '/docs/overview');
await arm(p);
await p.keyboard.press('Control+k');
await p.waitForSelector('#kw-search[open]');
await p.keyboard.press('Escape');
await p.waitForFunction(() => !document.getElementById('kw-search').open);
ok(true, 'dialog: one Escape closes it when the field is empty');
await p.keyboard.press('Control+k');
await p.waitForSelector('#kw-search[open]');
await p.keyboard.type('sync');
await p.waitForFunction(() => document.querySelectorAll('.kw-dlg__r').length === 3);
await p.keyboard.press('Enter');
await p.waitForURL(/\/docs\/getting-started\/install$/);
ok(true, 'dialog: Enter without an arrow key opens the first result');
await p.context().close();
p = await open({ ping: 'ok', search: 'mixed' });
await go(p, '/docs/overview');
await arm(p);
await p.keyboard.press('Control+k');
await p.keyboard.type('sync');
await p.waitForFunction(() => document.querySelectorAll('.kw-dlg__r').length === 3);
await p.keyboard.type('x');
await p.keyboard.press('Enter');
await p.waitForURL(/\/search\?/);
ok(new URL(p.url()).searchParams.get('q') === 'syncx', 'dialog: fast type then Enter submits /search, it does not open a stale result');
await p.context().close();
p = await open({ ping: 'ok', search: 'mixed' });
await go(p, '/docs/overview');
await arm(p);
await p.keyboard.press('Control+k');
await p.keyboard.type('sync');
await p.waitForFunction(() => document.querySelectorAll('.kw-dlg__r').length === 3);
await p.keyboard.press('Escape');
await p.keyboard.press('Control+k');
ok(await count(p, '.kw-dlg__r[aria-selected="true"]') === 0, 'dialog: reopening shows no stale selected result');
await p.context().close();

// ---- 6c. Copy page is one row of 34-36 px at 1440 and 390, light and dark ----
for (const w of [1440, 390]) for (const scheme of ['light', 'dark']) {
  p = await open({ w, h: w === 390 ? 844 : 900, scheme, ping: 'ok' });
  await go(p, '/docs/configuration');
  await arm(p);
  const [a, b] = await p.evaluate(() => [...document.querySelectorAll('.kw-split__main,.kw-split__more>summary')].map((e) => { const r = e.getBoundingClientRect(); return { top: r.top, height: r.height }; }));
  const sw = await p.locator('.kw-split').evaluate((e) => e.getBoundingClientRect().width);
  ok(Math.abs(a.top - b.top) < 1 && a.height >= 33 && a.height <= 36, 'copy pill ' + w + ' ' + scheme + ': one row, height ' + a.height + ' px');
  if (w === 390) ok(sw < 300, 'copy pill 390 ' + scheme + ': not stretched (' + Math.round(sw) + ' px)');
  await shot(p, 'single-doc-' + w + '-' + scheme);
  await p.context().close();
}

// ---- 7. Copy page menu and feedback (ISC-18, ISC-19) ----
p = await open({ ping: 'ok' });
await go(p, '/docs/configuration');
ok(await vis(p, '.kw-split'), 'copy menu: visible before doc-tools answered');
await arm(p);
ok(await vis(p, '.kw-split') && await vis(p, '.kw-tools a[href*="/p/doc-tools/md"]'), 'copy menu: Copy page and the rail Markdown link show');
await p.locator('.kw-split__more summary').click();
ok(await vis(p, '.kw-pop') && await vis(p, '.kw-pop [data-kw-ai=c]') && await vis(p, '.kw-pop [data-kw-ai=a]'), 'copy menu: menu lists Markdown, ChatGPT and Claude');
const ai = await p.locator('.kw-pop [data-kw-ai=c]').evaluate((a) => { a.addEventListener('click', (e) => e.preventDefault()); a.dispatchEvent(new MouseEvent('click', { cancelable: true })); return a.getAttribute('href'); });
ok(ai.startsWith('//chatgpt.com/?q=') && decodeURIComponent(ai).includes('/p/doc-tools/md?path=/docs/configuration'), 'copy menu: ChatGPT link carries the Markdown URL');
await shot(p, 'copy-menu', false);
await p.context().close();
// Copy page before the ping answered, on a site without doc-tools: nothing is copied, the button says Failed
p = await open({ ping: 404 });
await go(p, '/docs/configuration');
await p.evaluate(() => navigator.clipboard.writeText('keep'));
await p.locator('.kw-split__main').click();
await p.waitForFunction(() => document.querySelector('.kw-split__main').textContent === 'Failed').catch(() => {});
ok(await p.evaluate(() => navigator.clipboard.readText()) === 'keep', 'copy page: a failed ping copies nothing');
await p.context().close();
p = await open({ ping: 'ok' });
await go(p, '/docs/configuration');
await arm(p);
await p.locator('.kw-split__more summary').click();
await p.locator('.kw-pop [data-kw-copy-md]').click();
await p.waitForFunction(() => navigator.clipboard.readText().then((t) => t === '# Doc\n')).catch(() => {});
ok(await p.evaluate(() => navigator.clipboard.readText()) === '# Doc\n', 'copy menu: Copy as Markdown writes the page Markdown');
await p.keyboard.press('Escape');
ok(!(await vis(p, '.kw-pop')), 'copy menu: Escape closes it');
await p.locator('.kw-split__more summary').click();
await p.locator('main h1').click();
ok(!(await vis(p, '.kw-pop')), 'copy menu: outside click closes it');
// feedback: the first No opens the note box
await p.locator('.kw-fb').scrollIntoViewIfNeeded();
const urlBefore = p.url();
await p.locator('.kw-fb > fieldset > button[value=no]').click();
ok(p.url() === urlBefore && await p.evaluate(() => document.querySelector('.kw-fb__more').open) && p.posts.length === 0, 'feedback: first No opens "Tell us more" without submitting');
ok(await p.evaluate(() => document.activeElement.tagName) === 'TEXTAREA', 'feedback: the note box is focused');
await p.locator('.kw-fb textarea').fill('Missing the retry flag');
await shot(p, 'feedback-1440', false);
await p.locator('.kw-fb__more button[value=no]').click();
await p.waitForURL(/fb=thanks/);
const post = new URLSearchParams(p.posts[0] || '');
ok(post.get('vote') === 'no' && post.get('path') === '/docs/configuration' && post.get('comment') === 'Missing the retry flag', 'feedback: Send posts path, vote=no and comment');
ok(await count(p, '.kw-fb--done') === 1 && await count(p, 'form.kw-fb') === 0, 'feedback: ?fb=thanks shows the thank-you');
await go(p, '/docs/configuration?fb=error');
ok(await count(p, '.kw-fb__err') === 1 && await count(p, 'form.kw-fb') === 1, 'feedback: ?fb=error shows the error above the form');
await go(p, '/docs/configuration');
await arm(p);
await p.locator('.kw-fb > fieldset > button[value=yes]').click();
await p.waitForURL(/fb=thanks/);
ok(p.posts.at(-1).includes('vote=yes'), 'feedback: Yes submits at once');
await csp(p, 'doc-tools');
await p.context().close();
// comment disabled by the ping
p = await open({ ping: 'nocomment' });
await go(p, '/docs/configuration');
await arm(p);
ok(!(await vis(p, '.kw-fb__more')), 'feedback: ping comment:false hides the note box');
await p.locator('.kw-fb > fieldset > button[value=no]').click();
await p.waitForURL(/fb=thanks/);
ok(p.posts[0].includes('vote=no') && !p.posts[0].includes('comment=Mis'), 'feedback: No submits at once when comments are off');
await p.context().close();
// section pages carry neither the form nor the menu; a cached session applies before paint
p = await open({ ping: 'ok' });
await go(p, '/docs/getting-started');
await arm(p);
ok(await count(p, '.kw-fb') === 0 && await count(p, '.kw-split') === 0, 'section: no feedback form, no Copy page');
await go(p, '/docs/configuration');
ok(await attr(p, 'data-doc-tools') === '1' && await vis(p, '.kw-split'), 'session: cached ping shows doc-tools UI without waiting');
await p.context().close();
// phone feedback No state
p = await open({ w: 390, h: 844, ping: 'ok' });
await go(p, '/docs/configuration');
await arm(p);
await p.locator('.kw-fb').scrollIntoViewIfNeeded();
await p.locator('.kw-fb > fieldset > button[value=no]').click();
ok(await vis(p, '.kw-fb textarea') && await overflow(p) <= 0, 'feedback 390: No state shows the note box, no overflow');
await shot(p, 'feedback-390-no', false);
await p.locator('.kw-split__more summary').scrollIntoViewIfNeeded();
await p.locator('.kw-split__more summary').click();
ok(await overflow(p) <= 0, 'copy menu 390: no overflow');
await shot(p, 'copy-menu-390', false);
await p.context().close();

// ---- 7b. archive pages come from core (the theme must not ship a generic page layout) ----
p = await open({ ping: false, search: false });
ok(await go(p, '/docs') === 200 && await count(p, 'main .hm-card') > 0, '/docs: archive lists the docs as cards');
ok(await go(p, '/changelog') === 200 && await count(p, 'main .kw-page__title') === 1, '/changelog: plain page keeps the theme layout');
await p.context().close();

// phone: 10 results must scroll inside the dialog and keep "All results" in reach
p = await open({ w: 390, h: 667, ping: 'ok', search: 'ten' });
await go(p, '/docs/configuration');
await arm(p);
await p.locator('.kw-ibtn--search').click();
await p.waitForSelector('#kw-search[open]');
await p.keyboard.type('sync');
await p.waitForFunction(() => document.querySelectorAll('.kw-dlg__r').length === 10);
ok(await p.evaluate(() => getComputedStyle(document.getElementById('kw-search')).display) === 'flex', 'dialog 390: open dialog is a flex column');
await p.locator('.kw-dlg__r').nth(9).scrollIntoViewIfNeeded();
const inside = (sel, within) => p.evaluate(([a, b]) => { const r = document.querySelector(a).getBoundingClientRect(), c = document.querySelector(b).getBoundingClientRect(); return r.top >= c.top - 1 && r.bottom <= c.bottom + 1; }, [sel, within]);
ok(await p.evaluate(() => { const l = [...document.querySelectorAll('.kw-dlg__r')].at(-1).getBoundingClientRect(), c = document.querySelector('.kw-dlg__res').getBoundingClientRect(); return l.bottom <= c.bottom + 1; }), 'dialog 390: 10th result scrolls into view');
ok(await p.evaluate(() => { const r = document.querySelector('.kw-dlg__res'); return r.scrollHeight > r.clientHeight && r.scrollTop > 0 && document.getElementById('kw-search').scrollTop === 0; }), 'dialog 390: the results list itself scrolls (bounded height, dialog does not)');
ok(await inside('.kw-dlg__all', '#kw-search'), 'dialog 390: All results link is inside the dialog');
await shot(p, 'dialog-390-ten', false);
await p.context().close();

// System follows the OS even when the owner default is light or dark (the page is rewritten to fake the setting)
for (const [owner, scheme, want] of [['light', 'dark', 'dark'], ['dark', 'light', null]]) {
  p = await open({ scheme, ping: false, search: false });
  await p.route('**/docs/overview', async (r) => { const res = await r.fetch(); await r.fulfill({ response: res, body: (await res.text()).replace('data-kw-mode="auto"', 'data-kw-mode="' + owner + '"').replace(/ data-theme="dark"/, owner === 'dark' ? ' data-theme="dark"' : '') }); });
  await go(p, '/docs/overview');
  ok(await attr(p, 'data-theme') === (owner === 'dark' ? 'dark' : null), 'mode: owner ' + owner + ' with nothing stored shows ' + owner);
  await p.locator('.kw-ftr [data-kw-mode-set=system]').click();
  ok(await attr(p, 'data-theme') === want, 'mode: System under OS ' + scheme + ' with owner ' + owner + ' follows the OS');
  await p.reload();
  ok(await attr(p, 'data-theme') === want, 'mode: that System choice survives a reload');
  await p.context().close();
}

// ---- 8. contrast, light (ISC-16) ----
p = await open({ ping: false, search: false });
for (const path of ['/', '/docs/configuration', '/docs/getting-started', '/docs/settings', '/search?q=sync&type=doc', '/docs/no-such-page', '/changelog', '/docs/configuration?fb=thanks', '/docs/configuration?fb=error']) { await go(p, path); await contrast(p, 'light ' + path); }
await p.context().close();
p = await open({ ping: false, search: false, scheme: 'dark' });
for (const path of ['/docs/configuration?fb=thanks', '/docs/configuration?fb=error']) { await go(p, path); await contrast(p, 'dark ' + path); }
await p.context().close();
p = await open({ ping: 'ok' });
await go(p, '/docs/configuration');
await arm(p);
await p.locator('.kw-split__more summary').click();
await contrast(p, 'light doc-tools');
await p.context().close();
p = await open({ ping: 'ok', scheme: 'dark' });
await go(p, '/docs/configuration');
await arm(p);
await p.locator('.kw-split__more summary').click();
await contrast(p, 'dark doc-tools');
await p.keyboard.press('Escape');
await p.keyboard.press('Control+k');
await p.keyboard.type('sync');
await p.waitForFunction(() => document.querySelectorAll('.kw-dlg__r').length === 3);
await shot(p, 'dialog-dark', false);
await contrast(p, 'dark dialog');
await p.context().close();

await browser.close();
console.log('\n' + (problems.length ? problems.length + ' problem(s)' : 'smoke: all checks passed') + '  shots: ' + OUT);
process.exit(problems.length ? 1 : 0);
