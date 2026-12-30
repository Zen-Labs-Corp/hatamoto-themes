import { readdirSync, readFileSync, existsSync } from 'node:fs';
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const cssDir = new URL('../assets/css/', import.meta.url);
const files = Object.fromEntries(readdirSync(cssDir).filter((f) => f.endsWith('.css')).map((f) => [f, readFileSync(new URL(f, cssDir), 'utf8')]));
const main = files['ichi-go-ichi-e.css'], all = Object.values(files).join('\n');
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
const lum = (c) => { const f = (v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); const [r, g, b] = c.map(f); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const lightB = main.match(/:root\s*\{([^}]*)\}/)[1], darkB = main.match(/:root\[data-theme="dark"\]\s*\{([^}]*)\}/)[1];
const tok = (b, n) => { const m = b.match(new RegExp(`--${n}:\\s*(#[0-9a-fA-F]{6})`)) || lightB.match(new RegExp(`--${n}:\\s*(#[0-9a-fA-F]{6})`)); return m && hex(m[1]); };
let fail = 0;
const check = (w, ok, d = '') => { if (!ok) fail++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${w} ${d}`); };
const lines = all.split('\n');

// 4a: which token do control borders use, and does it contrast?
const ctl = lines.filter((l) => /(input|select|textarea|cart-buy__variants label|cart-opt__value|cart-buy__qty)/.test(l.split('{')[0]) && /border(-color)?:\s*(1px solid )?var\(--ig-(rule|edge)\)/.test(l) && !/::placeholder/.test(l) && !/border-(block|inline)/.test(l));
const used = new Set(ctl.map((l) => l.match(/border(?:-color)?:\s*(?:1px solid )?var\(--ig-(rule|edge)\)/)[1]));
check('control rules found', ctl.length >= 8, String(ctl.length));
check('no control border uses the --ig-rule hairline', !used.has('rule'), used.has('rule') ? ctl.filter((l) => /--ig-rule/.test(l)).map((l) => l.slice(0, 60)).join(' | ') : '');
const border = used.has('rule') ? 'ig-rule' : 'ig-edge';
for (const [n, b] of [['light', lightB], ['dark', darkB]])
  for (const bg of ['hm-bg', 'ig-paper-2', 'ig-paper-3']) { const r = ratio(tok(b, border), tok(b, bg)); check(`control border (--${border}) on ${bg} ${n}`, r >= 3, r.toFixed(2)); }

// 4b: placeholder
const ph = all.match(/\.ig-body ::placeholder\s*\{([^}]*)\}/);
check('global ::placeholder rule at full opacity', !!ph && /var\(--ig-ink-2\)/.test(ph[1]) && /opacity:\s*1/.test(ph[1]));
for (const [n, b] of [['light', lightB], ['dark', darkB]])
  for (const bg of ['hm-bg', 'ig-paper-2', 'ig-paper-3']) {
    const fg = ph ? tok(b, 'ig-ink-2') : hex('#757575');
    const r = ratio(fg, tok(b, bg)); check(`placeholder on ${bg} ${n}`, r >= 4.5, r.toFixed(2));
  }
// 4c: variant chips 44px
check('variant chips have min-block-size 44px', lines.some((l) => /cart-buy__variants label\s*\{/.test(l) && /min-block-size:\s*44px/.test(l)));
// 4d: current index link is not colour only
check('.ig-index current link is underlined, not faux-bold, and has no hover border', lines.some((l) => /\.ig-index a\[aria-current="page"\]\s*\{/.test(l) && !/font-weight/.test(l) && /text-decoration:\s*underline/.test(l)) && lines.some((l) => /\.ig-index a\[aria-current="page"\]:hover\s*\{[^}]*border-bottom-color:\s*transparent/.test(l)));
// 4e: gallery focusable only when it scrolls
check('single-product.html keeps tabindex=0 on the gallery (JS-off keyboard access)', /ig-gallery[^>]*tabindex="0"/.test(read('../layouts/single-product.html')));
const js = existsSync(new URL('../assets/js/ichi-go-ichi-e-gallery.js', import.meta.url)) ? read('../assets/js/ichi-go-ichi-e-gallery.js') : '';
check('gallery script removes tabindex while it fits', /scrollWidth > g\.clientWidth/.test(js) && /removeAttribute\('tabindex'\)/.test(js) && /ichi-go-ichi-e-gallery\.js" defer/.test(read('../layouts/base.html')));
// 4f: focus clears the sticky header and the buy bar
check('no root scroll-padding (it makes focus in sticky chrome scroll the page)', !/^html[^{]*\{[^}]*scroll-padding/m.test(all));
check('main targets and focus get scroll-margin-top, buy bar excluded', /main \[id\],[^{]*main :focus:not\(\.ig-product__buy \*\)\s*\{[^}]*scroll-margin-top/.test(all));
process.exit(fail ? 1 : 0);
