// Minimal OBJ reader (v / f, polygons fanned), welds identical positions.
const fs = require('fs');
function readObj(file) {
  const txt = fs.readFileSync(file, 'utf8'), P = [], F = [], map = new Map(), idx = [];
  for (const line of txt.split('\n')) {
    if (line.startsWith('v ')) {
      const p = line.slice(2).trim().split(/\s+/).map(Number), key = p.map((x) => Math.round(x * 1000)).join(',');
      let i = map.get(key); if (i == null) { i = P.length / 3; P.push(p[0], p[1], p[2]); map.set(key, i); } idx.push(i);
    } else if (line.startsWith('f ')) {
      const v = line.slice(2).trim().split(/\s+/).map((s) => idx[parseInt(s, 10) - 1]);
      for (let k = 1; k + 1 < v.length; k++) if (v[0] !== v[k] && v[k] !== v[k + 1] && v[0] !== v[k + 1]) F.push(v[0], v[k], v[k + 1]);
    }
  }
  return { P, F };
}
module.exports = { readObj };
