// Dev only. Shoots the 16 publication screens (home, post, paid post, subscribe,
// welcome, sign in, account, archive, author, authors, about, start here,
// recommendations, support, podcast, episode) at 1440 and 390 wide, light and
// dark, for a side-by-side look at the design mockups of the same names.
//   Site:   scripts/dev-site.sh publisher themes/kazahana --serve
//   Run:    node themes/kazahana/dev/shoot-pub.mjs <base> <outdir>
//   Files:  <outdir>/pub-<page>-<width>[-dark].png (64 files), named like the
//           mockup shots (pub-home-1440.png, pub-home-dark-390.png, ...)
// The pages that belong to a members plugin (subscribe, welcome, sign in,
// account) get the plugin's markup from dev/publisher-fixture.html, the way
// shoot-publisher.mjs does; the episode page gets its player.
// Fails on console errors, horizontal overflow at 390 and a request to another
// host. Env: AXE_JS = path to a local axe.min.js: axe runs on home, post, paid,
// archive and subscribe and fails on violations (without it that step is
// skipped); MOCKUP_SHOTS = folder of the mockup PNGs: prints which of them
// have a counterpart; CHROME = browser binary.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync, existsSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = process.argv[3] || 'build/shots/kazahana-pub-compare';
mkdirSync(OUT, { recursive: true });
const fixture = readFileSync(new URL('./publisher-fixture.html', import.meta.url), 'utf8');

// name -> [path, fixture template id, host selector, mode]
const PAGES = {
  home: ['/'],
  post: ['/blog/why-green-coffee-prices-moved-again'],
  paid: ['/blog/what-a-15-kg-roaster-really-costs-to-run', 'gate-paid', '.kz-prose', 'replace'],
  subscribe: ['/subscribe', 'pricing', 'main', 'append'],
  welcome: ['/welcome', 'welcome-member', 'main', 'append'],
  signin: ['/signin', 'signin-form', 'main', 'append'],
  account: ['/account', 'account-member', 'main', 'append'],
  archive: ['/blog'],
  author: ['/author/tomas-reyes'],
  authors: ['/authors'],
  about: ['/about'],
  'start-here': ['/start-here'],
  recommendations: ['/recommendations'],
  support: ['/support'],
  podcast: ['/podcast'],
  episode: ['/podcast/the-price-of-a-pound', 'player', '.kz-post-hd', 'append'],
};
const AXE_PAGES = ['home', 'post', 'paid', 'archive', 'subscribe'];
const AXE_JS = process.env.AXE_JS && existsSync(process.env.AXE_JS) ? process.env.AXE_JS : '';

const photoPage = await (await fetch(BASE + PAGES.post[0])).text();
const photo = (photoPage.match(/src="(\/media\/[^"]+)"/) || [])[1] || '';
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const problems = [];
const origin = new URL(BASE).origin;

async function shoot(name, [path, tid, host, insert], width, dark) {
  const where = `${name} ${width}${dark ? ' dark' : ''}`;
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: dark ? 'dark' : 'light' });
  await ctx.addInitScript((d) => { try { localStorage.setItem('hm-theme', d ? 'dark' : 'light'); } catch (e) { /* storage blocked */ } }, dark);
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') problems.push(`${where}: console: ${m.text()}`); });
  page.on('pageerror', (e) => problems.push(`${where}: ${e.message}`));
  page.on('request', (r) => { if (!/^(data|blob):/.test(r.url()) && new URL(r.url()).origin !== origin) problems.push(`${where}: remote request ${r.url()}`); });
  await page.goto(BASE + path, { waitUntil: 'networkidle' });
  if (tid) {
    await page.evaluate(([html, tid, host, photo, insert]) => {
      const t = new DOMParser().parseFromString(html, 'text/html').getElementById(tid);
      const out = t.innerHTML.replaceAll('/media/photo.png', photo);
      const el = document.querySelector(host);
      if (insert === 'append') el.insertAdjacentHTML('beforeend', out); else el.innerHTML = out;
    }, [fixture, tid, host, photo, insert]);
  }
  // load every lazy image before the full-page shot
  await page.evaluate(async () => {
    const imgs = [...document.images];
    imgs.forEach((i) => { i.loading = 'eager'; });
    await Promise.all(imgs.map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; }))));
  });
  if (width === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) problems.push(`${where}: horizontal overflow`);
  await page.screenshot({ path: `${OUT}/pub-${name}-${width}${dark ? '-dark' : ''}.png`, fullPage: true });
  console.log('ok  ', where);
  await ctx.close();
}

async function axe(name, spec) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, bypassCSP: true });
  const page = await ctx.newPage();
  await page.goto(BASE + spec[0], { waitUntil: 'networkidle' });
  const [path, tid, host, insert] = spec;
  if (tid) {
    await page.evaluate(([html, tid, host, photo, insert]) => {
      const t = new DOMParser().parseFromString(html, 'text/html').getElementById(tid);
      const el = document.querySelector(host);
      const out = t.innerHTML.replaceAll('/media/photo.png', photo);
      if (insert === 'append') el.insertAdjacentHTML('beforeend', out); else el.innerHTML = out;
    }, [fixture, tid, host, photo, insert]);
  }
  await page.addScriptTag({ path: AXE_JS });
  const res = await page.evaluate(() => window.axe.run(document, { resultTypes: ['violations'] }));
  for (const v of res.violations) problems.push(`axe ${name} (${path}): ${v.id} (${v.impact}) on ${v.nodes.length} node(s): ${v.nodes[0].target.join(' ')}`);
  console.log(res.violations.length ? 'FAIL' : 'ok  ', `axe ${name}: ${res.violations.length} violation(s)`);
  await ctx.close();
}

for (const [name, spec] of Object.entries(PAGES)) {
  for (const dark of [false, true]) for (const width of [1440, 390]) await shoot(name, spec, width, dark);
}
if (AXE_JS) for (const name of AXE_PAGES) await axe(name, PAGES[name]);
else console.log('axe skipped (set AXE_JS)');
if (process.env.MOCKUP_SHOTS) {
  const have = Object.keys(PAGES).flatMap((n) => [1440, 390].map((w) => `pub-${n}-${w}.png`)).filter((f) => existsSync(`${process.env.MOCKUP_SHOTS}/${f}`));
  console.log(`mockup counterparts found: ${have.length} of 32 (light)`);
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
