import { readFileSync } from 'node:fs';
const css = readFileSync(new URL('../assets/css/omotenashi.css', import.meta.url), 'utf8');
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
const lum = (c) => { const f = (v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); const [r, g, b] = c.map(f); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const mix = (a, p, b) => a.map((v, i) => v * p + b[i] * (1 - p));
const decl = (n) => css.match(new RegExp(`--${n}:\\s*([^;]+);`))[1].trim();
const darkBlock = css.match(/:root\[data-theme="dark"\]\s*\{([^}]*)\}/)[1];
const mutePct = +decl('om-mute').match(/(\d+)%/)[1] / 100, tintPct = +decl('om-tint').match(/(\d+)%/)[1] / 100;
const rule = css.match(/::placeholder\s*\{([^}]*)\}/);
let fail = 0;
const check = (w, ok, d = '') => { if (!ok) fail++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${w} ${d}`); };
check('::placeholder rule uses --om-mute at full opacity', !!rule && /var\(--om-mute\)/.test(rule[1]) && /opacity:\s*1/.test(rule[1]));
const schemes = { light: [hex(decl('hm-bg')), hex(decl('hm-text'))], dark: [hex(darkBlock.match(/--hm-bg:\s*(#\w+)/)[1]), hex(darkBlock.match(/--hm-text:\s*(#\w+)/)[1])] };
for (const [n, [bg, ink]] of Object.entries(schemes)) {
  // the colour the page really gets: the rule's, else the browser's #757575
  const fg = rule && /var\(--om-mute\)/.test(rule[1]) ? mix(ink, mutePct, bg) : hex('#757575');
  const tint = mix(ink, tintPct, bg);
  check(`placeholder on page ${n}`, ratio(fg, bg) >= 4.5, ratio(fg, bg).toFixed(2));
  check(`placeholder on tint ${n}`, ratio(fg, tint) >= 4.5, ratio(fg, tint).toFixed(2));
}
process.exit(fail ? 1 : 0);
