// Dev only. Saves the HTML of every "shots" path of a seed, normalised, to diff a theme change before/after.
// Usage: node themes/yuugen/dev/html-snap.mjs <base> <seed.json> <outdir>
// Normalised: the base URL/port, the CSS bundle hash, UUIDs (fresh database each run), CSP nonces.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const [base, seedPath, out] = process.argv.slice(2);
if (!base || !seedPath || !out) { console.error('usage: html-snap.mjs <base> <seed.json> <outdir>'); process.exit(64); }
mkdirSync(out, { recursive: true });
const b = base.replace(/\/$/, '');
const norm = (s) => s.replaceAll(b, 'BASE').replace(/127\.0\.0\.1:\d+/g, 'HOST')
  .replace(/theme\.[0-9a-f]+\.css/g, 'theme.HASH.css')
  .replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, 'UUID')
  .replace(/nonce="[^"]*"/g, 'nonce="N"');
for (const s of JSON.parse(readFileSync(seedPath, 'utf8')).shots || []) {
  const res = await fetch(b + s.path);
  writeFileSync(`${out}/${s.name}.html`, `<!-- ${res.status} -->\n` + norm(await res.text()));
}
