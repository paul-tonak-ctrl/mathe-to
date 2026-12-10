/* mathe-to · Gleichungen lösen · Aufgabengeneratoren mit Lösungswegen */
var MT = (function () {
'use strict';

/* ---------- Zufall (reproduzierbar über die Blattnummer) ---------- */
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
    shuffle: function (arr) { var b = arr.slice(); for (var i = b.length - 1; i > 0; i--) { var j = Math.floor(f() * (i + 1)); var t = b[i]; b[i] = b[j]; b[j] = t; } return b; },
    weighted: function (list) { var s = 0, i; for (i = 0; i < list.length; i++) s += list[i][1]; var x = f() * s; for (i = 0; i < list.length; i++) { x -= list[i][1]; if (x < 0) return list[i][0]; } return list[list.length - 1][0]; }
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
  if (s === '-0' || /^-0[.,]?0*$/.test(s)) s = s.replace('-', '');
  return s.replace('-', '-').replace('.', '{,}');
}
function fracTex(f) {
  f = F.of(f);
  if (f.isInt()) return String(f.n);
  return (f.n < 0 ? '-' : '') + '\\frac{' + Math.abs(f.n) + '}{' + f.d + '}';
}
function decTex(f) { f = F.of(f); if (f.isInt()) return String(f.n); return terminating(f) ? decStr(f.v()) : fracTex(f); }
function par(t) { return t.charAt(0) === '-' ? '\\left(' + t + '\\right)' : t; }
function parS(t) { return t.charAt(0) === '-' ? '(' + t + ')' : t; }

/* ---------- Polynome: {Hochzahl: Bruch} ---------- */
function P(pairs) { var p = {}; pairs.forEach(function (e) { var c = F.of(e[1]); if (!c.isZero()) p[e[0]] = c.add(p[e[0]] || 0); if (p[e[0]] && p[e[0]].isZero()) delete p[e[0]]; }); return p; }
function exps(p) { return Object.keys(p).map(Number).filter(function (e) { return !p[e].isZero(); }).sort(function (a, b) { return b - a; }); }
function coef(p, e) { return p[e] ? p[e] : F(0); }
function padd(p, q) { var r = {}, e; for (e in p) r[e] = p[e]; for (e in q) { r[e] = coef(r, e).add(q[e]); if (r[e].isZero()) delete r[e]; } return r; }
function pscale(p, k) { var r = {}; k = F.of(k); for (var e in p) { var c = p[e].mul(k); if (!c.isZero()) r[e] = c; } return r; }
function pmul(p, q) { var r = {}; for (var a in p) for (var b in q) { var e = +a + +b; r[e] = coef(r, e).add(p[a].mul(q[b])); if (r[e].isZero()) delete r[e]; } return r; }
function pshift(p, k) { var r = {}; for (var e in p) r[+e + k] = p[e]; return r; }
function lin(r) { return P([[1, 1], [0, F.of(r).neg()]]); }            // (x - r)
function fromRoots(roots, lead) { var p = P([[0, lead === undefined ? 1 : lead]]); roots.forEach(function (r) { p = pmul(p, lin(r)); }); return p; }
function pval(p, x) { var s = 0; for (var e in p) s += p[e].v() * Math.pow(x, +e); return s; }
function maxE(p) { var e = exps(p); return e.length ? e[0] : 0; }
function minE(p) { var e = exps(p); return e.length ? e[e.length - 1] : 0; }

function powTex(v, e) { return e === 0 ? '' : e === 1 ? v : v + '^{' + e + '}'; }
function coefTex(c, e, mode) {           // Betrag des Koeffizienten
  var a = c.abs();
  if (e > 0 && a.eq(1)) return '';
  return mode === 'dec' ? decTex(a) : fracTex(a);
}
function ptex(p, v, mode) {
  v = v || 'x';
  var es = exps(p); if (!es.length) return '0';
  return es.map(function (e, i) {
    var c = p[e], s = c.sgn() < 0 ? (i ? ' - ' : '-') : (i ? ' + ' : '');
    return s + coefTex(c, e, mode) + powTex(v, e);
  }).join('');
}
function isMono(p) { return exps(p).length === 1; }
function factorTex(p) { var t = ptex(p); return isMono(p) && p[maxE(p)].eq(1) ? t : '(' + t + ')'; }
function prodTex(fs) { return fs.map(factorTex).join(' \\cdot '); }
function moveOp(R) { var t = ptex(pscale(R, -1)); return t.charAt(0) === '-' ? t : '+' + t; }
function divOp(a) {
  a = F.of(a);
  if (a.n === 1 && a.d > 1) return '\\cdot ' + a.d;
  if (a.n === -1 && a.d > 1) return '\\cdot (-' + a.d + ')';
  if (a.isInt()) return a.n < 0 ? '{:}\\,(' + a.n + ')' : '{:}\\,' + a.n;
  var inv = F(1).div(a);
  return '\\cdot ' + par(fracTex(inv));
}
var ROOT = { 2: '\\sqrt{\\phantom{x}}', 3: '\\sqrt[3]{\\phantom{x}}', 4: '\\sqrt[4]{\\phantom{x}}' };

/* exakte Wurzel einer rationalen Zahl (oder null) */
function nthRoot(f, n) {
  f = F.of(f);
  function ir(x) { if (x < 0) return null; var r = Math.round(Math.pow(x, 1 / n)); return Math.pow(r, n) === x ? r : null; }
  var neg = f.n < 0; if (neg && n % 2 === 0) return null;
  var a = ir(Math.abs(f.n)), b = ir(f.d); if (a === null || b === null) return null;
  return new F(neg ? -a : a, b);
}

/* ---------- Lösungsweg ---------- */
// Zeilen: {t:'row', l, r, op, rel} (werden untereinander am = ausgerichtet)
//         {t:'line', parts:[['m', tex] | ['t', text]]}
function Ctx(tr) { this.tr = tr; this.rows = []; this.sols = []; }
Ctx.prototype.row = function (l, r, op, rel) { this.rows.push({ t: 'row', l: l, r: r, op: op || '', rel: rel || '=' }); };
Ctx.prototype.line = function () { this.rows.push({ t: 'line', parts: Array.prototype.slice.call(arguments) }); };
Ctx.prototype.sol = function (num) { this.sols.push(num); return 'x_{' + this.sols.length + '}'; };
Ctx.prototype.approx = function (x) { return decStr(x, 2); };

// Wert einer Lösung als LaTeX
function valTex(f) { f = F.of(f); return f.isInt() ? String(f.n) : (terminating(f) && f.d <= 4 ? decStr(f.v()) : fracTex(f)); }

/* --- Verfahren-Erkennung nach dem Ablaufplan --- */
function classify(p) {
  var es = exps(p), mx = es[0], mn = es[es.length - 1];
  if (es.length === 1) return 'mono';
  if (mn > 0) return 'A';
  if (es.length === 2) return 'U';
  if (mx === 2) return 'P';
  if (mx === 4 && es.length === 3 && es[1] === 2) return 'S';
  if (mx === 6 && es.length === 3 && es[1] === 3) return 'S';
  return 'I';
}

function solvePoly(p, c, opts) {
  opts = opts || {};
  var k = classify(p);
  if (k === 'mono') { var lab = c.sol(0); c.line(['m', powTex('x', maxE(p)) + ' = 0 \\;\\Rightarrow\\; ' + lab + ' = 0']); return; }
  if (k === 'U') return solvePower(p, c, opts);
  if (k === 'A') return solveFactorOut(p, c);
  if (k === 'P') return solvePQ(p, c, opts);
  if (k === 'S') return solveSubst(p, c);
  throw new Error('Kein Verfahren für ' + ptex(p));
}

/* Umstellen: 0 = a x^n + b   (oder ab "a x^n = k", wenn opts.from gesetzt) */
function solvePower(p, c, opts) {
  var n = maxE(p), a = coef(p, n), b = coef(p, 0), kk = b.neg().div(a), x = powTex('x', n);
  if (opts && opts.fromEq) {
    // a x^n = rhs steht schon da
    if (!a.eq(1)) { c.row(opts.fromEq.l, opts.fromEq.r, divOp(a)); }
  } else {
    c.row('0', ptex(p), b.sgn() > 0 ? '-' + fracTex(b) : '+' + fracTex(b.neg()));
    if (!a.eq(1)) c.row(fracTex(b.neg()), ptex(P([[n, a]])), divOp(a));
  }
  if (n === 1) { var l1 = c.sol(kk.v()); c.row(l1, valTex(kk)); return; }
  if (opts && opts.fromEq) c.row(x, fracTex(kk), ROOT[n]);
  else c.row(fracTex(kk), x, ROOT[n] || '\\sqrt[' + n + ']{\\phantom{x}}');
  finishRoot(kk, n, c, 'x');
}
function finishRoot(kk, n, c, v) {
  var even = n % 2 === 0;
  if (even && kk.sgn() < 0) { c.line(['t', 'Wurzel aus einer negativen Zahl: '], ['m', '\\Rightarrow'], ['t', ' keine Lösung']); return; }
  if (kk.isZero()) { var l0 = c.sol(0); c.line(['m', l0 + ' = 0']); return; }
  var r = nthRoot(kk, n);
  if (!even) { var l = c.sol(Math.cbrt(kk.v())); c.line(['m', l + ' = ' + valTex(r)]); c.line(['t', 'Ungerade Hochzahl ⇒ nur eine Lösung']); return; }
  var la, lb;
  if (r) { la = c.sol(r.v()); lb = c.sol(-r.v()); c.row(la, valTex(r) + ', \\quad ' + lb + ' = ' + valTex(r.neg())); return; }
  var rv = Math.pow(kk.v(), 1 / n);
  la = c.sol(rv); lb = c.sol(-rv);
  if (c.tr) c.row(la, c.approx(rv) + ', \\quad ' + lb + ' \\approx ' + c.approx(-rv), '', '\\approx');
  else c.row(la, '\\sqrt{' + valTex(kk) + '}, \\quad ' + lb + ' = -\\sqrt{' + valTex(kk) + '}');
}

/* Ausklammern */
function solveFactorOut(p, c) {
  var k = minE(p), inner = pshift(p, -k), xk = powTex('x', k);
  c.row('0', ptex(p));
  c.row('0', xk + ' \\cdot (' + ptex(inner) + ')');
  var l = c.sol(0);
  if (k === 1) c.line(['m', l + ' = 0'], ['t', ' und']);
  else c.line(['m', xk + ' = 0 \\;\\Rightarrow\\; ' + l + ' = 0'], ['t', ' und']);
  solvePoly(inner, c);
}

/* pq-Formel für 0 = a v^2 + b v + c */
function solvePQ(p, c, opts) {
  opts = opts || {};
  var v = opts.v || 'x', a = coef(p, 2);
  if (!opts.noStart) {
    if (!a.eq(1)) { c.row('0', ptex(p, v), divOp(a)); p = pscale(p, F(1).div(a)); c.row('0', ptex(p, v, 'dec')); }
    else c.row('0', ptex(p, v, 'dec'));
  }
  var Pp = coef(p, 1), Q = coef(p, 0);
  c.line(['m', 'p = ' + decTex(Pp) + ', \\quad q = ' + decTex(Q)]);
  var k0 = opts.lab ? 0 : c.sols.length, m = Pp.div(2).neg(), A = Pp.div(2).mul(Pp.div(2)), D = A.sub(Q), V = v + '_{' + (k0 + 1) + ',' + (k0 + 2) + '}';
  c.row(V, '-\\frac{p}{2} \\pm \\sqrt{\\left(\\frac{p}{2}\\right)^2 - q}');
  c.row(V, '-\\frac{' + parS(decTex(Pp)) + '}{2} \\pm \\sqrt{\\left(\\frac{' + decTex(Pp) + '}{2}\\right)^2 - ' + parS(decTex(Q)) + '}');
  var line = decTex(m) + ' \\pm \\sqrt{' + decTex(A) + (Q.sgn() < 0 ? ' + ' : ' - ') + decTex(Q.abs()) + '}';
  c.row('', line);
  if (D.sgn() < 0) {
    c.row('', decTex(m) + ' \\pm \\sqrt{' + decTex(D) + '}');
    c.line(['t', 'Unter der Wurzel steht eine negative Zahl '], ['m', '\\Rightarrow'], ['t', ' keine Lösung']);
    return [];
  }
  var r = nthRoot(D, 2), res = [];
  if (r) {
    c.row('', decTex(m) + ' \\pm \\sqrt{' + decTex(D) + '} = ' + decTex(m) + ' \\pm ' + decTex(r));
    if (D.isZero()) {
      res = [m];
      if (opts.lab) c.line(['m', opts.lab(0) + ' = ' + decTex(m)]);
      else c.line(['m', c.sol(m.v()) + ' = ' + valTex(m)], ['t', '  (nur eine Lösung)']);
      return res;
    }
    var v1 = m.add(r), v2 = m.sub(r);
    var L1 = opts.lab ? opts.lab(0) : c.sol(v1.v()), L2 = opts.lab ? opts.lab(1) : c.sol(v2.v());
    c.line(['m', L1 + ' = ' + decTex(m) + ' + ' + decTex(r) + ' = ' + valTex(v1)]);
    c.line(['m', L2 + ' = ' + decTex(m) + ' - ' + decTex(r) + ' = ' + valTex(v2)]);
    return [v1, v2];
  }
  c.row('', decTex(m) + ' \\pm \\sqrt{' + decTex(D) + '}');
  var w = Math.sqrt(D.v()), x1 = m.v() + w, x2 = m.v() - w;
  var la = opts.lab ? opts.lab(0) : c.sol(x1), lb = opts.lab ? opts.lab(1) : c.sol(x2);
  if (c.tr || !D.isInt()) c.line(['m', la + ' \\approx ' + c.approx(x1) + ', \\quad ' + lb + ' \\approx ' + c.approx(x2)]);
  else {
    var mt = m.isZero() ? '' : decTex(m) + ' ';
    c.line(['m', la + ' = ' + mt + (m.isZero() ? '' : '+ ') + '\\sqrt{' + decTex(D) + '}, \\quad ' + lb + ' = ' + mt + '- \\sqrt{' + decTex(D) + '}']);
  }
  return null;  // irrational: nur für x, nicht für Substitution genutzt
}

/* Substitution: 0 = a x^4 + b x^2 + c  (u = x^2)  oder x^6, x^3 (u = x^3) */
function solveSubst(p, c) {
  var mx = maxE(p), h = mx / 2, a = coef(p, mx);
  if (!a.eq(1)) { c.row('0', ptex(p), divOp(a)); p = pscale(p, F(1).div(a)); c.row('0', ptex(p)); }
  else c.row('0', ptex(p));
  var pu = P([[2, coef(p, mx)], [1, coef(p, h)], [0, coef(p, 0)]]);
  c.line(['m', 'u = ' + powTex('x', h) + ': \\quad 0 = ' + ptex(pu, 'u')]);
  var us = solvePQ(pu, c, { v: 'u', noStart: true, lab: function (i) { return 'u_{' + (i + 1) + '}'; } });
  if (!us || !us.length) { if (us && !us.length) return; }
  c.line(['t', 'Zurück: '], ['m', powTex('x', h) + ' = u']);
  us.forEach(function (u) {
    var xh = powTex('x', h) + ' = ' + valTex(u);
    if (h === 3) { var r3 = nthRoot(u, 3); var l = c.sol(r3.v()); c.line(['m', xh + ' \\;\\mid ' + ROOT[3] + ' \\;\\Rightarrow\\; ' + l + ' = ' + valTex(r3)]); return; }
    if (u.sgn() < 0) { c.line(['m', xh + ' \\;\\Rightarrow\\;'], ['t', ' keine Lösung']); return; }
    if (u.isZero()) { var l0 = c.sol(0); c.line(['m', xh + ' \\;\\Rightarrow\\; ' + l0 + ' = 0']); return; }
    var r = nthRoot(u, 2), la, lb;
    if (r) { la = c.sol(r.v()); lb = c.sol(-r.v()); c.line(['m', xh + ' \\;\\mid ' + ROOT[2] + ' \\;\\Rightarrow\\; ' + la + ' = ' + valTex(r) + ',\\; ' + lb + ' = ' + valTex(r.neg())]); return; }
    var w = Math.sqrt(u.v()); la = c.sol(w); lb = c.sol(-w);
    if (c.tr) c.line(['m', xh + ' \\;\\mid ' + ROOT[2] + ' \\;\\Rightarrow\\; ' + la + ' \\approx ' + c.approx(w) + ',\\; ' + lb + ' \\approx ' + c.approx(-w)]);
    else c.line(['m', xh + ' \\;\\mid ' + ROOT[2] + ' \\;\\Rightarrow\\; ' + la + ' = \\sqrt{' + valTex(u) + '},\\; ' + lb + ' = -\\sqrt{' + valTex(u) + '}']);
  });
}

/* Satz vom Nullprodukt */
function solveProduct(fs, c) {
  c.line(['m', '0 = ' + prodTex(fs)]);
  c.line(['m', '\\Rightarrow'], ['t', ' jeden Faktor = 0 setzen']);
  var names = { U: 'Umstellen', P: 'pq-Formel', A: 'Ausklammern', S: 'Substitution' };
  fs.forEach(function (f, i) {
    var k = classify(f);
    if (k === 'mono') { var l = c.sol(0); c.line(['t', 'Faktor ' + (i + 1) + ': '], ['m', l + ' = 0']); return; }
    var extra = (k === 'U' && maxE(f) === 1) ? '' : ' (' + names[k] + ')';
    c.line(['t', 'Faktor ' + (i + 1) + ':' + extra]);
    solvePoly(f, c);
  });
}

/* ---------- Eine Aufgabe lösen ---------- */
function solveTask(t, tr) {
  var c = new Ctx(tr);
  if (t.factors) solveProduct(t.factors, c);
  else if (t.kind === 'eq') {
    var L = t.L, R = t.R, poly = padd(L.poly, pscale(R.poly, -1));
    var Lp = ptex(L.poly), Rp = ptex(R.poly);
    if (classify(poly) === 'U' && isMono(L.poly) && maxE(R.poly) === 0) {
      // a x^n = k : direkt umstellen (vorher ggf. zusammenfassen)
      if (L.raw !== Lp || R.raw !== Rp) c.row(L.raw, R.raw);
      solvePower(poly, c, { fromEq: { l: Lp, r: Rp } });
    } else {
      if (L.raw !== Lp || R.raw !== Rp) { c.row(L.raw, R.raw); c.row(Lp, Rp, moveOp(R.poly)); }
      else c.row(L.raw, R.raw, moveOp(R.poly));
      solvePoly(poly, c);
    }
  } else solvePoly(t.poly, c);
  if (c.sols.length === 1) c.rows.forEach(function (r) { ['l', 'r'].forEach(function (k) { if (r[k]) r[k] = r[k].replace('x_{1}', 'x'); }); if (r.parts) r.parts.forEach(function (pp) { if (pp[0] === 'm') pp[1] = pp[1].replace('x_{1}', 'x'); }); });
  return c;
}

/* ---------- Aufgabentexte ---------- */
function taskTex(t) {
  if (t.factors) return (t.kind === 'f' ? 'f(x) = ' : '0 = ') + prodTex(t.factors);
  if (t.kind === 'eq') return t.L.raw + ' = ' + t.R.raw;
  return (t.kind === 'f' ? 'f(x) = ' : '0 = ') + ptex(t.poly);
}
function polyOf(t) { if (t.factors) return t.factors.reduce(function (a, b) { return pmul(a, b); }); if (t.kind === 'eq') return padd(t.L.poly, pscale(t.R.poly, -1)); return t.poly; }

/* ---------- Generatoren ---------- */
var NONSQ = [2, 3, 5, 6, 7, 10, 11];
function zf(R, d) { return d === 0 ? R.pick(['f', 'z']) : R.pick(['f', 'z']); }
function side(raw, poly) { return { raw: raw, poly: poly }; }
function distinctRoots(R, n, lo, hi, cond) {
  for (var tries = 0; tries < 200; tries++) {
    var r = [], ok = true;
    for (var i = 0; i < n; i++) { var x = R.nz(lo, hi); if (r.indexOf(x) >= 0) { ok = false; break; } r.push(x); }
    if (ok && (!cond || cond(r))) return r;
  }
  throw new Error('keine Wurzeln');
}

var GEN = {
  U: function (R, d, tr) {
    var s, a, k, x0;
    if (d === 0) {
      s = R.pick(['lin', 'quad', 'quad', 'cub']);
      if (s === 'lin') { a = R.int(2, 6); x0 = R.nz(-9, 9); return { kind: zf(R, d), poly: P([[1, a], [0, -a * x0]]), roots: [x0] }; }
      if (s === 'quad') { k = R.int(2, 9); a = R.int(1, 4); return { kind: zf(R, d), poly: P([[2, a], [0, -a * k * k]]), roots: [k, -k] }; }
      k = R.int(1, 4) * R.sign(); return { kind: zf(R, d), poly: P([[3, 1], [0, -k * k * k]]), roots: [k] };
    }
    if (d === 1) {
      s = R.pick(['linK', 'quadEq', 'cub', 'quart']);
      if (s === 'linK') {
        x0 = R.nz(-6, 6); a = R.int(2, 5); var b = R.nz(-6, 6), cc = R.int(1, a - 1), dd = a * (x0 - b) - cc * x0;
        return { kind: 'eq', L: side(a + '(x ' + (b > 0 ? '- ' + b : '+ ' + (-b)) + ')', P([[1, a], [0, -a * b]])), R: side(ptex(P([[1, cc], [0, dd]])), P([[1, cc], [0, dd]])), roots: [x0] };
      }
      if (s === 'quadEq') { a = R.int(2, 5); k = R.int(2, 8); return { kind: 'eq', L: side(a + 'x^{2}', P([[2, a]])), R: side(String(a * k * k), P([[0, a * k * k]])), roots: [k, -k] }; }
      if (s === 'cub') { a = R.int(2, 5); k = R.int(1, 3) * R.sign(); return { kind: zf(R, d), poly: P([[3, a], [0, -a * k * k * k]]), roots: [k] }; }
      k = R.int(1, 3); return { kind: zf(R, d), poly: P([[4, 1], [0, -Math.pow(k, 4)]]), roots: [k, -k] };
    }
    s = R.pick(['linFrac', 'quadRoot', 'quadFrac']);
    if (s === 'linFrac') {
      var q1, q2, c1, c2, r, sg;
      do { q1 = R.pick([2, 3, 4, 6]); q2 = R.pick([2, 3, 4, 6, 8]); c1 = F(R.int(1, 3), q1); c2 = F(R.int(1, 3), q2); sg = R.sign(); r = sg > 0 ? c1.add(c2) : c1.sub(c2); } while (r.isZero() || c1.isInt() || c2.isInt() || c1.eq(c2));
      x0 = r.d * R.int(1, 4) * R.sign(); var rhs = r.mul(x0);
      return { kind: 'eq', L: side(fracTex(c1) + 'x ' + (sg > 0 ? '+ ' : '- ') + fracTex(c2) + 'x', P([[1, r]])), R: side(fracTex(rhs), P([[0, rhs]])), roots: [x0] };
    }
    if (s === 'quadRoot') { var n = R.pick(NONSQ); a = R.int(1, 3); return { kind: zf(R, d), poly: P([[2, a], [0, -a * n]]), roots: [Math.sqrt(n), -Math.sqrt(n)] }; }
    k = R.pick([2, 4, 6, 8]); return { kind: zf(R, d), poly: P([[2, F(1, 2)], [0, -k * k / 2]]), roots: [k, -k] };
  },

  A: function (R, d) {
    var s, x0, a, k, r;
    if (d === 0) {
      x0 = R.nz(-9, 9);
      if (R.f() < 0.6) return { kind: zf(R, d), poly: P([[2, 1], [1, -x0]]), roots: [0, x0] };
      return { kind: zf(R, d), poly: P([[3, 1], [2, -x0]]), roots: [0, x0] };
    }
    if (d === 1) {
      s = R.pick(['ax', 'x3', 'ax3']);
      if (s === 'ax') { a = R.int(2, 5); x0 = R.nz(-6, 6); return { kind: zf(R, d), poly: P([[2, a], [1, -a * x0]]), roots: [0, x0] }; }
      k = R.int(2, 7); a = s === 'x3' ? 1 : R.int(2, 4);
      return { kind: zf(R, d), poly: P([[3, a], [1, -a * k * k]]), roots: [0, k, -k] };
    }
    s = R.pick(['pq', 'pq', 'half', 'x4']);
    if (s === 'pq') { r = distinctRoots(R, 2, -6, 6, function (z) { return z[0] + z[1] !== 0; }); return { kind: zf(R, d), poly: pshift(fromRoots(r), 1), roots: [0].concat(r) }; }
    if (s === 'half') { k = R.nz(-6, 6); return { kind: zf(R, d), poly: P([[2, F(1, 2)], [1, -k]]), roots: [0, 2 * k] }; }
    k = R.int(2, 5); return { kind: zf(R, d), poly: P([[4, 1], [2, -k * k]]), roots: [0, k, -k] };
  },

  N: function (R, d) {
    var r, k, a, b, n;
    if (d === 0) {
      if (R.f() < 0.7) { r = distinctRoots(R, 2, -9, 9); return { kind: zf(R, d), factors: [lin(r[0]), lin(r[1])], roots: r }; }
      r = distinctRoots(R, 3, -6, 6); return { kind: zf(R, d), factors: r.map(lin), roots: r };
    }
    if (d === 1) {
      var s = R.pick(['xk2', 'x', 'frac']);
      k = R.int(2, 7);
      if (s === 'xk2') { do { r = R.nz(-6, 6); } while (Math.abs(r) === k); return { kind: zf(R, d), factors: [lin(r), P([[2, 1], [0, -k * k]])], roots: [r, k, -k] }; }
      if (s === 'x') return { kind: zf(R, d), factors: [P([[1, 1]]), P([[2, 1], [0, -k * k]])], roots: [0, k, -k] };
      a = R.pick([2, 3]); do { b = R.nz(-9, 9); } while (b % a === 0); r = R.nz(-6, 6);
      return { kind: zf(R, d), factors: [P([[1, a], [0, -b]]), lin(r)], roots: [b / a, r] };
    }
    s = R.pick(['root', 'trap', 'pq']);
    if (s === 'root') { n = R.pick(NONSQ); a = R.int(2, 5); do { b = R.nz(-9, 9); } while (b % a === 0); return { kind: zf(R, d), factors: [P([[2, 1], [0, -n]]), P([[1, a], [0, b]])], roots: [Math.sqrt(n), -Math.sqrt(n), -b / a] }; }
    if (s === 'trap') { k = R.int(1, 9); r = R.nz(-8, 8); return { kind: zf(R, d), factors: [P([[2, 1], [0, k]]), lin(r)], roots: [r] }; }
    var rr = distinctRoots(R, 2, -6, 6, function (z) { return z[0] + z[1] !== 0; });
    do { r = R.nz(-6, 6); } while (rr.indexOf(r) >= 0);
    return { kind: zf(R, d), factors: [lin(r), fromRoots(rr)], roots: [r].concat(rr) };
  },

  P: function (R, d, tr) {
    var r, s, a, m, k;
    if (d === 0) { r = distinctRoots(R, 2, -9, 9, function (z) { return z[0] + z[1] !== 0; }); return { kind: zf(R, d), poly: fromRoots(r), roots: r }; }
    if (d === 1) {
      s = R.weighted([['div', 35], ['move', 35], ['D0', 15], ['no', 15]]);
      if (s === 'div') { a = R.pick([2, 3, -1, -2]); r = distinctRoots(R, 2, -7, 7, function (z) { return z[0] + z[1] !== 0; }); return { kind: zf(R, d), poly: fromRoots(r, a), roots: r }; }
      if (s === 'move') {
        r = distinctRoots(R, 2, -9, 9, function (z) { return z[0] + z[1] !== 0; }); var p = fromRoots(r), q = coef(p, 0);
        return { kind: 'eq', L: side(ptex(P([[2, 1], [1, coef(p, 1)]])), P([[2, 1], [1, coef(p, 1)]])), R: side(fracTex(q.neg()), P([[0, q.neg()]])), roots: r };
      }
      if (s === 'D0') { m = R.nz(-8, 8); return { kind: zf(R, d), poly: fromRoots([m, m]), roots: [m] }; }
      m = R.nz(-4, 4); k = R.int(1, 6); return { kind: zf(R, d), poly: P([[2, 1], [1, -2 * m], [0, m * m + k]]), roots: [] };
    }
    s = tr ? R.pick(['binom', 'half', 'root', 'dec']) : R.pick(['binom', 'half', 'root']);
    if (s === 'binom') {
      var sx;
      do { m = R.nz(-5, 5); r = distinctRoots(R, 2, -7, 7, function (z) { return z[0] + z[1] !== 0; }); sx = 2 * m + r[0] + r[1]; } while (sx === 0);
      var t = m * m - r[0] * r[1];
      return { kind: 'eq', L: side('(x ' + (m > 0 ? '+ ' + m : '- ' + (-m)) + ')^{2}', P([[2, 1], [1, 2 * m], [0, m * m]])), R: side(ptex(P([[1, sx], [0, t]])), P([[1, sx], [0, t]])), roots: r };
    }
    if (s === 'half') { r = distinctRoots(R, 2, -8, 8, function (z) { return (z[0] + z[1]) % 2 === 0 && z[0] + z[1] !== 0 && (z[0] * z[1]) % 2 === 0; }); return { kind: zf(R, d), poly: fromRoots(r, F(1, 2)), roots: r }; }
    if (s === 'root') { m = R.nz(-4, 4); var n = R.pick(NONSQ); return { kind: zf(R, d), poly: P([[2, 1], [1, -2 * m], [0, m * m - n]]), roots: [m + Math.sqrt(n), m - Math.sqrt(n)] }; }
    var pp, qq, D;
    do { pp = F(R.pick([1, 3, 5, -1, -3, -5]), 2); qq = R.nz(-6, 6); D = pp.v() * pp.v() / 4 - qq; } while (D <= 0 || nthRoot(F(pp.n * pp.n - 16 * qq, 16), 2));
    var w = Math.sqrt(D), mm = -pp.v() / 2;
    return { kind: zf(R, d), poly: P([[2, 1], [1, pp], [0, qq]]), roots: [mm + w, mm - w], needTR: true };
  },

  S: function (R, d) {
    var ab, a, c, k, mn;
    if (d === 0) { ab = distinctRoots(R, 2, 1, 4); a = ab[0]; var b = ab[1]; return { kind: zf(R, d), poly: P([[4, 1], [2, -(a * a + b * b)], [0, a * a * b * b]]), roots: [a, -a, b, -b] }; }
    if (d === 1) {
      if (R.f() < 0.5) { a = R.int(1, 4); do { c = R.int(1, 6); } while (c === a * a); return { kind: zf(R, d), poly: P([[4, 1], [2, c - a * a], [0, -a * a * c]]), roots: [a, -a] }; }
      ab = distinctRoots(R, 2, 1, 3); k = R.pick([2, 3]); a = ab[0]; var bb = ab[1];
      return { kind: zf(R, d), poly: P([[4, k], [2, -k * (a * a + bb * bb)], [0, k * a * a * bb * bb]]), roots: [a, -a, bb, -bb] };
    }
    if (R.f() < 0.6) { mn = distinctRoots(R, 2, 1, 7, function (z) { return NONSQ.indexOf(z[0]) >= 0 && NONSQ.indexOf(z[1]) >= 0; }); return { kind: zf(R, d), poly: P([[4, 1], [2, -(mn[0] + mn[1])], [0, mn[0] * mn[1]]]), roots: [Math.sqrt(mn[0]), -Math.sqrt(mn[0]), Math.sqrt(mn[1]), -Math.sqrt(mn[1])] }; }
    ab = distinctRoots(R, 2, 1, 3); var a3 = Math.pow(ab[0], 3), b3 = Math.pow(ab[1], 3);
    return { kind: zf(R, d), poly: P([[6, 1], [3, -(a3 + b3)], [0, a3 * b3]]), roots: [ab[0], ab[1]], knobel: true };
  },

  I: function (R) {
    var r, p;
    do { r = distinctRoots(R, 3, -4, 4); p = fromRoots(r); } while (exps(p).length < 4);
    return { kind: 'z', poly: p, roots: r };
  }
};

var NAMES = { N: 'Satz vom Nullprodukt', U: 'Umstellen', A: 'Ausklammern', P: 'pq-Formel', S: 'Substitution', I: 'Indirektes Verfahren' };
var HINT = { N: 'Frage 1: Produkt = 0', U: 'Frage 2: nur ein Summand mit x', A: 'Frage 3: jeder Summand hat ein x', P: 'Frage 4: höchste Hochzahl 2', S: 'Frage 5: nur x⁴, x² und eine Zahl', I: 'Fragen 1 bis 5: immer nein' };

function makeTask(R, verf, d, tr) {
  for (var i = 0; i < 50; i++) {
    var t = GEN[verf](R, d, tr);
    if (t.needTR && !tr) continue;
    t.verf = verf; t.d = d;
    return t;
  }
  throw new Error('Generator ' + verf);
}

/* Verfahren erkennen: eine Zeile */
function makeRecog(R, verf, d) {
  var t, hint;
  if (verf === 'I') { t = GEN.I(R); hint = HINT.I; }
  else if (d >= 1 && verf === 'A' && R.f() < 0.35) {
    var k = R.int(2, 6);
    if (R.f() < 0.5) { t = { kind: 'z', poly: P([[4, 1], [2, -k * k]]) }; hint = 'Falle: Frage 3 kommt vor Frage 5'; }
    else { t = { kind: 'z', poly: P([[2, 1], [1, -k]]) }; hint = 'Falle: Frage 3 kommt vor Frage 4'; }
  } else {
    do { t = GEN[verf](R, d, false); } while (t.needTR || t.knobel);
    hint = HINT[verf];
  }
  t.verf = verf;
  if (t.kind === 'f') t.kind = 'z';
  if (t.kind === 'eq') hint = 'Schritt 1: 0 = ' + ptex(polyOf(t));
  return { tex: taskTex(t), verf: verf, hint: hint };
}

/* ---------- Grundlagen-Training ---------- */
function bruchItem(R, d) {
  var dens = [2, 3, 4, 5, 6, 8], terms = d === 2 ? 3 : 2, fs = [], sg = [1], q;
  for (var i = 0; i < terms; i++) { var den = R.pick(dens), num = d === 0 ? 1 : R.int(1, den - 1); fs.push(F(num, den)); if (i) sg.push(R.sign()); }
  var sum = F(0); fs.forEach(function (f, i) { sum = sum.add(f.mul(sg[i])); });
  if (sum.isZero() || fs.some(function (f, i) { return i && f.eq(fs[i - 1]); })) return null;
  var L = fs.reduce(function (a, f) { return a * f.d / gcd(a, f.d); }, 1);
  q = fs.map(function (f, i) { return (i ? (sg[i] > 0 ? ' + ' : ' - ') : '') + '\\frac{' + f.n + '}{' + f.d + '}x'; }).join('');
  var mid = fs.map(function (f, i) { return (i ? (sg[i] > 0 ? ' + ' : ' - ') : '') + '\\frac{' + f.n * L / f.d + '}{' + L + '}x'; }).join('');
  var res = sum.isInt() ? (sum.eq(1) ? 'x' : sum.eq(-1) ? '-x' : sum.n + 'x') : fracTex(sum) + 'x';
  return { q: q, s: (mid.replace(/\s/g, '') === q.replace(/\s/g, '') ? [] : ['= ' + mid]).concat(['= ' + res]) };
}
function klammerItem(R, d) {
  var a, b, c, e;
  if (d === 0) { a = R.int(2, 9); b = R.nz(-9, 9); return { q: a + '(x ' + (b > 0 ? '+ ' : '- ') + Math.abs(b) + ')', s: ['= ' + ptex(P([[1, a], [0, a * b]]))] }; }
  if (d === 1) { a = R.int(2, 6); b = R.int(2, 5); c = R.nz(-9, 9); return { q: '-' + a + '(' + b + 'x ' + (c > 0 ? '+ ' : '- ') + Math.abs(c) + ')', s: ['= ' + ptex(P([[1, -a * b], [0, -a * c]]))] }; }
  a = R.int(1, 3); b = R.nz(-5, 5); c = R.int(1, 3); e = R.nz(-5, 5);
  var p1 = P([[1, a], [0, b]]), p2 = P([[1, c], [0, e]]);
  return { q: '(' + ptex(p1) + ')(' + ptex(p2) + ')', s: ['= ' + ptex(P([[2, a * c]])) + (a * e >= 0 ? ' + ' : ' - ') + coefTex(F(a * e), 1) + 'x' + (b * c >= 0 ? ' + ' : ' - ') + coefTex(F(b * c), 1) + 'x' + (b * e >= 0 ? ' + ' : ' - ') + Math.abs(b * e), '= ' + ptex(pmul(p1, p2))] };
}
function binomItem(R, d) {
  var a, b, sg = R.sign(), p;
  if (d === 0) { b = R.int(1, 9); p = P([[1, 1], [0, sg * b]]); return { q: '(' + ptex(p) + ')^{2}', s: ['= ' + ptex(pmul(p, p))] }; }
  if (d === 1) {
    a = R.int(2, 5); b = R.int(1, 7);
    if (R.f() < 0.6) { p = P([[1, a], [0, sg * b]]); return { q: '(' + ptex(p) + ')^{2}', s: ['= ' + ptex(pmul(p, p))] }; }
    var p1 = P([[1, a], [0, b]]), p2 = P([[1, a], [0, -b]]); return { q: '(' + ptex(p1) + ')(' + ptex(p2) + ')', s: ['= ' + ptex(pmul(p1, p2))] };
  }
  a = R.int(1, 4); b = R.int(1, 7); p = P([[1, a], [0, sg * b]]);
  return { q: ptex(pmul(p, p)), s: ['= (' + ptex(p) + ')^{2}'] };
}
function potenzItem(R, d) {
  var a = R.int(2, 6), b = R.int(2, 5), k;
  if (d === 0) return R.f() < 0.5 ? { q: 'x^{' + a + '} \\cdot x^{' + b + '}', s: ['= x^{' + (a + b) + '}'] } : { q: '(x^{' + a + '})^{' + b + '}', s: ['= x^{' + a * b + '}'] };
  if (d === 1) {
    if (R.f() < 0.5) { var big = a + b; return { q: '\\frac{x^{' + big + '}}{x^{' + b + '}}', s: ['= x^{' + a + '}'] }; }
    k = R.int(2, 4); b = R.int(2, 3); return { q: '(' + k + 'x^{' + a + '})^{' + b + '}', s: ['= ' + Math.pow(k, b) + 'x^{' + a * b + '}'] };
  }
  k = R.int(2, 3); var c = R.int(1, 4);
  return { q: '(' + k + 'x^{' + a + '})^{2} \\cdot x^{' + c + '}', s: ['= ' + k * k + 'x^{' + 2 * a + '} \\cdot x^{' + c + '}', '= ' + k * k + 'x^{' + (2 * a + c) + '}'] };
}
function termeItem(R, d) {
  var a = R.nz(-9, 9), b = R.nz(-9, 9), c = R.nz(-9, 9), e = R.nz(-9, 9), q, p;
  if (d === 0) { q = ptex(P([[1, a]])) + (b > 0 ? ' + ' : ' - ') + Math.abs(b) + (c > 0 ? ' + ' : ' - ') + coefTex(F(c), 1) + 'x' + (e > 0 ? ' + ' : ' - ') + Math.abs(e); p = P([[1, a + c], [0, b + e]]); }
  else if (d === 1) { q = ptex(P([[2, a]])) + (b > 0 ? ' + ' : ' - ') + coefTex(F(b), 1) + 'x' + (c > 0 ? ' + ' : ' - ') + coefTex(F(c), 2) + 'x^{2}' + (e > 0 ? ' + ' : ' - ') + coefTex(F(e), 1) + 'x'; p = P([[2, a + c], [1, b + e]]); }
  else { var k = R.int(2, 5); q = k + '(x ' + (b > 0 ? '+ ' : '- ') + Math.abs(b) + ')' + (c > 0 ? ' + ' : ' - ') + coefTex(F(c), 1) + 'x' + (e > 0 ? ' + ' : ' - ') + Math.abs(e); p = P([[1, k + c], [0, k * b + e]]); return { q: q, s: ['= ' + ptex(P([[1, k], [0, k * b]])) + (c > 0 ? ' + ' : ' - ') + coefTex(F(c), 1) + 'x' + (e > 0 ? ' + ' : ' - ') + Math.abs(e), '= ' + ptex(p)] }; }
  if (exps(p).length === 0) return null;
  return { q: q, s: ['= ' + ptex(p)] };
}
var GRUND = {
  bruch: { title: 'Fasse zusammen.', f: bruchItem },
  klammer: { title: 'Löse die Klammern auf.', f: klammerItem },
  binom: { title: 'Wende die binomischen Formeln an.', f: binomItem },
  potenz: { title: 'Vereinfache mit den Potenzgesetzen.', f: potenzItem },
  terme: { title: 'Fasse zusammen.', f: termeItem }
};
function makeGrund(R, type, d) {
  var items = [], seen = {};
  for (var i = 0; items.length < 4 && i < 80; i++) { var it = GRUND[type].f(R, d); if (it && !seen[it.q]) { seen[it.q] = 1; items.push(it); } }
  if (type === 'binom' && d === 2) { /* Rückwärts: Aufgabenstellung anders */ }
  return { type: type, title: type === 'binom' && d === 2 ? 'Schreibe als Quadrat einer Klammer.' : GRUND[type].title, items: items };
}

/* ---------- Blattnummer: 6 Stellen = Einstellungen + Variante ---------- */
var VERF = ['mix', 'N', 'U', 'A', 'P', 'S'], CNT = [4, 6, 8, 12], VAR = 2314;
function encode(s) { var cfg = ((((s.v * 3 + s.d) * 2 + (s.tr ? 1 : 0)) * 4 + s.c) * 3 + s.fmt); return String(cfg * VAR + s.seed).padStart(6, '0'); }
function decode(code) {
  var n = parseInt(String(code).replace(/\D/g, ''), 10); if (isNaN(n) || n < 0 || n > 999999) return null;
  var cfg = Math.floor(n / VAR), seed = n % VAR; if (cfg >= 432) return null;
  var fmt = cfg % 3; cfg = Math.floor(cfg / 3); var c = cfg % 4; cfg = Math.floor(cfg / 4); var tr = cfg % 2 === 1; cfg = Math.floor(cfg / 2); var d = cfg % 3; var v = Math.floor(cfg / 3);
  return { v: v, d: d, tr: tr, c: c, fmt: fmt, seed: seed };
}

/* ---------- Ein ganzes Blatt ---------- */
function makeSheet(s) {
  var R = makeRng(s.seed * 7919 + parseInt(encode(s), 10)), n = CNT[s.c], verf = VERF[s.v], i;
  var sheet = { code: encode(s), s: s, recog: [], tasks: [], grund: [] };
  var fmt = verf === 'mix' ? s.fmt : 0;
  if (fmt === 1 || fmt === 2) {
    var rows = fmt === 1 ? { 4: 8, 6: 10, 8: 12, 12: 13 }[n] : 6, pool = [];
    while (pool.length < rows) pool = pool.concat(R.shuffle(['N', 'U', 'A', 'P', 'S', 'I']));
    pool = pool.slice(0, rows);
    for (i = 0; i < rows; i++) sheet.recog.push(makeRecog(R, pool[i], s.d));
  }
  if (fmt === 0 || fmt === 2) {
    var list = [];
    if (verf === 'mix') { while (list.length < n) list = list.concat(R.shuffle(['N', 'U', 'A', 'P', 'S'])); list = list.slice(0, n); }
    else for (i = 0; i < n; i++) list.push(verf);
    var seen = {};
    list.forEach(function (v) {
      var t, key, tries = 0;
      do { t = makeTask(R, v, s.d, s.tr); key = taskTex(t); tries++; } while (seen[key] && tries < 30);
      seen[key] = 1; t.tex = key; sheet.tasks.push(t);
    });
    // Aufteilen: Aufgabe "Nullstellen" (f) und "Löse die Gleichung" (0 = …, a = b) – beide Gruppen mit gerader Anzahl
    var others = sheet.tasks.filter(function (t) { return t.kind !== 'eq'; }), E = sheet.tasks.length - others.length;
    var z = E % 2 ? 1 : 0; while (z + 2 <= Math.floor(others.length / 2) && (E + z + 2) <= sheet.tasks.length / 2 + 1) z += 2;
    if (others.length - z < 0) z = others.length;
    others.forEach(function (t, i) { t.kind = i < others.length - z ? 'f' : 'z'; t.tex = taskTex(t); });
  }
  var g = fmt === 1 ? 1 : { 4: 1, 6: 2, 8: 2, 12: 3 }[n];
  if (fmt === 2) g = 1;
  var types = R.shuffle(['bruch', 'klammer', 'binom', 'potenz', 'terme']);
  if (types.indexOf('bruch') > 0 && R.f() < 0.5) { types.splice(types.indexOf('bruch'), 1); types.unshift('bruch'); }
  for (i = 0; i < g; i++) sheet.grund.push(makeGrund(R, types[i], s.d));
  return sheet;
}

/* Ein einzelnes Beispiel desselben Typs (Hilfe) */
function oneTask(verf, d, tr, seed) { var R = makeRng(seed); var t = makeTask(R, verf, d, tr); t.tex = taskTex(t); return t; }

return { makeSheet: makeSheet, solveTask: solveTask, taskTex: taskTex, polyOf: polyOf, pval: pval, encode: encode, decode: decode,
  oneTask: oneTask, NAMES: NAMES, VERF: VERF, CNT: CNT, VAR: VAR, F: F, P: P, ptex: ptex, makeRng: makeRng };
})();
if (typeof module !== 'undefined') module.exports = MT;
