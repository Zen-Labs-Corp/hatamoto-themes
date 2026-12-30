import { readdirSync, readFileSync } from 'node:fs';
const dir = new URL('../assets/css/', import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith('.css'));
const src = Object.fromEntries(files.map((f) => [f, readFileSync(new URL(f, dir), 'utf8')]));
const base = src['hinata.css'];
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
const lum = (c) => { const f = (v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); const [r, g, b] = c.map(f); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const mix = (a, p, b) => a.map((v, i) => v * p + b[i] * (1 - p));
const block = (css, sel) => css.match(new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*\\{([^}]*)\\}'))[1];
const decls = (b) => Object.fromEntries([...b.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
const light = block(base, ':root'), dark = block(base, ':root[data-theme="dark"]');
const dl = decls(light), dd = { ...dl, ...decls(dark) };
// resolves a custom property through var() aliases to a colour
const color = (d) => function get(n) { const x = d[n]; const m = x && x.match(/^var\(--([\w-]+)\)$/); return m ? get(m[1]) : x; };
const L = (n) => hex(color(dl)(n)), D = (n) => hex(color(dd)(n));
let fail = 0;
const check = (what, ok, detail = '') => { if (!ok) fail++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what} ${detail}`); };
const rule = (css, re) => (css.match(re) || [])[0] || '';

// 2i skip link: the colours the rule really paints, and they must contrast
const skip = rule(base, /\.hin-body \.hm-skip\s*\{[^}]*\}/);
const skipBg = (skip.match(/background:\s*var\(--hin-(\w[\w-]*)\)/) || [])[1];
const skipFg = (skip.match(/(?<![-\w])color:\s*var\(--hin-(\w[\w-]*)\)/) || [])[1];
check('skip link rule sets background and colour', !!(skipBg && skipFg));
if (skipBg && skipFg) {
  const r1 = ratio(L(`hin-${skipBg}`), L(`hin-${skipFg}`));
  const r2 = ratio(D(`hin-${skipBg}`), D(`hin-${skipFg}`));
  check('skip link light', r1 >= 4.5, r1.toFixed(2)); check('skip link dark', r2 >= 4.5, r2.toFixed(2));
} else {
  // old code: nothing sets them, the link colour (accent) lands on the core ink background
  const r = ratio(L('hm-primary'), L('hm-text'));
  check('skip link (accent on ink, no rule)', false, r.toFixed(2));
}

// 2d placeholder
check('::placeholder uses muted at full opacity', /::placeholder\s*\{[^}]*var\(--hin-muted\)[^}]*opacity:\s*1/.test(base));
for (const [n, g] of [['light', L], ['dark', D]])
  for (const bg of ['hin-paper-2', 'hin-card', 'hin-paper']) { const r = ratio(g('hin-muted'), g(bg)); check(`muted on ${bg} ${n}`, r >= 4.5, r.toFixed(2)); }

// 2a pills on the soft accent: ink, for the default and a few owner primaries
const place = src['hinata-place.css'];
const pills = place.split('\n').filter((l) => /background: var\(--hin-accent-soft\)/.test(l) && /(hin-row__status|lst-tone-|lst-dash-state)/.test(l));
check('three soft-accent pill rules found', pills.length === 3, String(pills.length));
for (const l of pills) check(`pill rule sets ink: ${l.slice(0, 50).trim()}`, /color: var\(--hin-ink\)/.test(l));
for (const p of ['#1e4b3b', '#2d6a4f', '#0b5cab']) {
  const soft = mix(hex(p), 0.18, [1, 1, 1]);
  const r2 = ratio(L('hin-ink'), soft);
  check(`ink on soft pill ${p} light`, r2 >= 4.5, r2.toFixed(2));
  const dsoft = mix(hex(p), 0.25, D('hin-paper')); const r3 = ratio(D('hin-ink'), dsoft);
  check(`ink on soft pill ${p} dark`, r3 >= 4.5, r3.toFixed(2));
}
{ const soft = mix(hex('#1e4b3b'), 0.18, [1, 1, 1]); const r = ratio(L('hin-muted'), soft); console.log(`info old pill (muted on soft): ${r.toFixed(2)}`); }

// 2c form control borders: no input/select/textarea rule may use the rule-2 hairline for its border
const bad = [];
for (const [f, css] of Object.entries(src))
  for (const l of css.split('\n')) {
    const sel = l.split('{')[0];
    if (/(input|select|textarea)/.test(sel) && !/(label|__check)/.test(sel) && /(?<![\w-])border:\s*[\d.]+px solid var\(--hin-rule-2\)/.test(l) && /min-height:\s*(44|48)px/.test(l)) bad.push(`${f}: ${sel.trim().slice(0, 70)}`);
  }
check('no form control border uses --hin-rule-2', bad.length === 0, bad.length ? `\n  ${bad.join('\n  ')}` : '');
for (const [n, g] of [['light', L], ['dark', D]])
  for (const bg of ['hin-card', 'hin-paper-2', 'hin-paper']) { const r = ratio(g('hin-muted'), g(bg)); check(`control border (muted) on ${bg} ${n}`, r >= 3, r.toFixed(2)); }
process.exit(fail ? 1 : 0);
