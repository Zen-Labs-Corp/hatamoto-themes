// Dev only. Proves the club stylesheets cannot reach a studio page: every selector of
// assets/css/kasumi-{club,fixtures,members}.css is looked up on every "shots" page of a seed
// at 1440 and 390 wide, and none may match an element.
// Usage: node themes/kasumi/dev/check-club-scope.mjs <base> <studio seed.json>
// Run the studio site first: scripts/dev-site.sh studio themes/kasumi --serve
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const [base, seedPath] = process.argv.slice(2);
if (!base || !seedPath) { console.error('usage: check-club-scope.mjs <base> <seed.json>'); process.exit(64); }
const BASE = base.replace(/\/$/, '');
const shots = JSON.parse(readFileSync(seedPath, 'utf8')).shots || [];

// every selector of every style rule, descending into @media and @supports
function selectors(css) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const out = [];
  const walk = (s) => {
    let i = 0;
    while (i < s.length) {
      const open = s.indexOf('{', i);
      if (open < 0) break;
      const head = s.slice(i, open).trim();
      let depth = 1, j = open + 1;
      while (j < s.length && depth) { if (s[j] === '{') depth++; else if (s[j] === '}') depth--; j++; }
      const body = s.slice(open + 1, j - 1);
      if (head.startsWith('@')) { if (/^@(media|supports)/.test(head)) walk(body); }
      else out.push(...splitList(head));
      i = j;
    }
  };
  walk(css);
  return out;
}
function splitList(list) {
  const parts = []; let depth = 0, cur = '';
  for (const ch of list) {
    if ('([' .includes(ch)) depth++; else if (')]'.includes(ch)) depth--;
    if (ch === ',' && !depth) { parts.push(cur.trim()); cur = ''; } else cur += ch;
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}
const strip = (sel) => sel.replace(/::?[a-z-]+(?=[\s,>+~.#[:]|$)/gi, (m) => (/^::|^:(hover|focus|focus-visible|active|checked|empty|first-line|first-letter|before|after)$/i.test(m) ? '' : m)).replace(/\s+$/, '').replace(/([>+~])\s*$/, '$1 *');

const all = new Set();
for (const f of ['club', 'fixtures', 'members']) {
  for (const s of selectors(readFileSync(new URL(`../assets/css/kasumi-${f}.css`, import.meta.url), 'utf8'))) all.add(strip(s) || '*');
}
const list = [...all];
console.log(`${list.length} selectors, ${shots.length} pages`);

const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const problems = [];
for (const w of [1440, 390]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
  const page = await ctx.newPage();
  for (const shot of shots) {
    await page.goto(BASE + shot.path, { waitUntil: 'networkidle' });
    const hits = await page.evaluate((sels) => sels.filter((s) => { try { return document.querySelectorAll(s).length > 0; } catch { return false; } }), list);
    for (const s of hits) problems.push(`${shot.path} @${w}: matches ${s}`);
  }
  await ctx.close();
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('no club selector matches a studio page');
