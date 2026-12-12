// Prüft die Generatoren für lineare Funktionen: jede Lösung wird nachgerechnet (Punkte auf der Geraden,
// Steigung aus zwei Punkten, Schnittpunkt auf beiden Geraden, Normale m₁·m₂ = −1, Nullstelle, Prozent, tan α),
// die gedruckten Gleichungen werden zurückgelesen, jede Formel muss sich mit KaTeX setzen lassen,
// und jede Blattnummer muss sich wieder in dieselben Einstellungen zurückrechnen lassen.
// Wird von test/test.js aufgerufen.
const MT = require('../../src/themen/funktionen/gen.js');
const katex = require('../../docs/katex/katex.min.js');

module.exports = function () {

let bad = 0, count = 0;
const near = (a, b, eps) => Math.abs(a - b) < (eps || 1e-9) * (1 + Math.abs(b));
const err = (t, msg) => { bad++; if (bad < 20) console.log('FALSCH', t.typ, 'Stufe', t.d, msg, '\n  Aufgabe:', t.q, JSON.stringify(t.giv), '\n' + dump(t)); };
const dump = t => (t.sol || []).map(r => r.t === 'row' ? `  ${r.l} ${r.rel} ${r.r}   | ${r.op}` : '  ' + r.parts.map(p => p[1]).join('')).join('\n');

/* Gedruckten linearen Term (z. B. "-\frac{3}{4}x + 2{,}5") zurück in eine Funktion verwandeln */
function linFn(tex) {
  const js = tex.replace(/\\left\(|\\right\)/g, m => m === '\\left(' ? '(' : ')')
    .replace(/\\frac\{(-?\d+)\}\{(\d+)\}/g, '($1/$2)').replace(/\{,\}/g, '.')
    .replace(/(\d|\))\s*x/g, '$1*x').replace(/\s/g, '');
  if (!/^[-+*/().\dx]+$/.test(js)) throw new Error('nicht lesbar: ' + tex);
  return new Function('x', 'return ' + js);
}
/* "y = f(x) = …" aus einer Lösungszeile oder Aufgabe lesen → [m, n] */
function readLine(tex, name) {
  const m = new RegExp('y = ' + name + '\\(x\\) = ([^$]*?)(?:,\\s*\\\\;|\\$|$)').exec(tex);
  if (!m) throw new Error('keine Gleichung für ' + name + ' in ' + tex);
  const f = linFn(m[1]);
  return [f(1) - f(0), f(0)];
}
const lastLine = t => { const r = t.sol[t.sol.length - 1]; return r.t === 'line' ? r.parts.map(p => p[1]).join('') : r.l + ' = ' + r.r; };

/* Alle Formeln eines Blatts mit KaTeX setzen */
function texOk(tex, where) {
  try { katex.renderToString(tex, { throwOnError: true }); }
  catch (e) { bad++; if (bad < 20) console.log('TeX-Fehler', where, tex, '\n ', e.message.slice(0, 120)); }
}
function texAll(t) {
  String(t.q).split('$').forEach((s, i) => { if (i % 2) texOk(s, t.typ); });
  for (const r of t.sol) {
    if (r.t === 'row') texOk('\\begin{aligned}' + r.l + ' &' + r.rel + ' ' + r.r + '\\end{aligned}' + (r.op ? ' \\mid ' + r.op : ''), t.typ);
    else r.parts.forEach(p => { if (p[0] === 'm') texOk(p[1], t.typ); });
  }
  if (t.tab) t.tab.ys.forEach(y => texOk(y, t.typ));
}

function check(t, tr) {
  const g = t.giv, a = t.ans;
  const onLine = (m, n, P) => near(m * P[0] + n, P[1]);
  switch (t.typ) {
    case 'L1': { const [m, n] = readLine(t.q, 'f'); if (!near(m, a.m) || !near(n, a.n)) err(t, 'm, n passen nicht zur Gleichung'); break; }
    case 'L2': {
      const [m, n] = readLine(t.q, 'f');
      g.xs.forEach((x, i) => { if (!near(m * x + n, a.ys[i])) err(t, 'Wertetabelle falsch bei x = ' + x); });
      if (t.ks.l.points.some(p => !near(m * p.x + n, p.y))) err(t, 'Punkt nicht auf dem Graphen');
      if (Math.abs(n) > 4) err(t, 'y-Achsenabschnitt außerhalb des Bilds');
      if (g.xs.length < 3) err(t, 'weniger als drei Punkte in der Wertetabelle');
      if (t.nb.length !== 2) err(t, 'Nebenrechnung fehlt');
      t.nb.forEach(r => { texOk(r.l + ' = ' + r.r, 'L2'); const x = +/^f\((-?\d+)\)$/.exec(r.l)[1], p = r.r.split(/ = | \\approx /);
        if (p.length !== 2 || !near(ev(p[0]), m * x + n) || !near(ev(p[1]), m * x + n, .005)) err(t, 'Nebenrechnung falsch: ' + r.r); });
      break;
    }
    case 'L3': {
      const [m, n] = readLine(lastLine(t), 'f');
      for (const P of [g.A, g.B]) {
        if (!onLine(m, n, P)) err(t, 'Ablesepunkt nicht auf der Geraden');
        if (!Number.isInteger(P[0]) || !Number.isInteger(P[1])) err(t, 'Ablesepunkt nicht auf Gitterpunkt');
        const ks = t.ks.a; if (P[0] < ks.x.min || P[0] > ks.x.max || P[1] < ks.y.min || P[1] > ks.y.max) err(t, 'Ablesepunkt außerhalb');
      }
      const f = t.ks.a.graphs[0].f; if (!near(f(2), m * 2 + n)) err(t, 'gezeichnete Gerade ≠ Lösung');
      break;
    }
    case 'L4': { const [m, n] = readLine(lastLine(t), 'f'); if (!near(m, g.m) || !onLine(m, n, g.P)) err(t, 'Gerade geht nicht durch P mit Steigung m'); break; }
    case 'L5': { const [m, n] = readLine(lastLine(t), 'f'); if (!onLine(m, n, g.A) || !onLine(m, n, g.B)) err(t, 'Gerade geht nicht durch A und B'); break; }
    case 'L6': { const [m, n] = readLine(t.q, 'f'); if (!near(m * a.x0 + n, 0, 1e-9)) err(t, 'f(x₀) ≠ 0');
      const shown = lastLine(t).match(/N\((-?[\d{},\\frac]+)\|0\)/); if (!shown) err(t, 'Nullstelle nicht angegeben');
      else { const v = linFn(shown[1].replace(/\\frac\{(\d+)\}/, '\\frac{$1}'))(0); if (!near(v, a.x0, tr ? 0.006 / (1 + Math.abs(a.x0)) : 1e-9)) err(t, 'gedruckte Nullstelle ' + v + ' ≠ ' + a.x0); }
      break; }
    case 'L7': { const [m, n] = readLine(t.q, 'f'); if (a.on !== near(m * g.P[0] + n, g.P[1])) err(t, 'Punktprobe falsch');
      if (!/auf dem Graphen/.test(lastLine(t)) || a.on === /nicht/.test(lastLine(t))) err(t, 'Antwort passt nicht'); break; }
    case 'L8': {
      const f = readLine(t.q.replace('$f(x) =', '$y = f(x) ='), 'f'), h = readLine(t.q.replace('$g(x) =', '$y = g(x) ='), 'g');
      if (a.par) { if (!near(f[0], h[0]) || near(f[1], h[1])) err(t, 'nicht parallel'); break; }
      if (near(f[0], h[0])) err(t, 'gleiche Steigung, aber Schnittpunkt');
      if (!onLine(f[0], f[1], a.S) || !onLine(h[0], h[1], a.S)) err(t, 'S liegt nicht auf beiden Geraden');
      break;
    }
    case 'L9p': case 'L9n': {
      const [mf, nf] = readLine(t.q, 'f'), [m, n] = readLine(lastLine(t), 'g');
      if (!onLine(m, n, g.P)) err(t, 'g geht nicht durch P');
      if (t.typ === 'L9p' && (!near(m, mf) || near(n, nf))) err(t, 'nicht parallel bzw. gleich f');
      if (t.typ === 'L9n' && !near(m * mf, -1)) err(t, 'm_f · m_g ≠ −1');
      break;
    }
    case 'L10': if (!near(a.h, a.p / 100 * a.L)) err(t, 'Prozentrechnung falsch'); if (!(a.p > 0 && a.p <= 30)) err(t, 'unrealistische Steigung'); break;
    case 'L11':
      if (g.v === 0 && !near(Math.tan(a.a * Math.PI / 180), g.m, 1e-3)) err(t, 'tan α ≠ m');
      if (g.v === 1 && Math.abs(Math.tan(g.a * Math.PI / 180) - a.m) > 0.005) err(t, 'm falsch gerundet');
      if (g.v === 2 && !near(Math.tan(a.a * Math.PI / 180), g.p / 100, 1e-3)) err(t, 'Winkel aus Prozent falsch');
      break;
    case 'L12':
      if (g.v === 0 && !near(g.k * g.x + g.g, a.y)) err(t, 'Kosten falsch');
      if (g.v === 1 && (!near(g.k * a.x + g.g, g.P) || !Number.isInteger(a.x))) err(t, 'Strecke falsch');
      if (g.v === 2 && !near(g.h0 - g.r * a.x, 0)) err(t, 'Brenndauer falsch');
      break;
    default: err(t, 'unbekannter Typ');
  }
  texAll(t);
}

for (const art of [1]) for (let sp = 0; sp < 3; sp++) for (let d = 0; d < 3; d++) for (const tr of [false, true]) for (let c = 0; c < 4; c++) {
  for (let k = 0; k < 40; k++) {
    const s = { art, sp, d, tr, c, ty: 0, seed: (k * 113) % MT.VAR };
    const back = MT.decode(MT.encode(s));
    if (JSON.stringify(back) !== JSON.stringify(s)) { console.log('Blattnummer falsch', s, back); bad++; }
    let sh;
    try { sh = MT.makeSheet(s); } catch (e) { console.log('Fehler beim Erzeugen', JSON.stringify(s), e.stack); bad++; continue; }
    const n = sh.groups.reduce((a, g) => a + g.items.length, 0);
    if (n !== MT.CNT[c]) { console.log('Falsche Aufgabenzahl', n, JSON.stringify(s)); bad++; }
    const app = sh.groups.filter(g => g.typ === 'L12').length;
    if (app && d !== 2) { console.log('Anwendung außerhalb von Experte', JSON.stringify(s)); bad++; }
    for (const g of sh.groups) {
      if (sp === 1 && !/^L[123]$/.test(g.typ)) { console.log('Rechenaufgabe bei Zeichnen/Ablesen', g.typ); bad++; }
      if (sp === 2 && /^L[123]$/.test(g.typ)) { console.log('Zeichenaufgabe bei Rechnen', g.typ); bad++; }
      for (const t of g.items) { count++; try { check(t, tr || t.typ === 'L11'); } catch (e) { err(t, e.message); } }
    }
    for (const gr of sh.grund) { if (gr.items.length < 4) { console.log('Grundlagen zu kurz', gr.type, d); bad++; } gr.items.forEach(it => { texOk(it.q, gr.type); it.s.forEach(l => texOk(l, gr.type)); }); }
  }
}
/* Einzelne Aufgabentypen (Hilfe „Ganzes Arbeitsblatt“) */
for (let ty = 1; ty <= MT.TYPES.length; ty++) for (let d = 0; d < 3; d++) for (const tr of [false, true]) for (let k = 0; k < 30; k++) {
  const s = { art: 1, sp: 0, d, tr, c: k % 4, ty, seed: (k * 331) % MT.VAR };
  const back = MT.decode(MT.encode(s));
  if (JSON.stringify(back) !== JSON.stringify(s)) { console.log('Blattnummer falsch', s, back); bad++; }
  const sh = MT.makeSheet(s);
  for (const g of sh.groups) for (const t of g.items) { count++; if (t.typ !== MT.TYPES[ty - 1].id) { bad++; console.log('falscher Typ'); } try { check(t, tr || t.typ === 'L11'); } catch (e) { err(t, e.message); } }
}
/* Grundlagen-Training: Lösungen nachrechnen */
function ev(tex, x) {
  let s = tex.replace(/\{,\}/g, '.').replace(/\\left\(/g, '(').replace(/\\right\)/g, ')').replace(/\\cdot/g, '*');
  let prev; do { prev = s; s = s.replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))'); } while (s !== prev);
  s = s.replace(/(\d|\))\s*x/g, '$1*x').replace(/\s/g, '');
  if (!/^[-+*/().\dx]+$/.test(s)) throw new Error('nicht lesbar: ' + tex);
  return new Function('x', 'return ' + s)(x);
}
const lastVal = it => it.s[it.s.length - 1].replace(/^(=|x =)\s*/, '');
for (let d = 0; d < 3; d++) for (let k = 0; k < 400; k++) {
  const sh = MT.makeSheet({ art: 1, sp: 0, d, tr: false, c: 3, ty: 0, seed: (k * 7) % MT.VAR });
  for (const gr of sh.grund) for (const it of gr.items) {
    count++;
    try {
      let ok;
      if (gr.type === 'bruch') ok = near(ev(it.q), ev(lastVal(it)));
      else if (gr.type === 'gleichung') { const [l, r] = it.q.split(' = '), x = ev(lastVal(it)); ok = near(ev(l, x), ev(r, x)); }
      else { const m = /^f\(x\) = (.*);\\; f\((.*)\)$/.exec(it.q); ok = near(ev(m[1], ev(m[2])), ev(lastVal(it))); }
      if (!ok) { bad++; console.log('Grundlagen falsch', gr.type, it.q, it.s); }
    } catch (e) { bad++; console.log('Grundlagen nicht lesbar', gr.type, it.q, e.message); }
  }
}
if (MT.decode('999999') !== null) { console.log('Nummer ohne Blatt angenommen: 999999'); bad++; }

  return { name: 'Lineare Funktionen', count, bad };
};
