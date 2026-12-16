// Usage: node scripts/verify-urls.mjs <original-dir-or-json-dir>
// Verifies every ORIGINAL field (all project URLs, names, socials …) is unchanged. Additions (new projects/fields) are allowed and reported. Exit 1 on any changed/removed original value.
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
  const added = [...b.keys()].filter(k => !a.some(([x]) => x === k));
  console.log(`${f}: ${n} original fields compared, ${added.length} new fields added (allowed: additive only)`);
}
console.log(bad ? `FAIL (${bad})` : 'OK — all project URLs and socials unchanged from original');
process.exit(bad ? 1 : 0);
