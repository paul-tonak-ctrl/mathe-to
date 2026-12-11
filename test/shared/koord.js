// Prüft den Koordinatensystem-Baustein (src/shared/koord.js):
// Beschriftungen (π-Brüche, Dezimalkomma), ganze Kästchen, Marken auf Karolinien, Graphen rechnerisch richtig,
// alle Beschriftungen im Bild, wohlgeformtes SVG. Wird von test/test.js aufgerufen.
const MTK = require('../../src/shared/koord.js');

module.exports = function () {

let bad = 0, count = 0;
const fail = msg => { console.log('FEHLER Koordinatensystem:', msg); bad++; };
const B = 50;

/* Beschriftung der Marken */
const lab = l => (l.neg ? '−' : '') + l.n + (l.d ? '/' + l.d : '') + (l.s || '');
const pi2 = { pi: 2, step: Math.PI / 2 }, pi4 = { pi: 4, step: Math.PI / 4 };
for (const [a, k, want] of [[pi2, 1, '1/2π'], [pi2, 2, 'π'], [pi2, 3, '3/2π'], [pi2, 4, '2π'], [pi2, -1, '−1/2π'], [pi2, -2, '−π'],
  [pi2, -3, '−3/2π'], [pi4, 2, '1/2π'], [pi4, 6, '3/2π'], [pi4, 5, '5/4π'], [{ pi: 3 }, 4, '4/3π'],
  [{ step: .5 }, 3, '1,5'], [{ step: .5 }, -1, '−0,5'], [{ step: .1 }, 3, '0,3'], [{ step: 100 }, -2, '−200'], [{ step: 90, deg: true }, 3, '270°']]) {
  count++; const got = lab(MTK.tick(a, k)); if (got !== want) fail(`Marke ${k} (${JSON.stringify(a)}): „${got}“ statt „${want}“`);
}

/* Beispiele wie in den Themen */
const specs = {
  sinus: { x: { min: 0, max: 2 * Math.PI, pi: 2, box: 3 }, y: { min: -1.5, max: 1.5, step: .5, box: 1, every: 2 },
    graphs: [{ f: Math.sin, label: 'f', at: [2, 1.1] }, { f: x => 1.2 * Math.cos(2 * x) - .3, dash: true }], points: [{ x: Math.PI / 2, y: 1, label: 'H' }], lsg: true },
  leer: { x: { min: -Math.PI, max: 2 * Math.PI, pi: 2, box: 2 }, y: { min: -3, max: 3 } },
  grad: { x: { min: 0, max: 360, step: 90, box: 3, deg: true }, y: { min: -1, max: 1, step: .5, box: 2 }, graphs: [{ f: x => Math.sin(x * Math.PI / 180) }] },
  tangens: { x: { min: -Math.PI, max: Math.PI, pi: 2, box: 3 }, y: { min: -3, max: 3 }, graphs: [{ f: Math.tan }], lines: [{ x: -Math.PI / 2, dash: true }, { x: Math.PI / 2, dash: true }] },
  exp: { x: { min: -3, max: 4 }, y: { min: -2, max: 8 }, graphs: [{ f: x => Math.pow(2, x) - 1, label: 'f', at: [2.6, 6] }], lines: [{ y: -1, dash: true }],
    points: [{ x: 0, y: 0, label: 'S', pos: 'lo' }, { x: 2, y: 3, mark: 'x', label: 'P(2|3)', pos: 'r' }] },
  wachstum: { x: { min: 0, max: 10, box: 1, name: 't' }, y: { min: 0, max: 800, step: 100, box: 1, every: 2, name: 'N' },
    graphs: [{ f: t => 50 * Math.pow(1.3, t) }] },
  parabel: { x: { min: -3, max: 3, box: 2 }, y: { min: -2, max: 5, box: 2 }, graphs: [{ f: x => x * x - 2 }, { f: x => .5 * x + 1 }], pad: 0 },
  negativ: { x: { min: -6, max: -1 }, y: { min: -4, max: -1 }, graphs: [{ f: x => -1 / x - 3 }] },
  ohneZahlen: { x: { min: -4, max: 4, labels: false }, y: { min: -2, max: 2, labels: false }, grid: false },
};

for (const [name, s] of Object.entries(specs)) {
  count++;
  let r; try { r = MTK.draw(s); } catch (e) { fail(`${name}: ${e.message}`); continue; }
  const svg = r.svg;
  if (/NaN|undefined|Infinity|null/.test(svg)) fail(`${name}: ungültige Zahl im SVG`);

  /* ganze Kästchen */
  if (!Number.isInteger(r.w / 5) || !Number.isInteger(r.h / 5) || r.w <= 0 || r.h <= 0) fail(`${name}: Größe ${r.w} × ${r.h} mm ist kein Vielfaches von 5 mm`);
  const vb = /viewBox="(-?[\d.]+) (-?[\d.]+) ([\d.]+) ([\d.]+)"/.exec(svg).slice(1).map(Number);
  if (vb[0] % B || vb[1] % B || vb[2] !== r.w * 10 || vb[3] !== r.h * 10) fail(`${name}: viewBox ${vb} passt nicht auf das Karo`);
  if (!svg.includes(`style="width:${r.w}mm;height:${r.h}mm"`)) fail(`${name}: Breite/Höhe in mm fehlen`);

  /* Marken liegen auf Karolinien, wenn ein Schritt ganze Kästchen hat */
  if (Number.isInteger(s.x.box || 1)) for (const m of svg.matchAll(/M(-?[\d.]+) (-?[\d.]+)v20/g)) if (+m[1] % B) fail(`${name}: x-Marke bei ${m[1]} nicht auf dem Karo`);
  if (Number.isInteger(s.y.box || 1)) for (const m of svg.matchAll(/M(-?[\d.]+) (-?[\d.]+)h20/g)) if (+m[2] % B) fail(`${name}: y-Marke bei ${m[2]} nicht auf dem Karo`);

  /* alle Texte innerhalb des Bildes (Mitte des Texts; Breite grob) */
  for (const m of svg.matchAll(/<text[^>]* x="(-?[\d.]+)" y="(-?[\d.]+)"/g)) {
    const x = +m[1], y = +m[2];
    if (x < vb[0] || x > vb[0] + vb[2] || y - 24 < vb[1] || y + 8 > vb[1] + vb[3]) fail(`${name}: Text bei (${x}|${y}) ragt aus dem Bild`);
  }

  /* Graphen: jeder Punkt des Pfads liegt auf der Funktion (Genauigkeit 0,02 mm), außerhalb des Bereichs nur abgeschnitten */
  const sx = (s.x.box || 1) * B / (s.x.pi ? Math.PI / s.x.pi : s.x.step || 1), sy = (s.y.box || 1) * B / (s.y.step || 1);
  const paths = [...svg.matchAll(/<path d="([^"]+)" fill="none" stroke="[^"]+" stroke-width="4"/g)].map(m => m[1]);
  (s.graphs || []).forEach((g, i) => {
    const d = paths[i]; if (!d) { fail(`${name}: Graph ${i + 1} fehlt`); return; }
    let n = 0;
    for (const m of d.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)) {
      const x = +m[1] / sx, y = -m[2] / sy, want = g.f(x);
      const inside = want >= s.y.min - 1e-9 && want <= s.y.max + 1e-9;
      if (inside && Math.abs((want - y) * sy) > .2) fail(`${name}: Graph ${i + 1} bei x = ${x.toFixed(3)}: ${y} statt ${want}`);
      if (x < s.x.min - 1e-6 || x > s.x.max + 1e-6) fail(`${name}: Graph ${i + 1} außerhalb des x-Bereichs`);
      n++;
    }
    if (n < 20) fail(`${name}: Graph ${i + 1} hat nur ${n} Punkte`);
    count += n;
  });
  if (name === 'tangens' && (paths[0].match(/M/g) || []).length < 3) fail('tangens: Polstellen werden verbunden');

  /* wohlgeformt: Tags paarweise geschlossen */
  const stack = [];
  for (const m of svg.matchAll(/<(\/?)([a-z]+)[^>]*?(\/?)>/g)) {
    if (m[3]) continue;
    if (!m[1]) stack.push(m[2]); else if (stack.pop() !== m[2]) { fail(`${name}: </${m[2]}> passt nicht`); break; }
  }
  if (stack.length) fail(`${name}: offene Tags ${stack}`);
}

/* „0“ am Ursprung nur, wenn Platz ist (bei 5 mm je Einheit weglassen) */
const zero = s => />0<\/text>/.test(MTK.svg(s));
count += 3;
if (zero({ x: { min: -3, max: 3 }, y: { min: -2, max: 2 } })) fail('„0“ bei 5 mm je Einheit nicht weggelassen');
if (!zero({ x: { min: -3, max: 3, box: 2 }, y: { min: -2, max: 2, box: 2 } })) fail('„0“ bei 1 cm je Einheit fehlt');
if (!zero({ x: { min: -3, max: 3 }, y: { min: -2, max: 2 }, zero: true })) fail('zero: true wirkt nicht');

/* falsche Angaben werden gemeldet statt still falsch gezeichnet */
count++; try { MTK.draw({ x: { min: 2, max: 1 }, y: {} }); fail('min > max wurde nicht gemeldet'); } catch (e) {}

return { name: 'Koordinatensystem', count, bad };
};
