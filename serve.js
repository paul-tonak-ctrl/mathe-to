// Kleiner lokaler Webserver für die Vorschau (ohne Zusatzpakete)
// Aufruf: node serve.js   ->   http://localhost:8080
const http = require('http');
const fs = require('fs');
const path = require('path');

const base = path.join(__dirname, 'docs');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.json': 'application/json' };
const port = Number(process.env.PORT) || 8080;

http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const file = path.normalize(path.join(base, p));
  if (!file.startsWith(base)) { res.writeHead(403); return res.end(); }
  // Ordner ohne Schrägstrich (z. B. /10/gleichungen) weiterleiten, wie GitHub Pages es macht
  if (!p.endsWith('/') && fs.existsSync(file) && fs.statSync(file).isDirectory()) {
    res.writeHead(301, { Location: p + '/' + (req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '') }); return res.end();
  }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Nicht gefunden'); }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
}).listen(port, () => console.log('Vorschau: http://localhost:' + port));
