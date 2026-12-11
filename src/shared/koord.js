/* mathe-to · Koordinatensystem als SVG (Funktionen, trigonometrische Funktionen, Exponentialfunktionen)
   Läuft im Browser und in Node (liefert nur Text, braucht kein KaTeX).
   Maße im SVG in 0,1 mm (ein Kästchen = 5 mm = 50). Das Bild ist immer ganze Kästchen groß und der
   Ursprung liegt auf einer Karolinie; Ränder wachsen von selbst, wenn Beschriftungen Platz brauchen.

   MTK.draw({
     x: { min: 0, max: 2*Math.PI, pi: 2, box: 3 },      // Schritt π/2, ein Schritt = 3 Kästchen, Beschriftung ½π, π, 3/2π … (π hinter dem Bruch)
     y: { min: -1.5, max: 1.5, step: .5, box: 1, every: 2 },   // Schritt 0,5 = 1 Kästchen, nur jede 2. Marke beschriften
     graphs: [{ f: Math.sin, label: 'f', at: [2, 1.1] }],
     points: [{ x: Math.PI/2, y: 1, label: 'H' }],
     lines:  [{ y: -1, dash: true }],                   // auch { x: … } oder { x1, y1, x2, y2 }
     lsg: true                                          // Lösungsfarbe (dunkelblau) für Graphen, Punkte, Linien
   })  ->  { svg, w, h }   (w, h in mm)

   Achse: min, max, step (Abstand der Marken), box (Kästchen je Schritt), every (jede n-te Marke beschriften),
          pi (Schritt = π/pi, Beschriftung in Vielfachen von π), deg (Beschriftung mit °), labels (false = keine Zahlen),
          name ('x', 'y', 't' …).
   Weitere: pad (Kästchen Rand, Standard 1), grid (false = ohne eigenes Karo),
            zero (true/false: „0“ am Ursprung; Standard: nur wenn beschriftete Marken auf beiden Achsen mind. 1 cm auseinander),
            texts: [{ x, y, t, anchor, it }] */
var MTK = (function () {
'use strict';
const B = 50, INK = '#111', LSG = '#0f2a78', GRID = '#d9d9d9', FRAME = '#9a9a9a';
const FS = 32, FF = 25;                                   // Schrift der Beschriftung bzw. der Bruchteile (0,1 mm ≈ 9 pt / 7 pt)
const MAIN = 'KaTeX_Main,"Times New Roman",serif', MATH = 'KaTeX_Math,"Times New Roman",serif';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const r1 = v => Math.round(v * 10) / 10;
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const dflt = (v, d) => v === undefined || v === null ? d : v;

/* Zahl mit Dezimalkomma, höchstens 4 Nachkommastellen (ohne Vorzeichen, das setzt lab()) */
function num(v) { return String(+Math.abs(v).toFixed(4)).replace('.', ','); }

/* Beschriftung der k-ten Marke: { neg, n, d, s } – d > 0 heißt Bruch n/d, s steht dahinter (π) */
function tick(a, k) {
  if (a.pi) {
    const g = gcd(k, a.pi), n = k / g, d = a.pi / g;
    if (d === 1) return { neg: n < 0, n: (Math.abs(n) === 1 ? '' : Math.abs(n)) + 'π', d: 0 };
    return { neg: n < 0, n: String(Math.abs(n)), d: d, s: 'π' };                  // ½π, 3/2π: π hinter dem Bruch
  }
  const v = k * a.step;
  return { neg: v < 0 && Math.abs(v) > 1e-9, n: num(v) + (a.deg ? '°' : ''), d: 0 };
}

/* Breite eines Textes (Schätzung nach den KaTeX-Zeichenbreiten), für Ränder und Bruchstriche */
const CW = { '−': .778, ',': .278, '°': .5, 'π': .57, ' ': .25, '1': .5 };
const tw = (s, fs) => [...String(s)].reduce((w, c) => w + (CW[c] || .5), 0) * fs;

function axis(a, name) {
  a = Object.assign({ min: -1, max: 1, step: 1, box: 1, every: 1, pi: 0, deg: false, labels: true, name: name }, a);
  if (a.pi) a.step = Math.PI / a.pi;
  if (!(a.max > a.min) || !(a.step > 0) || !(a.box > 0)) throw new Error('Achse ' + name + ': min < max, step > 0, box > 0');
  return a;
}

function draw(spec) {
  const ax = axis(spec.x, 'x'), ay = axis(spec.y, 'y'), col = spec.lsg ? LSG : INK;
  const sx = ax.box * B / ax.step, sy = ay.box * B / ay.step;           // SVG-Einheiten je Einheit
  const X = v => r1(v * sx), Y = v => r1(-v * sy);
  const x0 = X(ax.min), x1 = X(ax.max), y0 = Y(ay.max), y1 = Y(ay.min);  // Datenbereich, y0 oben
  const ox = clamp(0, ax.min, ax.max), oy = clamp(0, ay.min, ay.max);   // dort kreuzen sich die Achsen
  const cx = X(ox), cy = Y(oy);
  const bb = [x0, x1, y0, y1];
  const ext = (a, b, c, d) => { bb[0] = Math.min(bb[0], a); bb[1] = Math.max(bb[1], b); bb[2] = Math.min(bb[2], c); bb[3] = Math.max(bb[3], d); };

  /* Text; π immer kursiv wie in LaTeX. Weißer Rand, damit Zahlen auf dem Karo lesbar bleiben */
  function T(x, y, s, anchor, o) {
    o = o || {};
    const fs = o.fs || FS, w = tw(s, fs), l = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x;
    ext(l, l + w, y - .72 * fs, y + .22 * fs);
    const body = esc(s).replace(/π/g, `<tspan font-family='${MATH}' font-style="italic">π</tspan>`).replace(/°/g, '<tspan dx="-3">°</tspan>');
    return `<text x="${r1(x)}" y="${r1(y)}"${anchor ? ` text-anchor="${anchor}"` : ''}${fs !== FS ? ` font-size="${fs}"` : ''}${o.it ? ` font-family='${MATH}' font-style="italic"` : ''}${o.col ? ` fill="${o.col}"` : ''}>${body}</text>`;
  }
  const fw = l => Math.max(tw(l.n, FF), tw(l.d, FF)) + 6;                                     // Breite des Bruchs
  const lw = l => l.d ? fw(l) + (l.s ? tw(l.s, FS) + 2 : 0) : tw(l.n, FS);                  // Breite ohne Minus
  /* Marken-Beschriftung, ym = senkrechte Mitte; 'middle': Zahl mittig (Minus hängt links davor), 'end': rechtsbündig */
  function lab(l, x, ym, anchor) {
    const bw = lw(l);
    const left = anchor === 'end' ? x - bw : x - bw / 2, c = left + bw / 2;
    let o = l.neg ? T(left - 1, ym + (l.d ? 8 : 11), '−', 'end') : '';
    if (!l.d) return o + T(c, ym + 11, l.n, 'middle');
    const w = fw(l), fc = left + w / 2, ml = l.neg ? 27 : 0;                    // weiße Fläche: Linien (z. B. Polstellen) laufen nicht durch den Bruch
    return `<rect x="${r1(left - ml - 1)}" y="${r1(ym - 23)}" width="${r1(bw + ml + 2)}" height="50" fill="#fff"/>` + o + T(fc, ym - 5, l.n, 'middle', { fs: FF }) + `<path d="M${r1(left + 1)} ${r1(ym)}H${r1(left + w - 1)}" stroke="${INK}" stroke-width="2"/>` + T(fc, ym + 22, l.d, 'middle', { fs: FF })
      + (l.s ? T(left + w + 2, ym + 8, l.s, 'start') : '');
  }
  const marks = a => { const k = []; for (let i = Math.ceil(a.min / a.step - 1e-9); i <= Math.floor(a.max / a.step + 1e-9); i++) k.push(i); return k; };

  /* Achsen mit Pfeil, Marken und Beschriftung */
  let labs = '', axes = '';
  const km = Math.floor(ax.max / ax.step + 1e-9), lm = ax.labels && km % ax.every === 0 && Math.abs(km * ax.step - ax.max) < 1e-9 && Math.abs(ax.max - ox) > 1e-9;
  const xs = cx === x0 ? x0 : x0 - 20, xt = x1 + (lm ? Math.max(40, Math.ceil(lw(tick(ax, km)) / 2) + 30) : 40), ys = cy === y1 ? y1 : y1 + 20, yt = y0 - 40;
  axes += `<path d="M${xs} ${cy}H${xt - 20}M${cx} ${ys}V${yt + 20}"/>`;
  axes += `<path d="M${xt} ${cy}l-24 -8v16zM${cx} ${yt}l-8 24h16z" fill="${INK}" stroke="none"/>`;
  let tk = '';
  for (const k of marks(ax)) {
    const v = k * ax.step; if (Math.abs(v - ox) < 1e-9) continue;
    const px = X(v); tk += `M${px} ${cy - 10}v20`;
    if (ax.labels && k % ax.every === 0) { const l = tick(ax, k); labs += lab(l, px, cy + (l.d ? 34 : 25), 'middle'); }
  }
  for (const k of marks(ay)) {
    const v = k * ay.step; if (Math.abs(v - oy) < 1e-9) continue;
    const py = Y(v); tk += `M${cx - 10} ${py}h20`;
    if (ay.labels && k % ay.every === 0) labs += lab(tick(ay, k), cx - 13, py, 'end');
  }
  if (tk) axes += `<path d="${tk}"/>`;
  const roomy = ax.box * ax.every >= 2 && ay.box * ay.every >= 2;                    // bei 5 mm je Einheit wird es am Ursprung zu eng
  if (dflt(spec.zero, roomy) && ax.labels && ay.labels && ox === 0 && oy === 0) labs += T(cx - 8, cy + 36, '0', 'end');
  labs += T(xt, cy - 13, ax.name, 'end', { it: true }) + T(cx + 14, yt + 22, ay.name, 'start', { it: true });

  /* Graphen und Linien auf den Datenbereich zugeschnitten; darüber Achsen, Beschriftung (weißer Rand), Punkte */
  let clip = '', top = '';
  for (const g of spec.graphs || []) {
    const a = Math.max(dflt(g.from, ax.min), ax.min), b = Math.min(dflt(g.to, ax.max), ax.max);
    const n = Math.max(2, Math.ceil((b - a) * sx / 5)), far = (y1 - y0) * 3;
    let d = '', prev = null;
    for (let i = 0; i <= n; i++) {
      const xv = a + (b - a) * i / n, yv = g.f(xv), py = -yv * sy;
      if (!isFinite(py)) { prev = null; continue; }
      const jump = prev !== null && Math.abs(py - prev) > y1 - y0;            // Polstelle (z. B. tan): nicht verbinden
      d += (prev === null || jump ? 'M' : 'L') + r1(xv * sx) + ' ' + r1(clamp(py, y0 - far, y1 + far));
      prev = py;
    }
    const c = g.col || col;
    if (d) clip += `<path d="${d}" fill="none" stroke="${c}" stroke-width="${g.w || 4}"${g.dash ? ' stroke-dasharray="14 9"' : ''}/>`;
    if (g.label) top += T(X(g.at[0]), Y(g.at[1]), g.label, g.anchor || 'start', { it: /^[a-zA-Z]$/.test(g.label), col: c });
  }
  for (const l of spec.lines || []) {
    const p = l.x !== undefined ? [l.x, ay.min, l.x, ay.max] : l.y !== undefined ? [ax.min, l.y, ax.max, l.y] : [l.x1, l.y1, l.x2, l.y2];
    clip += `<path d="M${X(p[0])} ${Y(p[1])}L${X(p[2])} ${Y(p[3])}" stroke="${l.col || col}" stroke-width="${l.w || 3}"${l.dash ? ' stroke-dasharray="12 8"' : ''}/>`;
  }
  const OFF = { r: [14, 11, 'start'], l: [-14, 11, 'end'], o: [0, -14, 'middle'], u: [0, 36, 'middle'],
    ro: [12, -10, 'start'], lo: [-12, -10, 'end'], ru: [12, 32, 'start'], lu: [-12, 32, 'end'] };
  for (const p of spec.points || []) {
    const px = X(p.x), py = Y(p.y), c = p.col || col;
    top += p.mark === 'x' ? `<path d="M${px - 9} ${py - 9}l18 18m0 -18l-18 18" stroke="${c}" stroke-width="4"/>` : `<circle cx="${px}" cy="${py}" r="9" fill="${c}" stroke="#fff" stroke-width="2"/>`;
    if (p.label) { const o = OFF[p.pos || 'ro']; top += T(px + o[0], py + o[1], p.label, o[2], { col: c }); }
  }
  for (const t of spec.texts || []) top += T(X(t.x), Y(t.y), t.t, t.anchor || 'start', { it: t.it, col: t.col || col });

  /* Größe in ganzen Kästchen: Datenbereich + Rand, mindestens so groß, dass alle Beschriftungen hineinpassen */
  const pad = dflt(spec.pad, 1), m = 4;
  const L = Math.min(Math.floor(x0 / B + 1e-9) - pad, Math.floor((bb[0] - m) / B));
  const R = Math.max(Math.ceil(x1 / B - 1e-9) + pad, Math.ceil((bb[1] + m) / B));
  const U = Math.min(Math.floor(y0 / B + 1e-9) - pad, Math.floor((bb[2] - m) / B));
  const D = Math.max(Math.ceil(y1 / B - 1e-9) + pad, Math.ceil((bb[3] + m) / B));
  const w = (R - L) * B, h = (D - U) * B;

  let grid = '';
  if (spec.grid !== false) {
    let g = ''; for (let i = L; i <= R; i++) g += `M${i * B} ${U * B}V${D * B}`; for (let j = U; j <= D; j++) g += `M${L * B} ${j * B}H${R * B}`;
    grid = `<path d="${g}" stroke="${GRID}" stroke-width="2.5"/><rect x="${L * B}" y="${U * B}" width="${w}" height="${h}" fill="none" stroke="${FRAME}" stroke-width="4.2"/>`;
  }
  const cw = x1 - x0 + 8, ch = y1 - y0 + 8;
  const svg = `<svg class="ks" xmlns="http://www.w3.org/2000/svg" viewBox="${L * B} ${U * B} ${w} ${h}" style="width:${w / 10}mm;height:${h / 10}mm" role="img" aria-label="Koordinatensystem">`
    + grid
    + `<svg x="${x0 - 4}" y="${y0 - 4}" width="${cw}" height="${ch}" viewBox="${x0 - 4} ${y0 - 4} ${cw} ${ch}" stroke-linecap="round" stroke-linejoin="round">${clip}</svg>`
    + `<g stroke="${INK}" stroke-width="3" fill="none">${axes}</g>`
    + `<g font-family='${MAIN}' font-size="${FS}" fill="${INK}" stroke="#fff" stroke-width="5" stroke-linejoin="round" paint-order="stroke">${labs}</g>`
    + (top ? `<g font-family='${MAIN}' font-size="${FS}" stroke-linejoin="round" paint-order="stroke">${top.replace(/<text /g, '<text stroke="#fff" stroke-width="6" ')}</g>` : '')
    + '</svg>';
  return { svg, w: w / 10, h: h / 10, L, R, U, D };
}

return { draw, svg: spec => draw(spec).svg, tick, num };
})();
if (typeof module !== 'undefined') module.exports = MTK;
