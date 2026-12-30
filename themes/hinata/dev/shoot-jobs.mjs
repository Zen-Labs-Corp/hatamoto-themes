// Dev only. Shoots every page of the jobs seed and the jobs fixtures (dev/jobs-fixture.html) inside
// seed pages, and checks the jobs journeys.
// Usage: node themes/hinata/dev/shoot-jobs.mjs <base> <outdir> [--only=<regex on the shot id>]
//        node themes/hinata/dev/shoot-jobs.mjs <base> <outdir> --apply
// --apply adds the kit's listing-enquiry form to the dev database (DATABASE_URL overrides the connection),
// checks the job page apply block on core v1.5.9 or later, and removes the form again. It needs psql.
// Run the site first, from the generated seed (see dev/README.md):
//   node themes/hinata/dev/jobs-seed.mjs
//   DEV_SITE_SEED=build/dev/hinata-jobs-seed.json scripts/dev-site.sh jobs themes/hinata --serve
// Light and dark, 1440 and 390 wide, plus scripts off at 390. Fails on console errors, a wrong status,
// horizontal overflow, a missing or repeated h1 and a page without data-hin-jobs on <html>.
// `checks` maps a shot id to extra checks; later steps of the jobs work add to it.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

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
  credits: ['/post-a-job', 'main', 'append'],
  alerts: ['/job-alerts', 'main', 'append'],
  'alerts-signup': ['/job-alerts', 'main', 'append'],
  'alerts-signup-freq': ['/job-alerts', 'main', 'append'],
  apply: [JOB, '.hin-detail__main', 'append'],
  'apply-error': [JOB, '.hin-detail__main', 'append'],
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
  const card = await shown(page, '.hin-jcard a.hin-btn');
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
// The apply form (fixtures apply and apply-error): labels, 44 px targets, the file hint, keyboard reach, error contrast.
const applyForm = (withError) => async (page, where) => {
  const r = await page.evaluate(() => {
    const out = { unlabelled: [], small: [], hint: false, errBox: false, contrast: 0 };
    const controls = [...document.querySelectorAll('#hin-apply input, #hin-apply select, #hin-apply textarea, #hin-apply button')].filter((e) => e.type !== 'hidden' && !e.closest('.hm-form__hp'));
    for (const c of controls) {
      const isBtn = c.tagName === 'BUTTON';
      if (!isBtn && !(c.labels && c.labels.length) && !c.getAttribute('aria-label')) out.unlabelled.push(c.name);
      // a checkbox is as big as its label row
      const box = (c.type === 'checkbox' ? c.closest('label') : c).getBoundingClientRect();
      if (box.height < 43.5) out.small.push(`${c.name || c.type} ${Math.round(box.height)}`);
    }
    const file = document.querySelector('#hin-apply input[type="file"]');
    const help = file && file.closest('.hm-form__field').querySelector('.hm-form__help');
    out.hint = !!help && help.getBoundingClientRect().height > 0 && /\d+ MB/.test(help.textContent);
    const lum = (c) => { const [r, g, b] = c.match(/[\d.]+/g).slice(0, 3).map(Number).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const bgOf = (e) => { for (; e; e = e.parentElement) { const b = getComputedStyle(e).backgroundColor; if (!/rgba\(.*, 0\)|transparent/.test(b)) return b; } return 'rgb(255, 255, 255)'; };
    const err = document.querySelector('#hin-apply .hm-form__error');
    if (err) {
      out.errBox = err.getBoundingClientRect().height > 0 && err.getAttribute('role') === 'alert' && getComputedStyle(err).borderTopWidth !== '0px';
      const [a, b] = [lum(getComputedStyle(err).color), lum(bgOf(err))].sort((x, y) => y - x);
      out.contrast = (a + 0.05) / (b + 0.05);
    }
    return out;
  });
  if (r.unlabelled.length) problems.push(`${where}: controls without a label: ${r.unlabelled.join(', ')}`);
  if (r.small.length) problems.push(`${where}: targets under 44 px: ${r.small.join(', ')}`);
  if (!r.hint) problems.push(`${where}: the CV field has no visible type and size hint`);
  if (withError) {
    if (!r.errBox) problems.push(`${where}: no boxed error summary with role alert`);
    if (r.contrast < 4.5) problems.push(`${where}: error text contrast ${r.contrast.toFixed(2)}, want 4.5`);
  }
  // Keyboard: Tab from the first field reaches the file input.
  await page.locator('#hin-apply input[name="name"]').focus();
  let reached = false;
  for (let i = 0; i < 6 && !reached; i++) {
    await page.keyboard.press('Tab');
    reached = await page.evaluate(() => document.activeElement && document.activeElement.type === 'file');
  }
  if (!reached) problems.push(`${where}: Tab does not reach the file input`);
};
checks['fx-apply'] = applyForm(false);
checks['fx-apply-error'] = applyForm(true);
// Company pages: a logo or an initials tile, the about text, and "Open jobs (N)" matching its rows.
const company = (want) => async (page, where) => {
  const r = await page.evaluate(() => {
    const t = document.querySelector('.hin-company .hin-jhd .hin-jtile');
    const h = document.querySelector('.hin-company .hin-sec h2');
    return { tile: t ? t.textContent.trim() : null, img: !!(t && t.querySelector('img')), head: h ? h.textContent.trim() : '', rows: document.querySelectorAll('.hin-company .hin-jrow').length, about: !!document.querySelector('.hin-company .hin-prose') };
  });
  const n = Number((/\((\d+)\)/.exec(r.head) || [])[1]);
  if (!/^Open jobs \(\d+\)$/.test(r.head)) problems.push(`${where}: heading ${JSON.stringify(r.head)}`);
  else if (n !== r.rows) problems.push(`${where}: heading says ${n}, ${r.rows} rows`);
  if (want.logo && !r.img) problems.push(`${where}: no logo image in the tile`);
  if (want.initials && r.tile !== want.initials) problems.push(`${where}: tile ${JSON.stringify(r.tile)}, want ${want.initials}`);
  if (want.min !== undefined && n < want.min) problems.push(`${where}: ${n} open jobs, want at least ${want.min}`);
  if (!r.about) problems.push(`${where}: no about text`);
};
for (const s of seed.shots) if (s.path.startsWith('/companies/')) {
  checks[s.name] = company(/scarth/.test(s.path) ? { initials: 'S' } : { logo: true, min: 1 });
}
// Search results (fixture search): the filter rail sits left of the rows on desktop, filters stay reachable and a GET form on phones.
checks['fx-search'] = async (page, where, w) => {
  const r = await page.evaluate(() => {
    const f = document.querySelector('.lst-search > .lst-form');
    const c = document.querySelector('.lst-search .lst-card');
    const fb = f && f.getBoundingClientRect();
    const cb = c && c.getBoundingClientRect();
    const sels = [...document.querySelectorAll('.lst-form select')].map((e) => e.getBoundingClientRect());
    return { get: !!f && f.method === 'get', fl: fb && fb.left, fr: fb && fb.right, ft: fb && fb.top, cl: cb && cb.left, ct: cb && cb.top, sel: sels.every((b) => b.width > 0 && b.height >= 43.5), rows: document.querySelectorAll('.lst-search .lst-card').length };
  });
  if (!r.get) problems.push(`${where}: the filter form is not a GET form`);
  if (!r.sel) problems.push(`${where}: a filter select is hidden or under 44 px`);
  if (r.rows < 2) problems.push(`${where}: ${r.rows} result rows`);
  if (w >= 1024 && !(r.fr <= r.cl + 1 && r.ct - r.ft < 400)) problems.push(`${where}: filter rail not left of the rows (form right ${r.fr}, card left ${r.cl})`);
  // Filters as pills on phones (the pill is the label that wraps the select) and a filled look for a filter with a value.
  const f = await page.evaluate((phone) => {
    const drawn = (s) => (phone ? s.closest('label') : s);
    const filled = document.querySelector('.lst-filter select[name="f2"]');
    const empty = document.querySelector('.lst-filter select[name="f1"]');
    return {
      radii: [...document.querySelectorAll('.lst-filter select')].map((s) => parseFloat(getComputedStyle(drawn(s)).borderTopLeftRadius)),
      filled: filled && getComputedStyle(drawn(filled)).backgroundColor,
      empty: empty && getComputedStyle(drawn(empty)).backgroundColor,
      tag: getComputedStyle(document.querySelector('.lst-card-placed'), '::after').content,
    };
  }, w < 720);
  if (w < 720 && f.radii.some((x) => !(x >= 20))) problems.push(`${where}: a filter is not a pill (radii ${f.radii.join(', ')})`);
  if (!f.filled || f.filled === f.empty) problems.push(`${where}: a filter with a value is not drawn filled (${f.filled} against ${f.empty})`);
  if (!/Featured/.test(f.tag)) problems.push(`${where}: the paid result card has no Featured tag (content ${f.tag})`);
};
// The jobs search hero on the home page: a labelled q field, GET to /jobs, no script needed.
// Employer, post, plans and alerts fixtures: nothing overflows (phones are checked by checkPage), every button and
// select is at least 44 px tall, every visible control has a label, and the stage control is reachable by keyboard.
const blocks = (extra) => async (page, where) => {
  const r = await page.evaluate(() => {
    const out = { small: [], unlabelled: [] };
    for (const c of document.querySelectorAll('.lst button, .lst select, .lst input:not([type=hidden]), .lst textarea')) {
      const b = c.getBoundingClientRect();
      if (b.width === 0 || b.height === 0) continue;
      const box = c.type === 'checkbox' || c.type === 'radio' ? c.closest('label').getBoundingClientRect() : b;
      if (box.height < 43.5) out.small.push(`${c.tagName.toLowerCase()}${c.name ? '[' + c.name + ']' : ''} ${Math.round(box.height)}`);
      if (c.tagName !== 'BUTTON' && !(c.labels && c.labels.length) && !c.getAttribute('aria-label')) out.unlabelled.push(c.name);
    }
    return out;
  });
  if (r.small.length) problems.push(`${where}: controls under 44 px: ${[...new Set(r.small)].join(', ')}`);
  if (r.unlabelled.length) problems.push(`${where}: controls without a label: ${r.unlabelled.join(', ')}`);
  if (extra) await extra(page, where);
};
checks['fx-dash'] = blocks(async (page, where) => {
  await page.locator('.lst-dash-stage select').first().focus();
  const ok = await page.evaluate(() => document.activeElement && document.activeElement.closest('.lst-dash-stage') !== null);
  if (!ok) problems.push(`${where}: the stage control cannot take keyboard focus`);
  await page.keyboard.press('Tab');
  if (!(await page.evaluate(() => document.activeElement && document.activeElement.closest('.lst-dash-stage') !== null))) problems.push(`${where}: Tab leaves the stage control before its Save button`);
  // A long address wraps inside its own column and never paints over Sign out.
  const gap = await page.evaluate(() => {
    const me = document.querySelector('.lst-dash-me');
    me.textContent = 'Signed in as firstname.lastname@company-example.co.uk';
    const m = me.getBoundingClientRect();
    const o = document.querySelector('.lst-dash-signout').getBoundingClientRect();
    return o.left - m.right;
  });
  if (gap < 0) problems.push(`${where}: the signed-in address overlaps Sign out by ${-gap}px`);
});
checks['fx-submit'] = blocks();
checks['fx-alerts'] = blocks();
checks['fx-alerts-signup'] = blocks();
checks['fx-alerts-signup-freq'] = blocks();
checks['fx-plans'] = blocks(async (page, where, w) => {
  const cols = await page.evaluate(() => new Set([...document.querySelectorAll('.lst-plans-list > .lst-plan')].map((e) => Math.round(e.getBoundingClientRect().left))).size);
  if (w >= 1024 && cols !== 3) problems.push(`${where}: ${cols} package columns, want 3`);
  if (w < 720 && cols !== 1) problems.push(`${where}: ${cols} package columns, want 1`);
});
checks['fx-credits'] = blocks(async (page, where, w) => {
  const cols = await page.evaluate(() => new Set([...document.querySelectorAll('.lst-credits > .lst-credit-plan')].map((e) => Math.round(e.getBoundingClientRect().left))).size);
  if (w >= 1024 && cols !== 3) problems.push(`${where}: ${cols} package columns, want 3`);
  if (w < 720 && cols !== 1) problems.push(`${where}: ${cols} package columns, want 1`);
});
// Plugin-only pages take the page name as the h1.
for (const [id, name] of [['jobs', 'Jobs'], ['employers', 'Employers']]) {
  checks[id] = async (page, where) => {
    const h = (await page.locator('h1').allInnerTexts()).map((x) => x.trim());
    if (h.length !== 1 || h[0] !== name) problems.push(`${where}: h1 is ${JSON.stringify(h)}, want "${name}"`);
  };
}
// Header and footer of a jobs site (menu items from the kit): the utility strip, the Post a job button, the footer columns.
const chrome = async (page, where, w) => {
  const r = await page.evaluate(() => ({
    util: [...document.querySelectorAll('.hin-jutil a')].map((a) => a.textContent.trim()),
    cta: (document.querySelector('.hin-header__cta') || {}).textContent,
    navPost: !!document.querySelector('.hin-nav a[href="/post-a-job"]'),
    cols: new Set([...document.querySelectorAll('.hin-footer__brand, .hin-footer__col')].map((e) => Math.round(e.getBoundingClientRect().left))).size,
  }));
  if (w >= 1024) {
    if (r.util.join('|') !== 'Job alerts|Pricing|Employers') problems.push(`${where}: header strip is ${JSON.stringify(r.util)}`);
    if (r.navPost) problems.push(`${where}: the main nav still has Post a job`);
  }
  if ((r.cta || '').trim() !== 'Post a job') problems.push(`${where}: header button is ${JSON.stringify(r.cta)}, want "Post a job"`);
  if (w === 1440 && r.cols !== 4) problems.push(`${where}: ${r.cols} footer columns, want 4`);
  if (w === 390 && r.cols !== 2) problems.push(`${where}: ${r.cols} footer columns, want 2`);
};
checks.home = async (page, where, w) => {
  await rowsOk(page, where, 1);
  const hero = await page.evaluate(() => {
    const f = document.querySelector('.hin-hero--jobs form');
    const i = f && f.querySelector('input[name="q"]');
    const s = f && f.querySelector('select[name="f2"]');
    const tops = f ? [i, s, f.querySelector('button')].map((e) => e && e.getBoundingClientRect().top) : [];
    return f ? { method: f.method, action: new URL(f.action).pathname, labelled: !!(i && i.labels && i.labels.length), where: !!(s && s.labels && s.labels.length), btn: f.querySelector('button').getBoundingClientRect().height, tops } : null;
  });
  if (!hero) problems.push(`${where}: no jobs search hero`);
  else if (hero.method !== 'get' || hero.action !== '/jobs' || !hero.labelled || !hero.where || hero.btn < 44) problems.push(`${where}: jobs search hero is ${JSON.stringify(hero)}`);
  else if (w >= 720 && Math.max(...hero.tops) - Math.min(...hero.tops) > 4) problems.push(`${where}: hero controls are not in one row (tops ${hero.tops.join(', ')})`);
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
  await chrome(page, where, w);
  if (checks[id]) await checks[id](page, where, w, mode);
}

// ---- apply form (core v1.5.9 fills .Forms on entity pages) ------------------------------------
// --apply: an open on-site job shows #hin-apply with the form, the 180-day notice, the Apply card (desktop) and
// the Apply bar (phones) once the site has the kit's listing-enquiry form. The dev seed cannot create a form,
// so it is inserted into the dev database for this run and deleted afterwards when this run added it.
function psqlBin() {
  const which = spawnSync('sh', ['-c', 'command -v psql'], { encoding: 'utf8' }).stdout.trim();
  if (which) return which;
  const dirs = existsSync('/usr/lib/postgresql') ? readdirSync('/usr/lib/postgresql').sort((a, b) => a.localeCompare(b, undefined, { numeric: true })) : [];
  if (!dirs.length) throw new Error('no psql (add it to PATH)');
  return `/usr/lib/postgresql/${dirs[dirs.length - 1]}/bin/psql`;
}

function connection() {
  if (process.env.DATABASE_URL) return [process.env.DATABASE_URL];
  const port = new URL(BASE).port;
  const sites = readdirSync('/tmp').filter((d) => d.startsWith('hm-theme-site.')).map((d) => `/tmp/${d}`)
    .filter((d) => existsSync(`${d}/pg/postmaster.pid`))
    .sort((a, b) => statSync(`${b}/pg/postmaster.pid`).mtimeMs - statSync(`${a}/pg/postmaster.pid`).mtimeMs);
  const own = sites.find((d) => existsSync(`${d}/server.log`) && readFileSync(`${d}/server.log`, 'utf8').includes(`addr=127.0.0.1:${port}`));
  const dir = own || sites[0];
  if (!dir) throw new Error('no running dev site under /tmp/hm-theme-site.* (set DATABASE_URL)');
  const lines = readFileSync(`${dir}/pg/postmaster.pid`, 'utf8').split('\n');
  return ['-h', lines[4], '-p', lines[3], '-U', 'hatamoto', 'site'];
}

function sql(q) {
  const r = spawnSync(psqlBin(), [...connection(), '-qtAX', '-v', 'ON_ERROR_STOP=1', '-c', q], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`psql: ${r.stderr.trim()}`);
  return r.stdout.trim();
}

// the kit's listing-enquiry form: same field names and types, retention 180 days
const applyFields = [
  { id: 'name', type: 'text', label: 'Name', name: 'name', required: true, position: 0 },
  { id: 'email', type: 'email', label: 'Email', name: 'email', required: true, position: 1 },
  { id: 'phone', type: 'phone', label: 'Phone', name: 'phone', required: false, position: 2 },
  { id: 'cv', type: 'file', label: 'CV', name: 'cv', required: true, validation: { accept: ['pdf', 'docx'], max_mb: 10 }, position: 3 },
  { id: 'profile_url', type: 'url', label: 'Profile link', name: 'profile_url', required: false, position: 4 },
  { id: 'note', type: 'textarea', label: 'Note', name: 'note', required: false, position: 5 },
  { id: 'right_to_work', type: 'select', label: 'Right to work', name: 'right_to_work', required: true, position: 6,
    options: [{ label: 'Yes', value: 'yes' }, { label: 'I would need sponsorship', value: 'sponsorship' }, { label: 'Not sure', value: 'unsure' }] },
  { id: 'consent', type: 'consent', label: 'I agree to share this application with the employer named on this job, kept for 180 days', name: 'consent', required: true, link: '/candidate-privacy', position: 7 },
];

async function checkApply() {
  let inserted = false;
  if (sql(`select count(*) from hatamoto_forms where slug = 'listing-enquiry'`) === '0') {
    const fields = JSON.stringify(applyFields).replace(/'/g, "''");
    sql(`insert into hatamoto_forms (name, slug, fields, settings) values ('Job application', 'listing-enquiry', '${fields}'::jsonb, '{"store_submissions": true, "retention_days": 180, "success_message": "Thank you. Your application has been sent."}'::jsonb)`);
    inserted = true;
  }
  try {
    for (const w of [1440, 390]) {
      const where = `apply ${w}`;
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
      // ?v=1 is a new query string: it skips the page cache, so the form just inserted shows.
      const page = await open(ctx, where, { path: `${JOB}${JOB.includes('?') ? '&' : '?'}v=1`, status: 200 });
      await jobPage(true, 'on_site')(page, where, w);
      if ((await page.locator('#hin-apply form').count()) < 1) problems.push(`${where}: no <form> in #hin-apply`);
      if ((await page.locator('#hin-apply input[type="file"]').count()) < 1) problems.push(`${where}: no file field in #hin-apply`);
      const notice = page.locator('#hin-apply .hin-jnotice');
      if (!(await notice.count()) || !(await notice.first().isVisible()) || !/We keep it for 180 days/.test(await notice.first().innerText())) problems.push(`${where}: the 180-day notice is missing or hidden`);
      if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) problems.push(`${where}: horizontal overflow`);
      await page.screenshot({ path: `${OUT}/apply-${w}.png`, fullPage: true });
      console.log('ok  ', where);
      await ctx.close();
    }
  } finally {
    if (inserted) sql(`delete from hatamoto_forms where slug = 'listing-enquiry'`);
  }
  await browser.close();
  if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
  console.log('shoot-jobs apply: OK');
}

if (process.argv.includes('--apply')) { await checkApply(); process.exit(0); }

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
