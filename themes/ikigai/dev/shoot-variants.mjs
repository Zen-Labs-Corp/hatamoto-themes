// Dev only. Shoots the theme under every settings set in variants.json.
// Usage: node themes/ikigai/dev/shoot-variants.mjs <base> <outdir> [--lenient]
// Run the site first: scripts/dev-site.sh business themes/ikigai --serve
//
// For every set it writes the settings into the running site's Postgres, waits
// until the page shows them, then shoots 1440 and 390 wide (full page) and
// asserts: status, no console error, no failed asset, no remote request, no
// horizontal overflow at 390, the header layout and footer columns attributes,
// custom colours and fonts reaching the computed style, only the selected font
// files requested, AA contrast on buttons. Exit 1 lists every problem.
//
// --lenient turns the design checks that later parts of the theme implement
// (dark palette, transparent header, header call to action) into warnings.
//
// DATABASE_URL, if set, picks the database; else the dev site whose log shows
// the <base> port is found under /tmp/hm-theme-site.*.
import { createRequire } from 'node:module';
import { readFileSync, readdirSync, statSync, mkdirSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const LENIENT = process.argv.includes('--lenient');
const BASE = (args[0] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = args[1] || 'build/shots/ikigai-variants';
mkdirSync(OUT, { recursive: true });

const sets = JSON.parse(readFileSync(new URL('./variants.json', import.meta.url), 'utf8'));
const seedShots = JSON.parse(readFileSync(new URL('./seed.json', import.meta.url), 'utf8')).shots;
const PAGES = ['home', 'contact', 'archive', 'post-blocks', 'not-found'].map((n) => seedShots.find((s) => s.name === n));
const CTA = 'Book a first call';
const DARK_BG = '#0d1117';

// ---- database --------------------------------------------------------------------------------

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

const PSQL = psqlBin();
const CONN = connection();
function sql(q) {
  const r = spawnSync(PSQL, [...CONN, '-qtAX', '-v', 'ON_ERROR_STOP=1', '-c', q], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`psql: ${r.stderr.trim()}`);
  return r.stdout.trim();
}
const lit = (s) => `'${s.replace(/'/g, "''")}'`;

async function html(path = '/') {
  const r = await fetch(BASE + path);
  return r.text();
}

async function waitFor(what, test, ms = 30000) {
  const end = Date.now() + ms;
  for (;;) {
    if (await test()) return true;
    if (Date.now() > end) return false;
    await new Promise((r) => setTimeout(r, 500));
  }
}

// ---- checks ----------------------------------------------------------------------------------

const problems = [];
const fail = (where, msg) => problems.push(`${where}: ${msg}`);
const design = (where, msg) => (LENIENT ? console.log(`WARN ${where}: ${msg}`) : fail(where, msg));

const FONTS = { inter: 'Inter', roboto: 'Roboto', 'open-sans': 'Open Sans', lato: 'Lato', montserrat: 'Montserrat', poppins: 'Poppins', 'source-sans-3': 'Source Sans 3', nunito: 'Nunito', raleway: 'Raleway', 'work-sans': 'Work Sans', merriweather: 'Merriweather', 'playfair-display': 'Playfair Display', lora: 'Lora', 'libre-baskerville': 'Libre Baskerville', 'bodoni-moda': 'Bodoni Moda', 'instrument-sans': 'Instrument Sans' };
const first = (ff) => ff.split(',')[0].trim().replace(/^["']|["']$/g, '');

// The contact form fixture: the built-in contact_form section's markup (the seed has no form).
const FORM = `<section class="hm-section"><div class="hm-container hm-contact-form hm-contact-form--centered">
<div class="hm-contact-form__intro"><h2 class="hm-contact-form__heading">Tell us about your company</h2><p class="hm-contact-form__subheading">We reply within one working day.</p></div>
<p class="hm-form__error" role="alert">Something went wrong. Please check the fields and try again.</p>
<form class="hm-form" method="post" action="/forms/contact/submit">
<div class="hm-form__field hm-form__field--text"><label class="hm-form__label" for="fx-name">Name <abbr title="required">*</abbr></label><input id="fx-name" name="name" type="text" required></div>
<div class="hm-form__field hm-form__field--email"><label class="hm-form__label" for="fx-email">Email <abbr title="required">*</abbr></label><input id="fx-email" name="email" type="email" required></div>
<div class="hm-form__field hm-form__field--select"><label class="hm-form__label" for="fx-topic">Topic</label><select id="fx-topic" name="topic"><option value="">Choose one</option><option>Finance foundations</option><option>Operations review</option></select></div>
<div class="hm-form__field hm-form__field--textarea"><label class="hm-form__label" for="fx-msg">Message</label><textarea id="fx-msg" name="message" rows="5"></textarea></div>
<button class="hm-btn hm-form__submit" type="submit">Send</button></form></div></section>`;

async function inspect(page) {
  return page.evaluate(() => {
    const root = document.documentElement;
    const cs = getComputedStyle(root);
    const prop = (n) => cs.getPropertyValue(n).trim().toLowerCase();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const rgba = (c) => {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = '#000';
      ctx.fillStyle = c;
      ctx.fillRect(0, 0, 1, 1);
      const d = ctx.getImageData(0, 0, 1, 1).data;
      return [d[0], d[1], d[2], d[3] / 255];
    };
    const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    const buttons = [];
    for (const el of document.querySelectorAll('.hm-btn')) {
      const s = getComputedStyle(el);
      const bg = rgba(s.backgroundColor);
      if (bg[3] < 1 || !el.offsetParent) continue;
      const fg = rgba(s.color);
      const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
      buttons.push({ text: el.textContent.trim().slice(0, 30), ratio: (a + 0.05) / (b + 0.05) });
    }
    const header = document.querySelector('body > header, .ik-header');
    return {
      scrollWidth: root.scrollWidth,
      header: root.dataset.ikHeader,
      cols: root.dataset.ikCols,
      primary: prop('--hm-primary'),
      accent: prop('--hm-accent'),
      bg: prop('--hm-bg'),
      bodyFont: getComputedStyle(document.body).fontFamily,
      headingFont: getComputedStyle(document.querySelector('h1, h2') || document.body).fontFamily,
      headerPos: header ? getComputedStyle(header).position : '',
      headerText: header ? header.textContent : '',
      over: document.body.classList.contains('ik-over'),
      buttons,
    };
  });
}

// ---- run -------------------------------------------------------------------------------------

sql(`update hatamoto_site_config set phone = '+1 555 0100', theme_extra = coalesce(theme_extra, '{}'::jsonb) || ${lit(JSON.stringify({ headerCta: { text: CTA, url: '/contact' } }))}::jsonb`);
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });

try {
  for (const set of sets) {
    const s = set.settings;
    const wantHeader = s.header_layout || 'logo-left';
    const wantCols = String(s.footer_columns || 3);
    const wantMode = s.color_mode || 'light';
    const scheme = set.colorScheme || 'light';
    const wantDark = wantMode === 'dark' || (wantMode === 'auto' && scheme === 'dark');
    const wantFonts = new Set([s.font_heading, s.font_body].filter((f) => f && f !== 'system'));

    const want = [['mode', wantMode], ['header', wantHeader], ['cols', wantCols], ['width', s.container_width || 'normal'], ['radius', s.button_radius || 'soft'],
      ['density', s.density || 'comfortable'], ['font-h', s.font_heading || 'system'], ['font-b', s.font_body || 'system']];
    sql(`insert into hatamoto_theme_settings (theme, settings) values ('ikigai', ${lit(JSON.stringify(s))}::jsonb)
         on conflict (theme) do update set settings = excluded.settings, updated_at = now()`);
    const applied = await waitFor(set.name, async () => {
      const h = await html('/');
      return h.includes('ik-header__cta') && want.every(([k, v]) => h.includes(`data-ik-${k}="${v}"`)); // the call to action is written once, before the first set, and the site config cache may lag
    });
    if (!applied) { fail(set.name, 'settings were not applied within 30 s'); continue; }

    for (const w of [1440, 390]) {
      for (const shot of PAGES) {
        const where = `${set.name} ${shot.name} ${w}`;
        const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, javaScriptEnabled: set.js !== false, colorScheme: scheme });
        const page = await ctx.newPage();
        const fontIds = new Set();
        page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) fail(where, `console: ${m.text()}`); });
        page.on('pageerror', (e) => fail(where, e.message));
        page.on('request', (r) => {
          const u = new URL(r.url());
          if (!r.url().startsWith('data:') && u.host !== new URL(BASE).host) fail(where, `remote request ${r.url()}`);
          const m = u.pathname.match(/\/theme\/assets\/fonts\/([^/]+)\//);
          if (m) fontIds.add(m[1]);
        });
        page.on('response', (r) => { if (r.status() >= 400 && r.request().resourceType() !== 'document') fail(where, `${r.status()} ${r.url()}`); });
        const resp = await page.goto(BASE + shot.path, { waitUntil: 'networkidle' });
        const wantStatus = shot.status || 200;
        if (!resp || resp.status() !== wantStatus) fail(where, `status ${resp && resp.status()}, want ${wantStatus}`);

        const d = await inspect(page);
        if (w === 390 && d.scrollWidth > 391) fail(where, `horizontal overflow (scrollWidth ${d.scrollWidth})`);
        if (d.header !== wantHeader) fail(where, `data-ik-header ${d.header}, want ${wantHeader}`);
        if (d.cols !== wantCols) fail(where, `data-ik-cols ${d.cols}, want ${wantCols}`);
        for (const b of d.buttons) if (b.ratio < 4.5) fail(where, `button "${b.text}" contrast ${b.ratio.toFixed(2)} < 4.5`);
        for (const id of fontIds) if (!wantFonts.has(id)) fail(where, `font ${id} requested but not selected`);
        if (shot.name === 'home' && w === 1440) {
          for (const id of wantFonts) if (!fontIds.has(id)) fail(where, `selected font ${id} was never requested`);
        }
        for (const [key, prop] of [['color_primary', 'primary'], ['color_accent', 'accent']]) {
          if (s[key] && d[prop] !== s[key]) fail(where, `--hm-${prop} is ${d[prop]}, want ${s[key]}`);
        }
        for (const [key, got] of [['font_heading', d.headingFont], ['font_body', d.bodyFont]]) {
          const id = s[key] || 'system';
          if (id === 'system') { if (Object.values(FONTS).includes(first(got))) fail(where, `${key} system but computed ${got}`); }
          else if (first(got) !== FONTS[id]) fail(where, `${key} ${id} but computed ${got}`);
        }
        if (s.color_background && !wantDark && d.bg !== s.color_background) fail(where, `--hm-bg is ${d.bg}, want ${s.color_background}`);
        if (wantDark && d.bg !== DARK_BG) design(where, `--hm-bg is ${d.bg}, want ${DARK_BG} (dark)`);
        if (!wantDark && !s.color_background && d.bg !== '#ffffff') fail(where, `--hm-bg is ${d.bg}, want #ffffff`);
        if (wantHeader === 'transparent') {
          const over = shot.name === 'home';
          if (d.over !== over) design(where, `body.ik-over is ${d.over}, want ${over}`);
          if (over && d.headerPos !== 'absolute') design(where, `header position ${d.headerPos}, want absolute over the hero`);
          if (!over && d.headerPos === 'absolute') design(where, 'header is absolute without a first hero');
        }
        if (set.name === 'default' && shot.name === 'home' && w === 1440 && !d.headerText.includes(CTA)) design(where, `header shows no "${CTA}" call to action`);

        const file = `${OUT}/${set.name}-${shot.name}-${w}.png`;
        if (shot.name === 'contact') {
          await page.screenshot({ path: file, fullPage: true });
          if (set.js !== false) {
            await page.evaluate((markup) => { const t = document.createElement('div'); t.innerHTML = markup; (document.querySelector('main') || document.body).append(t.firstElementChild); }, FORM);
            await page.screenshot({ path: `${OUT}/${set.name}-contact-form-${w}.png`, fullPage: true });
            if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) fail(where, 'form fixture: horizontal overflow');
          }
        } else {
          await page.screenshot({ path: file, fullPage: true });
        }
        if (set.name === 'default' && shot.name === 'home') {
          if (w === 1440) {
            const summary = page.locator('details.ik-drop summary').first();
            if (await summary.count()) { await summary.click(); await page.screenshot({ path: `${OUT}/header-dropdown-1440.png` }); }
            else design(where, 'no details.ik-drop summary in the header');
          } else {
            const menu = page.locator('details.ik-menu summary').first();
            if (await menu.count()) { await menu.click(); await page.screenshot({ path: `${OUT}/mobile-menu-390.png` }); }
            else design(where, 'no details.ik-menu summary in the header');
            // a wide logo (400x40) must shrink inside the header, not push the menu toggle off-screen
            await page.evaluate(() => {
              const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="40"><rect width="400" height="40" fill="#2563eb"/></svg>';
              document.querySelector('.ik-header .ik-brand').innerHTML = `<img src="data:image/svg+xml,${encodeURIComponent(svg)}" alt="Wide logo" width="400" height="40">`;
            });
            await page.screenshot({ path: `${OUT}/wide-logo-390.png` });
            const wide = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, toggle: document.querySelector('.ik-menu summary')?.getBoundingClientRect().right ?? 0 }));
            if (wide.sw > 391 || wide.toggle > 390) fail(where, `wide logo: scrollWidth ${wide.sw}, menu toggle right edge ${wide.toggle}`);
          }
        }
        console.log('ok  ', where);
        await ctx.close();
      }
    }
  }
} finally {
  sql(`insert into hatamoto_theme_settings (theme, settings) values ('ikigai', '{}'::jsonb)
       on conflict (theme) do update set settings = excluded.settings, updated_at = now()`);
  await browser.close();
}
if (problems.length) { console.error([...new Set(problems)].join('\n')); process.exit(1); }
console.log('shoot-variants: OK');
