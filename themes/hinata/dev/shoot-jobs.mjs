// Dev only. Shoots every page of the jobs seed and the jobs fixtures (dev/jobs-fixture.html) inside
// seed pages, and checks the jobs journeys.
// Usage: node themes/hinata/dev/shoot-jobs.mjs <base> <outdir> [--only=<regex on the shot id>]
// Run the site first, from the generated seed (see dev/README.md):
//   node themes/hinata/dev/jobs-seed.mjs
//   DEV_SITE_SEED=build/dev/hinata-jobs-seed.json scripts/dev-site.sh jobs themes/hinata --serve
// Light and dark, 1440 and 390 wide, plus scripts off at 390. Fails on console errors, a wrong status,
// horizontal overflow, a missing or repeated h1 and a page without data-hin-jobs on <html>.
// `checks` maps a shot id to extra checks; later steps of the jobs work add to it.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const only = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7);
const want = (id) => !only || new RegExp(only).test(id);
const BASE = (args[0] || 'http://127.0.0.1:8080').replace(/\/$/, '');
// QS="?x=1" is appended to every page address: a new query string skips the server's page cache (needed after changing the dev site's data by hand).
const QS = process.env.QS || '';
const OUT = args[1] || 'build/shots/hinata-jobs';
mkdirSync(OUT, { recursive: true });
const fixture = readFileSync(new URL('./jobs-fixture.html', import.meta.url), 'utf8');
const seed = JSON.parse(readFileSync(new URL('../../../build/dev/hinata-jobs-seed.json', import.meta.url), 'utf8'));
const shotPath = (name) => {
  const s = seed.shots.find((x) => x.name === name);
  if (!s) throw new Error(`seed has no shot ${name}`);
  return s.path;
};
const JOB = shotPath('job');
const problems = [];

// Seed pages, then fixture templates: [path, host selector, insert mode].
const cases = {};
for (const s of seed.shots) cases[s.name] = { path: s.path, status: s.status || 200 };
const fx = {
  search: ['/jobs', 'main', 'append'],
  dash: ['/employers', 'main', 'append'],
  submit: ['/post-a-job', 'main', 'append'],
  plans: ['/post-a-job', 'main', 'append'],
  alerts: ['/job-alerts', 'main', 'append'],
  apply: [JOB, 'main', 'append'],
  'apply-error': [JOB, 'main', 'append'],
};
cases['job-link'] = { path: '/jobs/front-end-engineer-oakthread', status: 200 };
for (const [id, [path, host, mode]] of Object.entries(fx)) cases[`fx-${id}`] = { path, status: 200, host, mode, tid: id };

// Extra checks per shot id: async (page, where, w, mode) => void. Push to `problems`.
const checks = {};
// Every job row: a visible tile (initials or a logo), a title link, and the salary hyphenated.
const rowsOk = async (page, where, min) => {
  const rows = await page.evaluate(() => [...document.querySelectorAll('.hin-jrow')].map((r) => {
    const t = r.querySelector('.hin-jtile');
    const b = t && t.getBoundingClientRect();
    return { tile: !!b && b.width > 0 && b.height > 0 && (t.textContent.trim() !== '' || !!t.querySelector('img')), link: !!r.querySelector('.hin-jrow__t a[href]'), pay: r.querySelector('.hin-jrow__pay').textContent };
  }));
  if (rows.length < min) problems.push(`${where}: ${rows.length} job rows, want at least ${min}`);
  if (rows.some((r) => !r.tile)) problems.push(`${where}: a job row has no visible tile`);
  if (rows.some((r) => !r.link)) problems.push(`${where}: a job row has no title link`);
  if (rows.some((r) => /[\u2013\u2014]/.test(r.pay))) problems.push(`${where}: a salary has an en or em dash`);
  if (!rows.some((r) => /^\s*[^\d\s]\d+k?-[^\d\s]\d+k?\s/.test(r.pay))) problems.push(`${where}: no hyphenated salary range`);
};
// Visible box of a selector (display none gives no box).
const shown = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; const b = e.getBoundingClientRect(); return getComputedStyle(e).display !== 'none' && b.width > 0 && b.height > 0; }, sel);
// The job page. The dev site has no listing-enquiry form (the seed cannot create one), so an on-site job
// shows no Apply at all there; with the form added to the database (see dev/README.md) it shows the
// bar (phones), the card (desktop) and #hin-apply. Apply is either all there or all absent, never partial.
const jobPage = (open, mode) => async (page, where, w) => {
  const bar = await shown(page, '.hin-jbar');
  const card = await shown(page, '.hin-jcard');
  const form = (await page.locator('#hin-apply').count()) > 0;
  const closed = (await page.locator('.hin-jclosed').count()) > 0;
  const href = await page.evaluate(() => { const a = document.querySelector('.hin-jcard a.hin-btn, .hin-jbar a'); return a ? a.getAttribute('href') : ''; });
  const similar = await page.locator('.hin-sec .hin-jrow').count();
  for (const [name, sel] of [['tile', '.hin-jhd .hin-jtile'], ['h1', '.hin-jhd h1'], ['ledger', '.hin-ledger--job']]) if (!(await shown(page, sel))) problems.push(`${where}: no ${name}`);
  if (!open) {
    if (!closed) problems.push(`${where}: no "This job is closed" banner`);
    if (bar || card || form || (await page.locator('.hin-jbar, .hin-jcard').count())) problems.push(`${where}: a closed job prints Apply`);
    if (similar < 1) problems.push(`${where}: closed job shows no similar jobs`);
    return;
  }
  if (closed) problems.push(`${where}: an open job shows the closed banner`);
  if (mode === 'link') {
    if (!/^\/p\/listings\/out\/[0-9a-f-]{36}$/.test(href || '')) problems.push(`${where}: Apply href is ${JSON.stringify(href)}, want /p/listings/out/<id>`);
    if (form) problems.push(`${where}: a link job prints the apply form`);
  } else if (href && href !== '#hin-apply') problems.push(`${where}: Apply href is ${JSON.stringify(href)}, want #hin-apply`);
  if (href) {
    if (w < 1024 && !bar) problems.push(`${where}: no Apply bar on a phone`);
    if (w >= 1024 && (!card || bar)) problems.push(`${where}: want the Apply card and no bar on desktop (card ${card}, bar ${bar})`);
  } else if (mode !== 'link' && (bar || card || form)) problems.push(`${where}: partial Apply without a link`);
};
checks.job = jobPage(true, 'on_site');
checks['job-link'] = jobPage(true, 'link');
checks['job-closed'] = jobPage(false);
checks.home = async (page, where) => {
  await rowsOk(page, where, 1);
  // The company with no logo (Scarth and Co) gets an initials tile.
  const sc = await page.evaluate(() => { const r = [...document.querySelectorAll('.hin-jrow')].find((x) => /Scarth/.test(x.textContent)); return r ? r.querySelector('.hin-jtile').textContent.trim() : null; });
  if (sc !== 'S') problems.push(`${where}: Scarth and Co tile is ${JSON.stringify(sc)}, want "S"`);
};

const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });

async function open(ctx, where, c) {
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) problems.push(`${where}: console: ${m.text()}`); });
  page.on('pageerror', (e) => problems.push(`${where}: ${e.message}`));
  const resp = await page.goto(BASE + c.path + QS, { waitUntil: 'networkidle' });
  if (!resp || resp.status() !== c.status) problems.push(`${where}: status ${resp && resp.status()}, want ${c.status}`);
  if (c.host) {
    const found = await page.evaluate(([html, tid, host, mode]) => {
      const t = new DOMParser().parseFromString(html, 'text/html').getElementById(tid);
      const el = document.querySelector(host);
      if (!t || !el) return false;
      el.insertAdjacentHTML(mode === 'append' ? 'beforeend' : 'afterend', t.innerHTML);
      return true;
    }, [fixture, c.tid, c.host, c.mode]);
    if (!found) problems.push(`${where}: no host ${c.host} or template ${c.tid}`);
  }
  return page;
}

async function checkPage(page, where, id, c, w, mode) {
  if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) problems.push(`${where}: horizontal overflow`);
  if (c.status !== 200) return;
  if (!(await page.evaluate(() => document.documentElement.hasAttribute('data-hin-jobs')))) problems.push(`${where}: no data-hin-jobs on html`);
  const h1 = await page.locator('h1').count();
  if (h1 !== 1) problems.push(`${where}: ${h1} h1 elements`);
  if (checks[id]) await checks[id](page, where, w, mode);
}

for (const mode of ['light', 'dark']) {
  for (const w of [1440, 390]) {
    for (const [id, c] of Object.entries(cases)) {
      if (!want(id)) continue;
      const where = `${id} ${mode} ${w}`;
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: mode });
      if (mode === 'dark') await ctx.addInitScript(() => localStorage.setItem('hm-theme', 'dark'));
      const page = await open(ctx, where, c);
      if (mode === 'dark' && (await page.evaluate(() => document.documentElement.dataset.theme)) !== 'dark' && c.status === 200) problems.push(`${where}: not dark`);
      await checkPage(page, where, id, c, w, mode);
      await page.screenshot({ path: `${OUT}/${id}-${mode}-${w}.png`, fullPage: true });
      console.log('ok  ', where);
      await ctx.close();
    }
  }
}

// Scripts off, 390 wide: every seed page still answers and keeps its h1.
for (const [id, c] of Object.entries(cases)) {
  if (!want(id)) continue;
  const where = `${id} nojs 390`;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 900 }, javaScriptEnabled: false });
  const page = await ctx.newPage();
  const resp = await page.goto(BASE + c.path + QS);
  if (!resp || resp.status() !== c.status) problems.push(`${where}: status ${resp && resp.status()}, want ${c.status}`);
  if (!c.host && c.status === 200) {
    if (!(await page.evaluate(() => document.documentElement.hasAttribute('data-hin-jobs')))) problems.push(`${where}: no data-hin-jobs on html`);
    if ((await page.locator('h1').count()) !== 1) problems.push(`${where}: not exactly one h1`);
  }
  await page.screenshot({ path: `${OUT}/${id}-nojs-390.png`, fullPage: true });
  console.log('ok  ', where);
  await ctx.close();
}

await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('shoot-jobs: OK');
