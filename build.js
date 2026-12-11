// Baut die Website aus src/ nach docs/
//   src/start/index.html                      ->  docs/index.html                     (Startseite)
//   src/themen/<slug>/app.html + gen.js       ->  docs/<klasse>/<slug>/index.html     (jedes fertige Thema)
//   src/vorschau/<name>.html                   ->  docs/vorschau/<name>.html          (nur lokal, nicht im Git: Bausteine ansehen)
// Platzhalter: /*@include pfad*/ (Datei aus src/ einsetzen), /*GEN*/ (gen.js des Themas),
//              %BASE% (relativer Weg zur Wurzel von docs/), %PDF% (true = echtes PDF)
// Aufruf: node build.js
const fs = require('fs');
const path = require('path');

const root = __dirname, src = path.join(root, 'src'), docs = path.join(root, 'docs');
const THEMEN = require('./src/themen.js');

function includes(text) {
  return text.replace(/\/\*@include ([\w\/.-]+)\*\//g, (_, p) => includes(fs.readFileSync(path.join(src, p), 'utf8').trimEnd()));
}
function page(template, out, base, gen) {
  let html = includes(fs.readFileSync(template, 'utf8'));
  if (gen) html = html.replace('/*GEN*/', () => fs.readFileSync(gen, 'utf8'));
  html = html.split('%BASE%').join(base).split('%PDF%').join('true');
  const left = html.match(/%(BASE|PDF)%|\/\*(GEN|@include)[^*]*\*\//);
  if (left) throw new Error(`${path.relative(root, template)}: Platzhalter ${left[0]} nicht ersetzt`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  console.log(`${path.relative(root, out).replace(/\\/g, '/')} gebaut (${Math.round(Buffer.byteLength(html) / 1024)} KB)`);
}

page(path.join(src, 'start', 'index.html'), path.join(docs, 'index.html'), '');
for (const k of THEMEN.klassen) for (const t of k.themen) {
  if (!t.fertig) continue;
  const dir = path.join(src, 'themen', t.slug);
  page(path.join(dir, 'app.html'), path.join(docs, String(k.k), t.slug, 'index.html'), '../../', path.join(dir, 'gen.js'));
}

/* Vorschauseiten für gemeinsame Bausteine (docs/vorschau/ steht in .gitignore und wird nicht veröffentlicht) */
const vs = path.join(src, 'vorschau');
if (fs.existsSync(vs)) for (const f of fs.readdirSync(vs)) if (f.endsWith('.html')) page(path.join(vs, f), path.join(docs, 'vorschau', f), '../');
