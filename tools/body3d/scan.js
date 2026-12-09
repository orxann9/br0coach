// Lists BodyParts3D element files that are muscles / bones (IS-A tree) with vertex and face counts.
// node scan.js <download dir>  →  <dir>/scan.json
const fs = require('fs'), path = require('path');
const D = process.argv[2], OBJ = path.join(D, 'isa', 'isa_BP3D_4.0_obj_99');
const rows = (f) => fs.readFileSync(path.join(D, f), 'utf8').trim().split(/\r?\n/).slice(1).map((l) => l.split('\t'));
const kids = {}; rows('isa_inclusion_relation_list.txt').forEach(([p, , c]) => { (kids[p] = kids[p] || []).push(c); });
const desc = (root) => { const s = new Set([root]), q = [root]; while (q.length) { const x = q.pop(); (kids[x] || []).forEach((c) => { if (!s.has(c)) { s.add(c); q.push(c); } }); } return s; };
const MUS = new Set([...desc('FMA5022'), ...desc('FMA10474'), ...desc('FMA85453')]), BONE = desc('FMA5018');
const ep = rows('isa_element_parts.txt'), cnt = {}; ep.forEach(([c]) => { cnt[c] = (cnt[c] || 0) + 1; });
const byFile = {}; ep.forEach(([c, n, f]) => { const o = byFile[f]; if (!o || cnt[c] < cnt[o.c]) byFile[f] = { c, n }; });
const out = [];
for (const f of fs.readdirSync(OBJ)) {
  const txt = fs.readFileSync(path.join(OBJ, f), 'utf8'), head = txt.slice(0, 900), id = f.replace('.obj', ''), bf = byFile[id] || {};
  const cid = (head.match(/Concept ID : (\S+)/) || [])[1] || bf.c, name = ((head.match(/English name : (.+)/) || [])[1] || bf.n || '').trim();
  const kind = MUS.has(cid) || MUS.has(bf.c) ? 'm' : BONE.has(cid) || BONE.has(bf.c) ? 'b' : /costal cartilage/i.test(name) ? 'c' : /^skin$/i.test(name) ? 's' : '';
  if (!kind) continue;
  const nv = (txt.match(/^v /gm) || []).length, nf = (txt.match(/^f /gm) || []).length;
  const b = head.match(/Bounds\(mm\): \(([^)]+)\)-\(([^)]+)\)/);
  out.push({ f: id, cid, name, kind, nv, nf, lo: b ? b[1].split(',').map(Number) : null, hi: b ? b[2].split(',').map(Number) : null });
}
fs.writeFileSync(path.join(D, 'scan.json'), JSON.stringify(out));
const sum = (k) => out.filter((o) => o.kind === k).reduce((a, o) => [a[0] + 1, a[1] + o.nv, a[2] + o.nf], [0, 0, 0]);
console.log('muscle', sum('m'), 'bone', sum('b'), 'cart', sum('c'), 'skin', sum('s'));
