/* mathe-to · Lineare und quadratische Funktionen · Aufgabengeneratoren mit Lösungswegen
   Stand: lineare Funktionen L1–L12 (Steckbrief, Festlegungen vom 11.12.2026); die quadratischen Q1–Q10 folgen.
   Läuft im Browser und in Node. Aufgaben werden rückwärts konstruiert: erst Steigung, Achsenabschnitt,
   Punkte wählen, dann die Aufgabe bauen. Notation: y = f(x) = mx + n, Punkte P(2|5), Dezimalkomma. */
var MT = (function () {
'use strict';

/* ---------- Zufall (reproduzierbar über die Blattnummer, wie bei Gleichungen) ---------- */
function makeRng(seed) {
  var a = (Math.imul(seed + 1, 2654435761) ^ 0x5bd1e995) >>> 0;
  function f() {
    a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  var R = {
    f: f,
    int: function (lo, hi) { return lo + Math.floor(f() * (hi - lo + 1)); },
    pick: function (arr) { return arr[Math.floor(f() * arr.length)]; },
    sign: function () { return f() < 0.5 ? -1 : 1; },
    nz: function (lo, hi) { var v; do { v = R.int(lo, hi); } while (v === 0); return v; },
    shuffle: function (arr) { var b = arr.slice(); for (var i = b.length - 1; i > 0; i--) { var j = Math.floor(f() * (i + 1)); var t = b[i]; b[i] = b[j]; b[j] = t; } return b; }
  };
  return R;
}

/* ---------- Brüche ---------- */
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
function F(n, d) {
  if (!(this instanceof F)) return new F(n, d);
  if (d === undefined) d = 1;
  if (d < 0) { n = -n; d = -d; }
  var g = gcd(n, d); this.n = n / g; this.d = d / g;
}
F.of = function (x) { return x instanceof F ? x : new F(x, 1); };
F.prototype.add = function (o) { o = F.of(o); return new F(this.n * o.d + o.n * this.d, this.d * o.d); };
F.prototype.sub = function (o) { return this.add(F.of(o).neg()); };
F.prototype.mul = function (o) { o = F.of(o); return new F(this.n * o.n, this.d * o.d); };
F.prototype.div = function (o) { o = F.of(o); return new F(this.n * o.d, this.d * o.n); };
F.prototype.neg = function () { return new F(-this.n, this.d); };
F.prototype.abs = function () { return new F(Math.abs(this.n), this.d); };
F.prototype.v = function () { return this.n / this.d; };
F.prototype.isInt = function () { return this.d === 1; };
F.prototype.isZero = function () { return this.n === 0; };
F.prototype.sgn = function () { return Math.sign(this.n); };
F.prototype.eq = function (o) { o = F.of(o); return this.n === o.n && this.d === o.d; };

/* ---------- Zahlen als LaTeX ---------- */
function terminating(f) { var d = f.d; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1 && f.d <= 1000; }
function decStr(x, places) {
  var s = places === undefined ? String(Math.round(x * 1e6) / 1e6) : x.toFixed(places);
  if (/^-0(\.0*)?$/.test(s)) s = s.slice(1);
  return s.replace('.', '{,}');
}
/* st 'f': Bruch · st 'd': Dezimalzahl, wenn sie abbricht (sonst Bruch) */
function T(f, st) {
  f = F.of(f);
  if (f.isInt()) return String(f.n);
  if (st === 'd' && terminating(f)) return decStr(f.v());
  return (f.n < 0 ? '-' : '') + '\\frac{' + Math.abs(f.n) + '}{' + f.d + '}';
}
function PT(f, st) { var t = T(f, st); return t.charAt(0) !== '-' ? t : t.indexOf('frac') >= 0 ? '\\left(' + t + '\\right)' : '(' + t + ')'; }
/* Ergebnis: exakt, mit TR gerundet auf 2 Nachkommastellen, wenn die Zahl nicht abbricht */
function exact(f) { f = F.of(f); return f.isInt() || terminating(f); }
function res(f, tr, st) { f = F.of(f); return tr && !exact(f) ? decStr(f.v(), 2) : T(f, st || 'd'); }
function rel(f, tr) { return tr && !exact(f) ? '\\approx' : '='; }
/* Punkt; negatives y in {…}, damit KaTeX das Minus als Vorzeichen setzt (kein Abstand, kein Zeilenumbruch) */
function pt(name, x, y, tr, st) { var b = res(y, tr, st); return name + '(' + res(x, tr, st) + '|' + (b.charAt(0) === '-' ? '{' + b + '}' : b) + ')'; }

/* mx + n als LaTeX; nFirst: "4 - 0,5x" */
function mxTex(m, st) { m = F.of(m); return m.eq(1) ? 'x' : m.eq(-1) ? '-x' : T(m, st) + 'x'; }
function linTex(m, n, st, nFirst) {
  m = F.of(m); n = F.of(n);
  if (m.isZero()) return T(n, st);
  if (n.isZero()) return mxTex(m, st);
  if (nFirst) return T(n, st) + (m.sgn() > 0 ? ' + ' : ' - ') + mxTex(m.abs(), st);
  return mxTex(m, st) + (n.sgn() > 0 ? ' + ' : ' - ') + T(n.abs(), st);
}
function fnTex(name, m, n, st, nFirst) { return 'y = ' + name + '(x) = ' + linTex(m, n, st, nFirst); }
/* m · x0 + n ausgeschrieben (zum Einsetzen) */
function substTex(m, n, x0, st) {
  m = F.of(m); n = F.of(n);
  var a = m.eq(1) ? PT(x0, st) : m.eq(-1) ? '-' + PT(x0, st) : T(m, st) + ' \\cdot ' + PT(x0, st);
  return n.isZero() ? a : a + (n.sgn() > 0 ? ' + ' : ' - ') + T(n.abs(), st);
}
/* Rechenzeichen rechts vom Strich */
function opSub(v, st) { v = F.of(v); return v.sgn() > 0 ? '-' + T(v, st) : '+' + T(v.neg(), st); }
function opSubX(m, st) { m = F.of(m); return m.sgn() > 0 ? '-' + mxTex(m, st) : '+' + mxTex(m.neg(), st); }
function divOp(a, st) {
  a = F.of(a);
  if (a.n === 1 && a.d > 1) return '\\cdot ' + a.d;
  if (a.n === -1 && a.d > 1) return '\\cdot (-' + a.d + ')';
  if (a.isInt()) return a.n < 0 ? '{:}\\,(' + a.n + ')' : '{:}\\,' + a.n;
  if (st === 'd' && terminating(a)) return '{:}\\,' + PT(a, 'd');
  return '\\cdot ' + PT(F(1).div(a), 'f');
}

/* ---------- Lösungsweg: Zeilen wie bei Gleichungen ---------- */
// {t:'row', l, r, op, rel} untereinander am = ausgerichtet · {t:'line', parts:[['m', tex] | ['t', text]]}
function Ctx() { this.rows = []; }
Ctx.prototype.row = function (l, r, op, rl) { this.rows.push({ t: 'row', l: l, r: r, op: op || '', rel: rl || '=' }); };
Ctx.prototype.line = function () { this.rows.push({ t: 'line', parts: Array.prototype.slice.call(arguments) }); };

/* y0 = m·x0 + n nach n auflösen (Punkt einsetzen) */
function insertN(c, m, x0, y0, st) {
  m = F.of(m); x0 = F.of(x0); y0 = F.of(y0);
  c.row('y', 'mx + n');
  if (x0.isZero()) { c.row(T(y0, st), T(m, st) + ' \\cdot 0 + n'); c.row('n', T(y0, st)); return y0; }
  c.row(T(y0, st), substTex(m, 0, x0, st) + ' + n');
  var mx = m.mul(x0);
  c.row(T(y0, st), T(mx, st) + ' + n', opSub(mx, st));
  var n = y0.sub(mx); c.row('n', T(n, st));
  return n;
}

/* ---------- Koordinatensystem passend zur Geraden (1 Einheit = 1 cm) ---------- */
var INK = '#111';
function yRange(fn, xmin, xmax, need) {
  var a = fn(xmin), b = fn(xmax), lo = Math.max(-3, Math.min(-1, Math.floor(Math.min(a, b)))), hi = Math.min(3, Math.max(1, Math.ceil(Math.max(a, b))));
  (need || []).forEach(function (y) { lo = Math.min(lo, Math.floor(y)); hi = Math.max(hi, Math.ceil(y)); });
  return [lo, hi];
}
/* Achsen: x immer −3,5 … 3,5 bei 1 cm je Einheit → jedes Bild ist genau 80 mm breit wie die Rechenfelder.
   Die Themenseite darf den y-Bereich vergrößern (a und b gleich hoch, freier Platz der Seite). */
var XR = [-3.5, 3.5];
function ksBase(xr, yr) { return { x: { min: xr[0], max: xr[1], box: 2 }, y: { min: yr[0], max: yr[1], box: 2 } }; }
/* Steigungsdreieck ab (x0|y0): q nach rechts, p nach oben/unten (blau, mit Zahlen) */
function triangle(x0, y0, m) {
  var p = m.n, q = m.d, x1 = x0 + q, y1 = y0 + p;
  return { lines: [{ x1: x0, y1: y0, x2: x1, y2: y0, w: 3 }, { x1: x1, y1: y0, x2: x1, y2: y1, w: 3 }],
    texts: [{ x: x0 + q / 2, y: p > 0 ? y0 - 0.42 : y0 + 0.14, t: String(q), anchor: 'middle' },
      { x: x1 + 0.14, y: y0 + p / 2 - 0.12, t: String(p).replace('-', '−'), anchor: 'start' }] };
}
/* Startpunkt fürs Steigungsdreieck: ganzzahlig auf der Geraden und ganz im Bild, (0|n) bevorzugt */
function triStart(m, n, xr, yr) {
  var c = [0, -1, 1, -2, 2, -3, 3];
  for (var i = 0; i < c.length; i++) {
    var x0 = c[i] * m.d, y0 = m.mul(x0).add(n);
    if (!y0.isInt()) continue;
    var x1 = x0 + m.d, y1 = y0.v() + m.n;
    if (x0 >= xr[0] && x1 <= xr[1] && Math.min(y0.v(), y1) >= yr[0] && Math.max(y0.v(), y1) <= yr[1]) return [x0, y0.v()];
  }
  return null;
}

/* ---------- Steigungen nach Schwierigkeit ---------- */
function fracSlope(R, dens, maxAbs) {
  var q, p;
  do { q = R.pick(dens); p = R.nz(-maxAbs * q, maxAbs * q); } while (gcd(p, q) !== 1 || p % q === 0);
  return F(p, q);
}

/* ---------- Aufgabentypen ---------- */
// kind: calc = Rechenfeld · draw = Wertetabelle + leeres Koordinatensystem · read = Koordinatensystem mit Graph + Rechenfeld
// tx: Aufgabe ist Text (darf umbrechen)
var TYPES = [
  { id: 'L1', name: 'Steigung und y-Achsenabschnitt', kind: 'calc', txt: 'Gib die Steigung $m$ und den y-Achsenabschnitt $n$ an.' },
  { id: 'L2', name: 'Graph zeichnen', kind: 'draw', txt: 'Lege eine Wertetabelle an und zeichne den Graphen.' },
  { id: 'L3', name: 'Funktionsgleichung ablesen', kind: 'read', txt: 'Gib die Funktionsgleichung der Geraden an.' },
  { id: 'L4', name: 'Gerade aus Punkt und Steigung', kind: 'calc', txt: 'Bestimme die Funktionsgleichung der Geraden mit der Steigung $m$ durch den Punkt $P$.' },
  { id: 'L5', name: 'Gerade durch zwei Punkte', kind: 'calc', txt: 'Bestimme die Funktionsgleichung der Geraden durch die Punkte $A$ und $B$.' },
  { id: 'L6', name: 'Nullstelle', kind: 'calc', txt: 'Berechne die Nullstelle der Funktion.' },
  { id: 'L7', name: 'Punktprobe', kind: 'calc', txt: 'Prüfe, ob der Punkt $P$ auf dem Graphen von $f$ liegt.' },
  { id: 'L8', name: 'Schnittpunkt zweier Geraden', kind: 'calc', txt: 'Berechne den Schnittpunkt der Geraden $f$ und $g$.', tx: true },
  { id: 'L9p', name: 'Parallele Gerade', kind: 'calc', txt: 'Bestimme die Gleichung der Geraden $g$, die parallel zu $f$ ist und durch den Punkt $P$ verläuft.', tx: true },
  { id: 'L9n', name: 'Normale', kind: 'calc', txt: 'Bestimme die Gleichung der Normalen $g$ zu $f$ durch den Punkt $P$. Die Normale steht senkrecht auf $f$: $m_f \\cdot m_g = -1$.', tx: true },
  { id: 'L10', name: 'Steigung in Prozent', kind: 'calc', txt: 'Rechne mit der Steigung in Prozent: $12\\,\\%$ Steigung heißt $m = 0{,}12$.', tx: true },
  { id: 'L11', name: 'Steigungswinkel', kind: 'calc', txt: 'Berechne den Steigungswinkel $\\alpha$ bzw. die Steigung $m$. Es gilt $\\tan \\alpha = m$.', tx: true },
  { id: 'L12', name: 'Anwendung', kind: 'calc', txt: 'Löse die Anwendungsaufgabe.', tx: true }
];
var TIDX = {}; TYPES.forEach(function (t, i) { TIDX[t.id] = i; });

var GEN = {};

GEN.L1 = function (R, d) {
  var m, n, st = 'f', nFirst = false;
  if (d === 0) { m = F(R.nz(-5, 5)); n = F(R.int(-9, 9)); }
  else if (d === 1) {
    if (R.f() < 0.6) { m = fracSlope(R, [2, 3, 4, 5], 2); n = F(R.int(-9, 9)); }
    else { m = F(R.nz(-5, 5)); n = F(R.nz(-9, 9)); nFirst = true; }
  } else { m = F(R.pick([-15, -5, -3, 3, 5, 15, 25, -25]), 10); n = F(R.nz(-19, 19), 2); st = 'd'; nFirst = R.f() < 0.5; }
  var c = new Ctx(); c.line(['m', 'm = ' + T(m, st) + ', \\quad n = ' + T(n, st)]);
  return { q: '$' + fnTex('f', m, n, st, nFirst) + '$', sol: c.rows, giv: { m: m.v(), n: n.v() }, ans: { m: m.v(), n: n.v() } };
};

GEN.L2 = function (R, d, tr) {
  var m, n, st = 'f', nFirst = false;
  if (d === 0) { m = F(R.nz(-2, 2)); n = F(R.int(-2, 2)); }
  else if (d === 1 || R.f() < 0.5) { var q = R.pick([2, 3]); m = F(R.pick(q === 2 ? [1, -1, 3, -3] : [1, -1, 2, -2]), q); n = F(R.int(-2, 2)); }
  else { m = F(R.pick([1, -1, 3, -3]), 2); n = F(R.nz(-2, 3)); st = 'd'; nFirst = true; }
  var fn = function (x) { return m.v() * x + n.v(); }, xr = XR;
  var all = m.d === 3 ? [-3, 0, 3] : [-3, -2, -1, 0, 1, 2, 3], inY = function (h) { return all.filter(function (x) { return Math.abs(fn(x)) <= h; }); };
  var xs = inY(3); if (xs.length < 3) xs = inY(4);                  // Bild bis ±3 reicht, wenn drei Punkte hineinpassen (zwei Zeilen je Seite)
  var ys = xs.map(function (x) { return m.mul(x).add(n); });
  var yr = yRange(fn, -3, 3, ys.map(function (y) { return y.v(); }));
  var base = ksBase(xr, yr), sl = Object.assign({}, base, { lsg: true, graphs: [Object.assign({ f: fn, label: 'f' }, labelAt(fn, xr, yr))],
    points: [], lines: [], texts: [] });
  xs.forEach(function (x, i) { var y = ys[i].v(); if (y >= yr[0] && y <= yr[1]) sl.points.push({ x: x, y: y }); });
  var s0 = triStart(m, n, xr, yr); if (s0) { var tri = triangle(s0[0], s0[1], m); sl.lines = tri.lines; sl.texts = tri.texts; }
  /* Nebenrechnung zur Wertetabelle (zwei Beispiele); das Feld dafür setzt die Themenseite nur, wenn auf der Seite Platz ist */
  var nb = new Ctx(); xs.filter(function (x) { return x !== 0; }).slice(0, 2).forEach(function (x) {
    var y = m.mul(x).add(n); nb.row('f(' + x + ')', substTex(m, n, x, st) + ' ' + rel(y, tr) + ' ' + res(y, tr, 'd')); });
  return { q: '$' + fnTex('f', m, n, st, nFirst) + '$', sol: [], nb: nb.rows, tab: { xs: xs.map(String), ys: ys.map(function (y) { return (rel(y, tr) === '=' ? '' : '\\approx ') + res(y, tr, 'd'); }) },
    ks: { a: base, l: sl }, giv: { m: m.v(), n: n.v(), xs: xs }, ans: { ys: ys.map(function (y) { return y.v(); }) } };
};
/* Platz für den Namen des Graphen: möglichst weit rechts, oberhalb der Geraden (steigend: links davon, fallend: rechts),
   nicht auf der x-Achse und ihren Zahlen */
function labelAt(fn, xr, yr) {
  var up = fn(1) > fn(0), o = up ? -0.12 : 0.12, anchor = up ? 'end' : 'start';
  for (var k = 0; k < 2; k++) for (var x = xr[1] - 0.25; x > xr[0] + 0.5; x -= 0.25) {
    var y = fn(x), b = y + 0.12;
    if (y > yr[0] + 0.3 && y < yr[1] - 0.3 && (k || (Math.abs(b) > 0.7 && Math.abs(x) > 0.6))) return { at: [x + o, b], anchor: anchor };
  }
  return { at: [xr[0] + 0.2, yr[1] - 0.4], anchor: 'start' };
}

GEN.L3 = function (R, d, tr) {
  var m, n, A, B, q, p;
  if (d < 2) {
    if (d === 0) m = F(R.pick([1, -1, 2, -2, 3, -3])); else { q = R.pick([2, 3]); m = F(R.pick(q === 2 ? [1, -1, 3, -3] : [1, -1, 2, -2]), q); }
    n = F(R.int(-2, 2)); A = [F(0), n]; B = [F(m.d), n.add(m.n)];
  } else {
    do { q = R.pick([2, 3]); p = R.pick(q === 2 ? [1, -1, 3, -3] : [1, -1, 2, -2]); m = F(p, q); var x1 = R.pick([-3, -2, -1, 1]); var y1 = F(R.int(-2, 2)); n = y1.sub(m.mul(x1)); A = [F(x1), y1]; B = [F(x1 + q), y1.add(p)]; }
    while (n.isInt() || B[0].v() > 3 || B[0].v() === 0 || Math.abs(n.v()) > 3.5 || Math.abs(B[1].v()) > 4);
  }
  var fn = function (x) { return m.v() * x + n.v(); }, xr = XR;
  var ys = [A[1].v(), B[1].v(), 0], yr = [Math.floor(Math.min.apply(null, ys)) - 1, Math.ceil(Math.max.apply(null, ys)) + 1];   // nur so hoch wie nötig
  var base = ksBase(xr, yr), ga = Object.assign({}, base, { graphs: [{ f: fn }] });
  var gl = Object.assign({}, base, { lsg: true, graphs: [{ f: fn, col: INK }], points: [{ x: A[0].v(), y: A[1].v() }, { x: B[0].v(), y: B[1].v() }] });
  var tri = triangle(A[0].v(), A[1].v(), m); gl.lines = tri.lines; gl.texts = tri.texts;
  var c = new Ctx(), dy = B[1].sub(A[1]), dx = B[0].sub(A[0]);
  if (d < 2) {
    c.line(['t', 'Schnittpunkt mit der y-Achse: '], ['m', 'n = ' + T(n)]);
    var fr = '\\frac{' + T(dy) + '}{' + T(dx) + '}';
    c.row('m', '\\frac{\\Delta y}{\\Delta x} = ' + fr + (T(m) !== fr ? ' = ' + T(m) : ''));
  } else {
    c.line(['t', 'Zwei Gitterpunkte ablesen: '], ['m', pt('A', A[0], A[1]) + ', \\; ' + pt('B', B[0], B[1])]);
    c.row('m', '\\frac{' + T(B[1]) + ' - ' + PT(A[1]) + '}{' + T(B[0]) + ' - ' + PT(A[0]) + '} = ' + T(m));
    insertN(c, m, A[0], A[1], 'f');
  }
  c.line(['m', fnTex('f', m, n, 'f')]);
  return { q: '', sol: c.rows, ks: { a: ga, l: gl }, giv: { A: [A[0].v(), A[1].v()], B: [B[0].v(), B[1].v()] }, ans: { m: m.v(), n: n.v() } };
};

GEN.L4 = function (R, d) {
  var m, x0, y0, st = 'f';
  if (d === 0) { m = F(R.nz(-5, 5)); x0 = F(R.nz(-4, 4)); y0 = m.mul(x0).add(R.int(-8, 8)); }
  else if (d === 1) { m = fracSlope(R, [2, 3, 4], 2); x0 = F(m.d * R.nz(-2, 2)); y0 = m.mul(x0).add(R.int(-6, 6)); }
  else if (R.f() < 0.5) { do { m = fracSlope(R, [2, 3, 4, 5], 2); x0 = F(R.nz(-4, 4)); } while (x0.n % m.d === 0); y0 = F(R.int(-5, 5)); }
  else { m = F(R.pick([-3, -1, 1, 3]), 2); x0 = F(R.pick([-7, -5, -3, -1, 1, 3, 5, 7]), 2); y0 = F(R.int(-5, 5)); st = 'd'; }
  var c = new Ctx(), n = insertN(c, m, x0, y0, st);
  c.line(['m', fnTex('f', m, n, st)]);
  return { q: '$m = ' + T(m, st) + ', \\; ' + pt('P', x0, y0, false, st) + '$', sol: c.rows, giv: { m: m.v(), P: [x0.v(), y0.v()] }, ans: { m: m.v(), n: n.v() } };
};

GEN.L5 = function (R, d) {
  var m, x1, x2, y1, y2, st = 'f', j;
  if (d === 0) { m = F(R.nz(-4, 4)); x1 = F(R.int(-4, 4)); do { x2 = x1.add(R.nz(-3, 3)); } while (Math.abs(x2.v()) > 6); var n0 = R.int(-6, 6); y1 = m.mul(x1).add(n0); y2 = m.mul(x2).add(n0); }
  else {
    m = fracSlope(R, d === 1 ? [2, 3, 4] : [2, 3, 4, 5], 2); j = R.pick([1, 2, -1]);
    x1 = d === 1 ? F(R.int(-4, 4)) : F(R.pick([-7, -5, -3, -1, 1, 3, 5]), 2); y1 = F(R.int(-5, 5));
    if (d === 2 && R.f() < 0.5) y1 = F(R.pick([-7, -5, -3, -1, 1, 3, 5, 7]), 2);
    x2 = x1.add(m.d * j); y2 = y1.add(m.n * j); if (d === 2) st = 'd';
  }
  var c = new Ctx(), dy = y2.sub(y1), dx = x2.sub(x1), steps = [];
  c.row('m', '\\frac{y_2 - y_1}{x_2 - x_1}');
  steps.push('\\frac{' + T(y2, st) + ' - ' + PT(y1, st) + '}{' + T(x2, st) + ' - ' + PT(x1, st) + '}');
  steps.push('\\frac{' + T(dy, st) + '}{' + T(dx, st) + '}');
  steps.push(T(m, st));
  steps.filter(function (s, i) { return i === 0 || s !== steps[i - 1]; }).forEach(function (s) { c.row('', s); });
  var n = insertN(c, m, x1, y1, st);
  c.line(['m', fnTex('f', m, n, st)]);
  return { q: '$' + pt('A', x1, y1, false, st) + ', \\; ' + pt('B', x2, y2, false, st) + '$', sol: c.rows, giv: { A: [x1.v(), y1.v()], B: [x2.v(), y2.v()] }, ans: { m: m.v(), n: n.v() } };
};

GEN.L6 = function (R, d, tr) {
  var m, x0, st = 'd';
  if (d === 0) { m = F(R.nz(-5, 5)); x0 = F(R.nz(-6, 6)); }
  else if (d === 1) {
    if (R.f() < 0.5) { m = F(R.pick([2, 4, -2, -4, 5, -5])); x0 = F(R.pick([-9, -7, -5, -3, -1, 1, 3, 5, 7, 9]), 2); }
    else { m = fracSlope(R, [2, 3, 4], 2); x0 = F(m.d * R.nz(-3, 3)); st = 'f'; }
  } else { m = fracSlope(R, [2, 3, 4, 5], 2); do { x0 = F(R.nz(-9, 9), R.pick([2, 3, 4, 5])); } while (x0.isInt()); st = 'f'; }
  var n = m.mul(x0).neg(), c = new Ctx();
  if (st === 'd' && !(terminating(n) && terminating(m))) st = 'f';
  if (n.isZero()) { c.row('0', mxTex(m, st), divOp(m, st)); c.row('x', '0'); }
  else {
    c.row('0', linTex(m, n, st), opSub(n, st));
    if (m.eq(1)) c.row('x', T(n.neg(), st));
    else { c.row(T(n.neg(), st), mxTex(m, st), divOp(m, st)); c.row('x', res(x0, tr, st), '', rel(x0, tr)); }
  }
  c.line(['m', pt('N', x0, 0, tr, st)]);
  return { q: '$' + fnTex('f', m, n, st) + '$', sol: c.rows, giv: { m: m.v(), n: n.v() }, ans: { x0: x0.v() } };
};

GEN.L7 = function (R, d) {
  var m, n, x0, st = 'f';
  if (d === 0) { m = F(R.nz(-4, 4)); x0 = F(R.nz(-5, 5)); }
  else if (R.f() < 0.6) { m = fracSlope(R, [2, 3, 4], 2); x0 = F(m.d * R.nz(-2, 2)); }
  else { m = F(R.pick([-15, -5, 5, 15, 25]), 10); x0 = F(R.nz(-6, 6)); st = 'd'; }
  n = F(R.int(-6, 6));
  var on = R.f() < 0.5, fx = m.mul(x0).add(n), y0 = on ? fx : fx.add(R.nz(-3, 3)), c = new Ctx();
  c.row('f(' + T(x0, st) + ')', substTex(m, n, x0, st));
  c.row('', T(fx, st));
  if (on) c.line(['m', T(fx, st) + ' = ' + T(y0, st) + ' \\;\\Rightarrow'], ['t', ' P liegt auf dem Graphen.']);
  else c.line(['m', T(fx, st) + ' \\neq ' + T(y0, st) + ' \\;\\Rightarrow'], ['t', ' P liegt nicht auf dem Graphen.']);
  return { q: '$' + fnTex('f', m, n, st) + ', \\; ' + pt('P', x0, y0, false, st) + '$', sol: c.rows, giv: { m: m.v(), n: n.v(), P: [x0.v(), y0.v()] }, ans: { on: on } };
};

GEN.L8 = function (R, d, tr) {
  var m1, m2, n1, n2, xs, ys, st = 'f', par = false;
  if (d < 2) { xs = F(R.int(-4, 4)); ys = F(R.int(-5, 5)); m1 = F(R.nz(-4, 4)); do { m2 = F(R.nz(-4, 4)); } while (m2.eq(m1)); }
  else if (R.f() < 0.2) { par = true; m1 = m2 = fracSlope(R, [2, 3], 2); n1 = F(R.int(-6, 6)); do { n2 = F(R.int(-6, 6)); } while (n2.eq(n1)); }
  else { m1 = F(R.nz(-4, 4)); do { m2 = fracSlope(R, [2, 3, 4], 2); } while (m2.eq(m1)); xs = F(R.nz(-4, 4) * m2.d); if (R.f() < 0.4) xs = F(R.nz(-9, 9), 2); ys = F(R.int(-5, 5)); }
  if (!par) { n1 = ys.sub(m1.mul(xs)); n2 = ys.sub(m2.mul(xs)); }
  var c = new Ctx();
  c.line(['m', 'f(x) = g(x)']);
  c.row(linTex(m1, n1, st), linTex(m2, n2, st), opSubX(m2, st));
  var dm = m1.sub(m2);
  if (par) {
    c.row(T(n1, st), T(n2, st));
    c.line(['t', 'Widerspruch: gleiche Steigung, verschiedene y-Achsenabschnitte. Die Geraden sind parallel, es gibt keinen Schnittpunkt.']);
    return { q: '$f(x) = ' + linTex(m1, n1, st) + '$ und $g(x) = ' + linTex(m2, n2, st) + '$', sol: c.rows, giv: { m1: m1.v(), n1: n1.v(), m2: m2.v(), n2: n2.v() }, ans: { par: true } };
  }
  var rhs = n2.sub(n1);
  if (!n1.isZero()) c.row(linTex(dm, n1, st), T(n2, st), opSub(n1, st));
  if (!dm.eq(1)) c.row(mxTex(dm, st), T(rhs, st), divOp(dm, st));
  c.row('x', res(xs, tr), '', rel(xs, tr));
  c.row('f(' + res(xs, tr) + ')', substTex(m1, n1, xs, st));
  c.row('', res(ys, tr), '', rel(ys, tr));
  c.line(['m', pt('S', xs, ys, tr)]);
  return { q: '$f(x) = ' + linTex(m1, n1, st) + '$ und $g(x) = ' + linTex(m2, n2, st) + '$', sol: c.rows, giv: { m1: m1.v(), n1: n1.v(), m2: m2.v(), n2: n2.v() }, ans: { par: false, S: [xs.v(), ys.v()] } };
};

GEN.L9p = function (R, d) {
  var m = d === 0 ? F(R.nz(-4, 4)) : fracSlope(R, [2, 3, 4], 2), nf = F(R.int(-6, 6)), x0 = F(m.d * R.nz(-2, 2)), y0;
  do { y0 = m.mul(x0).add(R.int(-6, 6)); } while (y0.eq(m.mul(x0).add(nf)));
  var c = new Ctx();
  c.line(['t', 'parallel '], ['m', '\\Rightarrow m_g = m_f = ' + T(m)]);
  var n = insertN(c, m, x0, y0, 'f');
  c.line(['m', fnTex('g', m, n, 'f')]);
  return { q: '$' + fnTex('f', m, nf, 'f') + ', \\; ' + pt('P', x0, y0) + '$', sol: c.rows, giv: { mf: m.v(), nf: nf.v(), P: [x0.v(), y0.v()] }, ans: { m: m.v(), n: n.v() } };
};

GEN.L9n = function (R, d) {
  var mf = R.pick([F(2), F(-2), F(3), F(-3), F(4), F(-4), F(1, 2), F(-1, 2), F(1, 3), F(-1, 3), F(2, 3), F(-2, 3), F(3, 2), F(-3, 2), F(1), F(-1), F(1, 4), F(-3, 4)]);
  var mg = F(-1).div(mf), nf = F(R.int(-6, 6)), x0 = F(mg.d * R.nz(-2, 2)), y0 = mg.mul(x0).add(R.int(-5, 5));
  var c = new Ctx();
  c.row('m_f \\cdot m_g', '-1');
  c.row(T(mf) + ' \\cdot m_g', '-1', divOp(mf));
  c.row('m_g', T(mg));
  var n = insertN(c, mg, x0, y0, 'f');
  c.line(['m', fnTex('g', mg, n, 'f')]);
  return { q: '$' + fnTex('f', mf, nf, 'f') + ', \\; ' + pt('P', x0, y0) + '$', sol: c.rows, giv: { mf: mf.v(), nf: nf.v(), P: [x0.v(), y0.v()] }, ans: { m: mg.v(), n: n.v() } };
};

GEN.L10 = function (R, d) {
  var v = R.int(0, d === 2 ? 2 : 1), c = new Ctx(), p, L, h, m, q;
  if (v === 0) {
    p = R.pick([3, 4, 5, 6, 8, 10, 12, 15, 20]); L = R.pick([100, 200, 250, 300, 400, 500, 800, 1000, 1200, 1500]); m = F(p, 100); h = m.mul(L);
    q = 'Ein Verkehrsschild zeigt $' + p + '\\,\\%$ Steigung. Berechne den Höhenunterschied auf $' + L + '\\text{ m}$ waagerechter Strecke.';
    c.row('m', p + '\\,\\% = ' + T(m, 'd'));
    c.row('\\Delta y', 'm \\cdot \\Delta x = ' + T(m, 'd') + ' \\cdot ' + L + ' = ' + T(h, 'd'));
    c.line(['t', 'Höhenunterschied: '], ['m', T(h, 'd') + '\\text{ m}']);
  } else if (v === 1) {
    if (R.f() < 0.5) { p = R.pick([4, 5, 6, 8, 10, 12, 15]); L = R.pick([200, 250, 400, 500, 800, 1000]); }
    else { p = R.pick([5, 6, 8, 10, 12]); L = R.pick([2, 4, 5, 8, 10]); }
    m = F(p, 100); h = m.mul(L);
    q = (L < 100 ? 'Eine Rampe' : 'Eine Straße') + ' steigt auf $' + L + '\\text{ m}$ waagerechter Strecke um $' + T(h, 'd') + '\\text{ m}$. Berechne die Steigung in Prozent.';
    c.row('m', '\\frac{\\Delta y}{\\Delta x} = \\frac{' + T(h, 'd') + '}{' + L + '} = ' + T(m, 'd'));
    c.line(['m', 'm = ' + T(m, 'd') + ' = ' + p + '\\,\\%']);
  } else {
    p = R.pick([4, 5, 8, 10, 12, 16, 20, 25]); m = F(p, 100); L = R.pick([50, 100, 150, 200, 250, 300, 400, 500, 600]); h = m.mul(L);
    q = 'Eine Straße hat $' + p + '\\,\\%$ Steigung und überwindet $' + T(h, 'd') + '\\text{ m}$ Höhe. Wie lang ist die waagerechte Strecke?';
    c.row('m', p + '\\,\\% = ' + T(m, 'd'));
    c.row('\\Delta x', '\\frac{\\Delta y}{m} = \\frac{' + T(h, 'd') + '}{' + T(m, 'd') + '} = ' + L);
    c.line(['t', 'Waagerechte Strecke: '], ['m', L + '\\text{ m}']);
  }
  return { q: q, sol: c.rows, giv: { v: v, p: p, L: L, h: h.v() }, ans: { v: v, p: p, L: L, h: h.v() } };
};

var DEG = Math.PI / 180;
GEN.L11 = function (R) {
  var v = R.int(0, 2), c = new Ctx(), q, giv, ans;
  if (v === 0) {
    var m = R.pick([F(1, 5), F(1, 4), F(2, 5), F(1, 2), F(3, 4), F(4, 5), F(6, 5), F(3, 2), F(2), F(5, 2), F(3)]), n = F(R.int(-5, 5));
    var a = Math.atan(m.v()) / DEG;
    q = '$' + fnTex('f', m, n, 'd') + '$';
    c.row('\\tan \\alpha', 'm = ' + T(m, 'd'));
    c.row('\\alpha', '\\tan^{-1}(' + T(m, 'd') + ') \\approx ' + decStr(a, 2) + '^\\circ');
    giv = { m: m.v() }; ans = { a: +a.toFixed(2) };
  } else if (v === 1) {
    var al = R.pick([10, 15, 20, 25, 30, 35, 40, 50, 55, 60, 70]), mv = Math.tan(al * DEG);
    q = 'Eine Gerade hat den Steigungswinkel $\\alpha = ' + al + '^\\circ$. Berechne die Steigung $m$.';
    c.row('m', '\\tan(' + al + '^\\circ) \\approx ' + decStr(mv, 2));
    giv = { a: al }; ans = { m: +mv.toFixed(2) };
  } else {
    var p = R.pick([5, 6, 8, 10, 12, 15, 20, 25]), a2 = Math.atan(p / 100) / DEG;
    q = 'Eine Straße hat $' + p + '\\,\\%$ Steigung. Berechne den Steigungswinkel $\\alpha$.';
    c.row('m', p + '\\,\\% = ' + T(F(p, 100), 'd'));
    c.row('\\alpha', '\\tan^{-1}(' + T(F(p, 100), 'd') + ') \\approx ' + decStr(a2, 2) + '^\\circ');
    giv = { p: p }; ans = { a: +a2.toFixed(2) };
  }
  giv.v = v;
  return { q: q, sol: c.rows, giv: giv, ans: ans };
};

GEN.L12 = function (R) {
  var v = R.int(0, 2), c = new Ctx(), q, giv, ans;
  if (v === 0) {
    var g = F(R.pick([499, 799, 999, 1299]), 100), k = F(R.pick([5, 7, 9, 12]), 100), x = R.pick([60, 90, 120, 150, 200]), y = k.mul(x).add(g);
    q = 'Ein Handytarif kostet $' + T(g, 'd') + '$ € im Monat und $' + T(k, 'd') + '$ € pro Minute. Stelle die Funktionsgleichung auf ($x$: Minuten, $y$: Kosten in €) und berechne die Kosten für $' + x + '$ Minuten.';
    c.line(['m', fnTex('f', k, g, 'd')]);
    c.row('f(' + x + ')', substTex(k, g, x, 'd') + ' = ' + T(y, 'd'));
    c.line(['t', 'Kosten: '], ['m', T(y, 'd')], ['t', ' €']);
    giv = { v: 0, g: g.v(), k: k.v(), x: x }; ans = { y: y.v() };
  } else if (v === 1) {
    var g1 = F(R.pick([35, 40, 45]), 10), k1 = F(R.pick([18, 20, 22, 25]), 10), km = R.int(5, 20), P = k1.mul(km).add(g1);
    q = 'Ein Taxi kostet $' + T(g1, 'd') + '$ € Grundpreis und $' + T(k1, 'd') + '$ € pro Kilometer. Stelle die Funktionsgleichung auf ($x$: Kilometer, $y$: Preis in €) und berechne, wie weit man für $' + T(P, 'd') + '$ € fahren kann.';
    c.line(['m', fnTex('f', k1, g1, 'd')]);
    c.row(T(P, 'd'), linTex(k1, g1, 'd'), opSub(g1, 'd'));
    c.row(T(P.sub(g1), 'd'), mxTex(k1, 'd'), divOp(k1, 'd'));
    c.row('x', String(km));
    c.line(['t', 'Strecke: '], ['m', String(km)], ['t', ' km']);
    giv = { v: 1, g: g1.v(), k: k1.v(), P: P.v() }; ans = { x: km };
  } else {
    var pr = R.pick([[24, 15], [30, 25], [20, 25], [24, 20], [30, 15], [20, 20], [18, 15], [27, 15]]), h0 = F(pr[0]), r = F(pr[1], 10), t = h0.div(r);
    q = 'Eine Kerze ist $' + pr[0] + '\\text{ cm}$ hoch und brennt pro Stunde $' + T(r, 'd') + '\\text{ cm}$ ab. Stelle die Funktionsgleichung auf ($x$: Stunden, $y$: Höhe in cm) und berechne, wann die Kerze abgebrannt ist.';
    c.line(['m', fnTex('f', r.neg(), h0, 'd')]);
    c.row('0', linTex(r.neg(), h0, 'd'), opSub(h0, 'd'));
    c.row(T(h0.neg(), 'd'), mxTex(r.neg(), 'd'), divOp(r.neg(), 'd'));
    c.row('x', T(t, 'd'));
    c.line(['t', 'Abgebrannt nach '], ['m', T(t, 'd')], ['t', ' Stunden']);
    giv = { v: 2, h0: h0.v(), r: r.v() }; ans = { x: t.v() };
  }
  return { q: q, sol: c.rows, giv: giv, ans: ans };
};

/* ---------- Grundlagen-Training (passend zu linearen Funktionen) ---------- */
function D(t) { return t.replace(/\\frac/g, '\\dfrac'); }   // große Brüche
function bruchItem(R, d) {
  if (d === 0) { var a = R.nz(-6, 6), b = R.int(2, 9), k = R.int(2, 4); if (gcd(a, b) !== 1) return null; return { q: '\\dfrac{' + a * k + '}{' + b * k + '}', s: ['= ' + D(T(F(a, b)))] }; }
  var x1 = R.int(-6, 6), x2 = R.int(-6, 6), y1 = R.int(-9, 9), y2 = R.int(-9, 9);
  if (x1 === x2 || y1 === y2) return null;
  var st = 'f';
  if (d === 2) { x1 = F(x1, 2); x2 = F(x2, 2); y1 = F(y1); y2 = F(y2); st = 'd'; } else { x1 = F(x1); x2 = F(x2); y1 = F(y1); y2 = F(y2); }
  var dy = y2.sub(y1), dx = x2.sub(x1), s = ['= \\dfrac{' + T(dy, st) + '}{' + T(dx, st) + '}', '= ' + D(T(dy.div(dx)))];
  if (s[0] === s[1]) s = [s[1]];
  return { q: '\\dfrac{' + T(y2, st) + ' - ' + PT(y1, st) + '}{' + T(x2, st) + ' - ' + PT(x1, st) + '}', s: s };
}
function gleichungItem(R, d) {
  var x = F(R.int(-9, 9)), a, b, c, e;
  if (d === 0) { a = F(R.int(2, 9)); b = F(R.nz(-9, 9)); c = a.mul(x).add(b); return { q: linTex(a, b) + ' = ' + T(c), s: [mxTex(a) + ' = ' + T(c.sub(b)), 'x = ' + T(x)] }; }
  if (d === 1) { a = F(R.nz(-6, 6)); do { c = F(R.nz(-6, 6)); } while (c.eq(a)); b = F(R.nz(-9, 9)); e = a.sub(c).mul(x).add(b);
    return { q: linTex(a, b) + ' = ' + linTex(c, e), s: [linTex(a.sub(c), b) + ' = ' + T(e), mxTex(a.sub(c)) + ' = ' + T(e.sub(b)), 'x = ' + T(x)].filter(function (l, i, arr) { return i === 0 || l !== arr[i - 1]; }) }; }
  a = fracSlope(R, [2, 3, 4], 2); b = F(R.nz(-9, 9)); x = F(a.d * R.nz(-3, 3)); c = a.mul(x).add(b);
  return { q: linTex(a, b) + ' = ' + T(c), s: [mxTex(a) + ' = ' + T(c.sub(b)), 'x = ' + T(x)] };
}
function einsetzenItem(R, d) {
  var m = d === 0 ? F(R.nz(-5, 5)) : d === 1 ? fracSlope(R, [2, 3, 4], 2) : F(R.pick([-15, -5, 5, 15, 25]), 10), n = F(R.int(-9, 9)), st = d === 2 ? 'd' : 'f';
  var x0 = d === 1 ? F(m.d * R.nz(-3, 3)) : F(R.nz(-6, 6)), y = m.mul(x0).add(n);
  return { q: 'f(x) = ' + linTex(m, n, st) + ';\\; f(' + T(x0) + ')', s: ['= ' + substTex(m, n, x0, st), '= ' + T(y, st)] };
}
var GRUND = {
  bruch: { title: 'Berechne und kürze.', f: bruchItem },
  gleichung: { title: 'Löse die Gleichung.', f: gleichungItem, wide: true, min: 35 },   // breit, damit die Gleichung in eine Zeile passt und Platz zum Rechnen bleibt
  einsetzen: { title: 'Berechne den Funktionswert.', f: einsetzenItem, wide: true }   // Aufgabe ist breit: zwei nebeneinander
};
function makeGrund(R, type, d) {
  var items = [], seen = {};
  for (var i = 0; items.length < 4 && i < 80; i++) { var it = GRUND[type].f(R, d); if (it && !seen[it.q]) { seen[it.q] = 1; items.push(it); } }
  return { type: type, title: GRUND[type].title, wide: !!GRUND[type].wide, min: GRUND[type].min || 20, items: items };
}

/* ---------- Welche Typen bei welcher Einstellung ---------- */
// sp: 0 alles · 1 Zeichnen und Ablesen · 2 Rechnen
var BY_D = [
  ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7'],
  ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9p', 'L10'],
  ['L2', 'L3', 'L4', 'L5', 'L6', 'L8', 'L9n', 'L10', 'L11']
];
var DRAW = { L1: 1, L2: 1, L3: 1 };
function available(sp, d, tr) {
  return BY_D[d].filter(function (id) { return (sp === 0 || (sp === 1) === !!DRAW[id]) && (id !== 'L11' || tr); });
}

/* ---------- Blattnummer: 6 Stellen = Einstellungen + Variante ----------
   art: 0 gemischt, 1 linear, 2 quadratisch (bisher nur linear gebaut) · sp: Schwerpunkt · d · tr · c: Index in CNT
   ty: 0 = nach Einstellungen, 1 … 24 = nur ein Aufgabentyp (Hilfe: „Ganzes Arbeitsblatt“)
   cfg = ty ? 216 + ((ty-1)*3 + d)*2 + tr)*4 + c : (((art*3 + sp)*3 + d)*2 + tr)*4 + c   →   792 Einstellungen
   code = cfg * VAR + seed (sechsstellig) */
var CNT = [4, 6, 8, 12], MAXTY = 24, NCFG = 216 + MAXTY * 24, VAR = Math.floor(1000000 / NCFG);
function cfgOf(s) {
  var tr = s.tr ? 1 : 0;
  return s.ty ? 216 + (((s.ty - 1) * 3 + s.d) * 2 + tr) * 4 + s.c : (((s.art * 3 + s.sp) * 3 + s.d) * 2 + tr) * 4 + s.c;
}
function encode(s) { return String(cfgOf(s) * VAR + s.seed).padStart(6, '0'); }
function decode(code) {
  var n = parseInt(String(code).replace(/\D/g, ''), 10); if (isNaN(n) || n < 0 || n > 999999) return null;
  var cfg = Math.floor(n / VAR), seed = n % VAR; if (cfg >= NCFG) return null;
  var s = { art: 1, sp: 0, d: 0, tr: false, c: 0, ty: 0, seed: seed };
  if (cfg >= 216) { var r = cfg - 216; s.c = r % 4; r = Math.floor(r / 4); s.tr = r % 2 === 1; r = Math.floor(r / 2); s.d = r % 3; s.ty = Math.floor(r / 3) + 1; if (s.ty > TYPES.length) return null; }
  else { s.c = cfg % 4; cfg = Math.floor(cfg / 4); s.tr = cfg % 2 === 1; cfg = Math.floor(cfg / 2); s.d = cfg % 3; cfg = Math.floor(cfg / 3); s.sp = cfg % 3; s.art = Math.floor(cfg / 3); }
  if (s.art !== 1) return null;            // gemischt und quadratisch: erst mit den Typen Q1–Q10
  return s;
}

/* ---------- Ein ganzes Blatt ---------- */
function makeTask(R, id, d, tr) { var t = GEN[id](R, d, tr); t.typ = id; t.d = d; return t; }
function makeSheet(s) {
  var code = encode(s), R = makeRng(s.seed * 7919 + parseInt(code, 10)), n = CNT[s.c], pairs = n / 2, i;
  var sheet = { code: code, s: s, groups: [], grund: [] };
  var list = [];
  if (s.ty) { for (i = 0; i < pairs; i++) list.push(TYPES[s.ty - 1].id); }
  else {
    var av = available(s.sp, s.d, s.tr), pool = [];
    var withApp = s.d === 2 && s.sp !== 1 && pairs >= 3 && R.f() < 0.5;      // Anwendung selten: nur Experte, nicht auf jedem Blatt
    if (withApp) { pairs--; list.push('L12'); }
    while (pool.length < pairs) pool = pool.concat(R.shuffle(av));
    list = list.concat(pool.slice(0, pairs));
  }
  list.sort(function (a, b) { return TIDX[a] - TIDX[b]; });
  var seen = {};
  list.forEach(function (id) {
    var g = sheet.groups.length && sheet.groups[sheet.groups.length - 1].typ === id ? sheet.groups[sheet.groups.length - 1] : null;
    if (!g) { g = { typ: id, txt: TYPES[TIDX[id]].txt, items: [] }; sheet.groups.push(g); }
    for (var k = 0; k < 2; k++) {
      var t, key, tries = 0;
      do { t = makeTask(R, id, s.d, s.tr || id === 'L11'); key = t.q + JSON.stringify(t.giv); tries++; } while (seen[key] && tries < 30);
      seen[key] = 1; g.items.push(t);
    }
  });
  var gn = { 4: 1, 6: 2, 8: 2, 12: 3 }[n], types = R.shuffle(['bruch', 'gleichung', 'einsetzen']);
  for (i = 0; i < gn; i++) sheet.grund.push(makeGrund(R, types[i], s.d));
  return sheet;
}

/* Ein einzelnes Beispiel desselben Typs (Hilfe) */
function oneTask(id, d, tr, seed) { return makeTask(makeRng(seed), id, d, tr || id === 'L11'); }

return { makeSheet: makeSheet, encode: encode, decode: decode, oneTask: oneTask, available: available,
  TYPES: TYPES, TIDX: TIDX, CNT: CNT, VAR: VAR, NCFG: NCFG, F: F, makeRng: makeRng };
})();
if (typeof module !== 'undefined') module.exports = MT;
