// Static regression checks (no server): star border contrast, 24px link targets,
// and the script that makes the scrolling plan table keyboard reachable.
import { readFileSync, existsSync } from 'node:fs';
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const css = read('../assets/css/kyouka-suigetsu.css'), conf = read('../assets/css/kyouka-suigetsu-conference.css');
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
const lum = (c) => { const f = (v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); const [r, g, b] = c.map(f); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const dark = css.match(/:root\[data-theme="dark"\]\s*\{([^}]*)\}/)[1];
const tok = (block, n) => hex(block.match(new RegExp(`--${n}:\\s*(#[0-9a-fA-F]{6})`))[1]);
const light = css.match(/:root\s*\{([^}]*)\}/)[1];
let fail = 0;
const check = (w, ok, d = '') => { if (!ok) fail++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${w} ${d}`); };

// 3b: the border the star toggle really gets, against its surface
const star = conf.split('\n').find((l) => l.startsWith('.hm-section--agenda_grid [aria-pressed] {'));
const edge = star.match(/border:\s*1px solid var\(--ks-(\w+)\)/)[1];
for (const [n, b] of [['light', light], ['dark', dark]]) {
  const r = ratio(tok(b, `ks-${edge}`), tok(b, 'ks-surface'));
  check(`star toggle border (--ks-${edge}) ${n}`, r >= 3, r.toFixed(2));
}
// 3c: link targets
check('agenda list links are inline-block with block padding', /agenda_grid \.agenda-list a\s*\{[^}]*display:\s*inline-block[^}]*padding-block/.test(conf));
check('footer links are inline-block with block padding', /\.ks-footer a:not\(\.ks-footer__status\)\s*\{[^}]*display:\s*inline-block[^}]*padding-block/.test(css));
// the status link keeps its flex display, or its ::before dot has no size
const rule = (sel) => (css.match(new RegExp('^' + sel.replace(/[.[\]()*:]/g, '\\$&') + '\\s*\\{([^}]*)\\}', 'm')) || [, ''])[1];
const statusWins = css.split('\n').filter((l) => /^\.ks-footer a[^{]*\{[^}]*display:\s*inline-block/.test(l)).every((l) => /:not\(\.ks-footer__status\)/.test(l));
check('footer status dot: no inline-block rule reaches .ks-footer__status', statusWins && /display:\s*inline-flex/.test(rule('.ks-footer__status')));
check('footer nav ul sets row-gap only (column gap stays from .ks-footer__links)', /\.ks-footer__nav ul\s*\{[^}]*\srow-gap:/.test(css) && !/\.ks-footer__nav ul\s*\{[^}]*[; {]gap:/.test(css));
// 3a: the compare table script
const base = read('../layouts/base.html');
check('base.html loads kyouka-suigetsu-ui.js with defer', /kyouka-suigetsu-ui\.js"\s+defer/.test(base));
const js = existsSync(new URL('../assets/js/kyouka-suigetsu-ui.js', import.meta.url)) ? read('../assets/js/kyouka-suigetsu-ui.js') : '';
check('ui script makes .hm-pricing__matrix a focusable named region', /hm-pricing__matrix/.test(js) && /tabIndex = 0/.test(js) && /aria-labelledby/.test(js) && /scrollWidth > b\.clientWidth/.test(js));
process.exit(fail ? 1 : 0);
