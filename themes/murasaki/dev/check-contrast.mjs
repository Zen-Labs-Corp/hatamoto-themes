// Reads the dark block of murasaki.css and checks, for sample owner primaries:
//   black button text on the lightened primary >= 4.5 (1a)
//   --mu-primary-text on the dark page and on --mu-snow >= 4.5 (1c, project client label)
import { readFileSync } from 'node:fs';
const css = readFileSync(new URL('../assets/css/murasaki.css', import.meta.url), 'utf8');
const block = css.match(/:root\[data-theme="dark"\]\s*\{([^}]*)\}/)[1];
const prop = (n) => block.match(new RegExp(`--${n}:\\s*([^;]+);`))[1].trim();
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
const lum = (c) => { const f = (v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); const [r, g, b] = c.map(f); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const mix = (a, p, b = [1, 1, 1]) => a.map((v, i) => v * p + b[i] * (1 - p));
const bg = hex(prop('hm-bg')), snow = hex(prop('mu-snow'));
const primaryPct = +prop('mu-primary').match(/var\(--hm-primary\)\s+(\d+)%/)[1] / 100;
const textDecl = prop('mu-primary-text');
const textPct = textDecl.startsWith('color-mix') ? +textDecl.match(/var\(--mu-primary\)\s+(\d+)%/)[1] / 100 : 1;
let fail = 0;
for (const p of ['#1f3a2c', '#2c4737', '#14213d', '#5a1f1f']) {
  const prim = mix(hex(p), primaryPct);
  const text = mix(prim, textPct);
  const rows = [['button text', ratio(hex('#000000'), prim)], ['primary-text on bg', ratio(text, bg)], ['primary-text on snow', ratio(text, snow)]];
  for (const [what, r] of rows) {
    const ok = r >= 4.5; if (!ok) fail++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${p} ${what}: ${r.toFixed(2)}`);
  }
}
process.exit(fail ? 1 : 0);
