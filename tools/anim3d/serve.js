// Local server for render.html: static files from the repo + POST /save/<file> into prototype/anim/. Usage: node tools/anim3d/serve.js [root] [outdir] [port]
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(process.argv[2] || path.join(__dirname, '../..')), out = path.resolve(process.argv[3] || path.join(root, 'prototype/anim')), port = Number(process.argv[4] || 8766);
fs.mkdirSync(out, { recursive: true });
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json' };
http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (req.method === 'POST' && p.startsWith('/preview/')) { // previews + progress for headless runs → tools/anim3d/out/ (not committed)
    const name = path.basename(p.slice(9)), dir = path.join(__dirname, 'out'); if (!/^[\w.\-]+$/.test(name)) { res.writeHead(400); return res.end(); }
    fs.mkdirSync(dir, { recursive: true }); const bufs = []; req.on('data', (d) => bufs.push(d)); req.on('end', () => { fs.writeFileSync(path.join(dir, name), Buffer.concat(bufs)); res.writeHead(200); res.end('ok'); });
    return;
  }
  if (req.method === 'POST' && p.startsWith('/save/')) {
    const name = path.basename(p.slice(6)); if (!/^[\w.\-]+$/.test(name)) { res.writeHead(400); return res.end(); }
    const bufs = []; req.on('data', (d) => bufs.push(d)); req.on('end', () => { fs.writeFileSync(path.join(out, name), Buffer.concat(bufs)); res.writeHead(200); res.end('ok'); });
    return;
  }
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p);
  if (!f.startsWith(root)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (err, data) => {
    if (err) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  });
}).listen(port, '127.0.0.1', () => console.log('serving ' + root + ' → ' + out + ' on ' + port));
