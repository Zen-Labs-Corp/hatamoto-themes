// Dev only. Compares two shot folders: same file names, sha256 first, then a pixel count in headless Chrome.
// Usage: node themes/omotenashi/dev/shot-diff.mjs <before-dir> <after-dir> [--tolerance N]
import { createRequire } from 'node:module';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const args = process.argv.slice(2);
const ti = args.indexOf('--tolerance');
const tolerance = ti >= 0 ? Number(args.splice(ti, 2)[1]) : 0;
const [A, B] = args;
if (!A || !B) { console.error('usage: shot-diff.mjs <before-dir> <after-dir> [--tolerance N]'); process.exit(64); }

const walk = (root, dir = '') => readdirSync(join(root, dir)).flatMap((n) => {
  const rel = join(dir, n);
  return statSync(join(root, rel)).isDirectory() ? walk(root, rel) : rel.endsWith('.png') ? [rel] : [];
});
const sha = (f) => createHash('sha256').update(readFileSync(f)).digest('hex');
const as = new Set(walk(A)), bs = new Set(walk(B));
const problems = [];
for (const f of as) if (!bs.has(f)) problems.push(`missing in after: ${f}`);
for (const f of bs) if (!as.has(f)) problems.push(`extra in after: ${f}`);

const common = [...as].filter((f) => bs.has(f));
const changed = common.filter((f) => sha(join(A, f)) !== sha(join(B, f)));
const diffs = [];
if (changed.length) {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  for (const f of changed) {
    const url = (d) => 'data:image/png;base64,' + readFileSync(join(d, f)).toString('base64');
    const n = await page.evaluate(async ([ua, ub]) => {
      const load = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
      const [a, b] = await Promise.all([load(ua), load(ub)]);
      if (a.width !== b.width || a.height !== b.height) return -1;
      const px = (i) => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, i.width, i.height).data; };
      const da = px(a), db = px(b);
      let k = 0;
      for (let p = 0; p < da.length; p += 4) if (da[p] !== db[p] || da[p + 1] !== db[p + 1] || da[p + 2] !== db[p + 2] || da[p + 3] !== db[p + 3]) k++;
      return k;
    }, [url(A), url(B)]);
    diffs.push([f, n]);
  }
  await browser.close();
}
let bad = problems.length > 0;
for (const p of problems) console.log(p);
for (const [f, n] of diffs) {
  console.log(`${f} ${n < 0 ? 'size mismatch' : n}`);
  if (n < 0 || n > tolerance) bad = true;
}
console.log(`${common.length} compared, ${diffs.filter(([, n]) => n !== 0).length} differing, ${problems.length} missing/extra`);
process.exit(bad ? 1 : 0);
