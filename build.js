// Baut die Website: src/app.html + src/gen.js  ->  docs/index.html
// Aufruf: node build.js
const fs = require('fs');
const path = require('path');

const root = __dirname;
let html = fs.readFileSync(path.join(root, 'src', 'app.html'), 'utf8');
const gen = fs.readFileSync(path.join(root, 'src', 'gen.js'), 'utf8');

html = html
  .replace('/*GEN*/', () => gen)
  .replace('%KCSS%', 'katex/katex.min.css')
  .replace('%KJS%', 'katex/katex.min.js')
  .replace('%PDF%', 'true');

fs.writeFileSync(path.join(root, 'docs', 'index.html'), html);
console.log('docs/index.html gebaut (' + Math.round(html.length / 1024) + ' KB)');
