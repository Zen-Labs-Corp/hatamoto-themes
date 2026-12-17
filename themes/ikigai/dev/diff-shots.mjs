// Dev only. Compares two shot folders pixel by pixel (regression check).
// Usage: node themes/ikigai/dev/diff-shots.mjs <beforeDir> <afterDir> [--max 0.1]
// For every PNG in beforeDir: missing in afterDir or a different size fails;
// else the share of pixels with any channel off by more than 8 is printed and
// must stay at or below --max percent (default 0.1). Exit 1 on any failure.
import { createRequire } from 'node:module';
import { readdirSync, readFileSync, existsSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const argv = process.argv.slice(2);
const mi = argv.indexOf('--max');
const MAX = mi >= 0 ? Number(argv[mi + 1]) : 0.1;
const dirs = argv.filter((a, i) => !a.startsWith('--') && (mi < 0 || i !== mi + 1));
const [before, after] = dirs;
if (!before || !after || Number.isNaN(MAX)) {
  console.error('usage: diff-shots.mjs <beforeDir> <afterDir> [--max 0.1]');
  process.exit(2);
}

const url = (f) => `data:image/png;base64,${readFileSync(f).toString('base64')}`;
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const page = await browser.newPage();
const problems = [];

try {
  for (const name of readdirSync(before).filter((n) => n.endsWith('.png')).sort()) {
    if (!existsSync(`${after}/${name}`)) { problems.push(`${name}: missing in ${after}`); continue; }
    const r = await page.evaluate(async ([a, b]) => {
      const load = (s) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('decode')); i.src = s; });
      const [x, y] = [await load(a), await load(b)];
      if (x.width !== y.width || x.height !== y.height) return { size: `${x.width}x${x.height} vs ${y.width}x${y.height}` };
      const data = (img) => {
        const c = document.createElement('canvas');
        c.width = img.width;
        c.height = img.height;
        const g = c.getContext('2d', { willReadFrequently: true });
        g.drawImage(img, 0, 0);
        return g.getImageData(0, 0, c.width, c.height).data;
      };
      const [p, q] = [data(x), data(y)];
      let diff = 0;
      for (let i = 0; i < p.length; i += 4) {
        if (Math.abs(p[i] - q[i]) > 8 || Math.abs(p[i + 1] - q[i + 1]) > 8 || Math.abs(p[i + 2] - q[i + 2]) > 8 || Math.abs(p[i + 3] - q[i + 3]) > 8) diff++;
      }
      return { percent: (diff / (x.width * x.height)) * 100 };
    }, [url(`${before}/${name}`), url(`${after}/${name}`)]);
    if (r.size) { problems.push(`${name}: size ${r.size}`); continue; }
    console.log(name, r.percent.toFixed(3));
    if (r.percent > MAX) problems.push(`${name}: ${r.percent.toFixed(3)} % > ${MAX} %`);
  }
} finally {
  await browser.close();
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('diff-shots: OK');
