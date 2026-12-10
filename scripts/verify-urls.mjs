// Usage: node scripts/verify-urls.mjs <original-dir-or-json-dir>
// Compares every project URL and all socials against the original files. Exit 1 on any difference.
import fs from 'node:fs';
import path from 'node:path';
const orig = process.argv[2];
if (!orig) { console.error('usage: node scripts/verify-urls.mjs <dir-with-original-projects.json-and-socials.json>'); process.exit(2); }
const load = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const cur = 'data';
let bad = 0;
const flat = (o, pre = '') => Object.entries(o).flatMap(([k, v]) => v && typeof v === 'object' ? flat(v, pre + k + '.') : [[pre + k, v]]);
for (const f of ['projects.json', 'socials.json']) {
  const a = flat(load(path.join(orig, f))), b = new Map(flat(load(path.join(cur, f))));
  let n = 0;
  for (const [k, v] of a) { n++; if (b.get(k) !== v) { bad++; console.error(`DIFF ${f} ${k}\n  orig: ${v}\n  now:  ${b.get(k)}`); } }
  if (b.size !== a.length) { bad++; console.error(`${f}: field count ${a.length} -> ${b.size}`); }
  console.log(`${f}: ${n} fields compared`);
}
console.log(bad ? `FAIL (${bad})` : 'OK — all project URLs and socials identical to original');
process.exit(bad ? 1 : 0);
