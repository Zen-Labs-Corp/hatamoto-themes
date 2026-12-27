// Dev only. Shoots the club pages: the team and venue layouts, their archives, and the Fixtures and
// Members plugin markup (dev/fixtures-fixture.html, dev/members-fixture.html) injected into seed pages.
// The match page (/matches/<slug>, only when the seed has a match entry) and the sponsor strips are
// checked too: kick-off text, one text sponsor link, no sponsor name twice in a strip.
// Usage: node themes/kasumi/dev/shoot-club.mjs <base> <seed.json> <outdir>
// Run the site first: DEV_SITE_SEED=themes/kasumi/dev/club-seed.json scripts/dev-site.sh club themes/kasumi --serve
// Light and dark, 1440 and 390 wide: <outdir>/<name>-<width>-<light|dark>.png. Fails on a console error,
// a wrong status, horizontal overflow at 390, a W/D/L outcome without its letter, standings at 390 without
// the W D L columns, a page without exactly one h1, a team page without exactly one SportsTeam node of
// its own (outside the head; core's head nodes are reported, not counted) or with one more in the head,
// and an injected section whose first link draws no focus ring.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const seed = JSON.parse(readFileSync(process.argv[3] || 'themes/kasumi/dev/club-seed.json', 'utf8'));
const OUT = process.argv[4] || 'build/shots/kasumi-club';
mkdirSync(OUT, { recursive: true });
const fixtures = { fx: readFileSync(new URL('./fixtures-fixture.html', import.meta.url), 'utf8'), mb: readFileSync(new URL('./members-fixture.html', import.meta.url), 'utf8') };
const team = seed.entries.team[0].slug;
const venue = seed.entries.venue[0].slug;
const BODY = 'main .hm-section--content';
// id: [path, file, template id, host selector, insert mode ('append' inside the host, 'outer' replaces it,
// 'inner' replaces its content, 'after' puts the template after it); no template: a plain page]
const hosts = {
  'home-next': ['/', 'fx', 'next-match', 'main .hm-section', 'after'],
  'home-next-empty': ['/', 'fx', 'next-match-empty', 'main .hm-section', 'after'],
  'home-signup': ['/', 'mb', 'signup', 'main .hm-section', 'after'],
  fixtures: ['/fixtures', 'fx', 'fixtures', BODY, 'outer'],
  results: ['/results', 'fx', 'results', BODY, 'outer'],
  tables: ['/tables', 'fx', 'standings', BODY, 'outer'],
  team: [`/teams/${team}`, 'fx', 'team', '.km-team__fx', 'inner'],
  'team-empty': [`/teams/${team}`, 'fx', 'team-empty', '.km-team__fx', 'inner'],
  pricing: ['/subscribe', 'mb', 'pricing', BODY, 'outer'],
  account: ['/account', 'mb', 'account', BODY, 'outer'],
  welcome: ['/welcome', 'mb', 'welcome', BODY, 'outer'],
  signin: ['/signin', 'mb', 'signin', BODY, 'outer'],
  teams: ['/teams'],
  venues: ['/venues'],
  venue: [`/venues/${venue}`],
  schedule: ['/schedule'],
  'team-plain': [`/teams/${team}`],
  sponsors: ['/sponsors'],
};
const match = seed.entries.match?.[0]?.slug;
if (match) {
  hosts.match = [`/matches/${match}`, 'fx', 'match', '.km-match__fx', 'inner'];
  hosts['match-off'] = [`/matches/${match}`, 'fx', 'match-off', '.km-match__fx', 'inner'];
  hosts['match-plain'] = [`/matches/${match}`];
}
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const problems = [];

for (const mode of ['light', 'dark']) {
  for (const w of [1440, 390]) {
    for (const [id, [path, file, tid, sel, insert]] of Object.entries(hosts)) {
      const where = `${id} ${mode} ${w}`;
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: mode });
      if (mode === 'dark') await ctx.addInitScript(() => localStorage.setItem('hm-theme', 'dark'));
      const page = await ctx.newPage();
      page.on('console', (m) => { if (m.type() === 'error') problems.push(`${where}: console: ${m.text()}`); });
      page.on('pageerror', (e) => problems.push(`${where}: ${e.message}`));
      const resp = await page.goto(BASE + path, { waitUntil: 'networkidle' });
      if (!resp || resp.status() !== 200) problems.push(`${where}: status ${resp && resp.status()}`);
      if (tid) {
        const done = await page.evaluate(([html, tid, host, insert]) => {
          const t = new DOMParser().parseFromString(html, 'text/html').getElementById(tid);
          const el = document.querySelector(host);
          if (!t || !el) return false;
          if (insert === 'append') el.insertAdjacentHTML('beforeend', t.innerHTML);
          else if (insert === 'after') el.insertAdjacentHTML('afterend', t.innerHTML);
          else if (insert === 'outer') el.outerHTML = t.innerHTML;
          else el.innerHTML = t.innerHTML;
          return true;
        }, [fixtures[file], tid, sel, insert]);
        if (!done) problems.push(`${where}: template ${tid} or host ${sel} not found`);
      }
      await page.evaluate(() => document.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; }));
      await page.waitForLoadState('networkidle');
      const h1 = await page.evaluate(() => document.querySelectorAll('h1').length);
      if (h1 !== 1) problems.push(`${where}: ${h1} h1`);
      if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) problems.push(`${where}: horizontal overflow`);
      const letters = await page.evaluate(() => [...document.querySelectorAll('.fx-outcome, .km-result__o')].map((e) => e.textContent.trim()));
      for (const t of letters) if (!/^[WDL]$/.test(t)) problems.push(`${where}: outcome cell reads "${t}"`);
      if (id === 'tables' && w === 390) {
        const vis = await page.evaluate(() => Object.fromEntries(['W', 'D', 'L', 'F', 'A'].map((k) => [k, [...document.querySelectorAll('.fx-standings thead abbr')].some((a) => a.textContent === k && a.closest('th').offsetParent !== null)])));
        for (const k of ['W', 'D', 'L']) if (!vis[k]) problems.push(`${where}: standings column ${k} hidden`);
        console.log(`${where}: standings columns shown`, JSON.stringify(vis));
      }
      if (id === 'fixtures' || id === 'results') {
        // a loss letter reads like a win or draw letter, and (phone) a date takes at most two lines
        const m = await page.evaluate(() => {
          const col = (sel) => [...new Set([...document.querySelectorAll(sel)].map((e) => getComputedStyle(e).color + getComputedStyle(e).fontWeight))];
          const lines = [...document.querySelectorAll('.fx-table td time')].map((t) => Math.round(t.getBoundingClientRect().height / parseFloat(getComputedStyle(t).lineHeight || 0) || 1));
          return { win: col('.fx-outcome.is-win'), loss: col('.fx-outcome.is-loss'), maxLines: Math.max(0, ...lines) };
        });
        if (m.loss.length && m.win.length && m.loss[0] !== m.win[0]) problems.push(`${where}: loss letter style ${m.loss} differs from win ${m.win}`);
        if (w === 390 && m.maxLines > 2) problems.push(`${where}: a date wraps over ${m.maxLines} lines`);
      }
      if (id.startsWith('match')) {
        const text = await page.evaluate(() => document.body.innerText);
        if (!text.includes('Sat 12 Dec 2026, 14:00')) problems.push(`${where}: kick-off "Sat 12 Dec 2026, 14:00" not on the page`);
        if (!text.toLowerCase().includes('county league 2')) problems.push(`${where}: competition missing`);
      }
      if ((id === 'sponsors' || path === '/') && seed.entries.team.some((t) => t.attributes.sponsor_name === 'Ferncliffe Fish Bar')) {
        const sp = await page.evaluate(() => {
          const link = [...document.querySelectorAll('.hm-logo-strip__item--text a[rel~="sponsored"]')].filter((a) => a.textContent.trim() === 'Ferncliffe Fish Bar');
          const dupes = [...document.querySelectorAll('.hm-logo-strip__track:not(.hm-logo-strip__track--clone)')].flatMap((tr) => {
            const names = [...tr.querySelectorAll('li')].map((li) => (li.textContent.trim() || li.querySelector('img')?.alt || '').toLowerCase());
            return names.filter((n, i) => n && names.indexOf(n) !== i);
          });
          return { links: link.length, dupes };
        });
        if (!sp.links) problems.push(`${where}: no text sponsor link for Ferncliffe Fish Bar`);
        if (sp.dupes.length) problems.push(`${where}: sponsor printed twice in a strip: ${sp.dupes}`);
      }
      if (id === 'team-empty') {
        // the plugin prints an empty .fx-team wrapper on a team with no matches: no aside, no extra column
        const aside = await page.evaluate(() => { const a = document.querySelector('.km-team__fx'); return { shown: !!a && getComputedStyle(a).display !== 'none', cols: getComputedStyle(document.querySelector('.km-cbody')).gridTemplateColumns.split(' ').length }; });
        if (aside.shown || aside.cols !== 1) problems.push(`${where}: empty fixtures wrapper still shows an aside (${JSON.stringify(aside)})`);
      }
      if (id.startsWith('team') && id !== 'teams') {
        const ld = await page.evaluate(() => [...document.querySelectorAll('script[type="application/ld+json"]')].flatMap((s) => {
          let j; try { j = JSON.parse(s.textContent); } catch { return [{ bad: true, head: !!s.closest('head') }]; }
          return (j['@graph'] || [j]).map((n) => ({ type: [].concat(n['@type']).join(','), head: !!s.closest('head') }));
        }));
        if (ld.some((n) => n.bad)) problems.push(`${where}: unparsable ld+json`);
        const own = ld.filter((n) => !n.head);
        if (own.length !== 1 || own[0].type !== 'SportsTeam') problems.push(`${where}: theme ld+json nodes ${JSON.stringify(own)}, want one SportsTeam`);
        if (ld.some((n) => n.head && /SportsTeam/.test(n.type))) problems.push(`${where}: core also prints a SportsTeam node`);
        if (mode === 'light' && w === 1440) console.log(`${where}: head ld+json`, JSON.stringify(ld.filter((n) => n.head).map((n) => n.type)));
      }
      if (tid) {
        // a keyboard press first, so focus() draws the :focus-visible ring
        await page.keyboard.press('Tab');
        const ring = await page.evaluate(() => {
          const el = document.querySelector('.fx a, .hm-mb a, .hm-mb button, .hm-mb input:not([type=hidden])');
          if (!el) return undefined; // text only (an empty variant): nothing to focus
          el.focus();
          const s = getComputedStyle(el);
          return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2;
        });
        if (ring === false) problems.push(`${where}: no focus ring`);
      }
      await page.screenshot({ path: `${OUT}/${id}-${w}-${mode}.png`, fullPage: true });
      console.log('ok  ', where);
      await ctx.close();
    }
  }
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
