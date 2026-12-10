// Prüft die Aufgabengeneratoren: jede Lösung wird eingesetzt, keine Lösung darf fehlen,
// und jede Blattnummer muss sich wieder in dieselben Einstellungen zurückrechnen lassen.
// Wird von test/test.js aufgerufen.
const MT = require('../../src/themen/gleichungen/gen.js');

module.exports = function () {

let bad = 0, count = 0;
const dump = c => c.rows.map(r => r.t === 'row' ? `  ${r.l} ${r.rel} ${r.r}   | ${r.op}` : '  ' + r.parts.map(p => p[1]).join('')).join('\n');

for (let v = 0; v < 6; v++) for (let d = 0; d < 3; d++) for (const tr of [false, true]) for (let c = 0; c < 4; c++) for (let fmt = 0; fmt < 3; fmt++) {
  if (v > 0 && fmt > 0) continue;
  for (let k = 0; k < 25; k++) {
    const s = { v, d, tr, c, fmt, seed: (k * 97) % MT.VAR };
    const back = MT.decode(MT.encode(s));
    if (JSON.stringify(back) !== JSON.stringify(s)) { console.log('Blattnummer falsch', s, back); bad++; }
    let sh;
    try { sh = MT.makeSheet(s); } catch (e) { console.log('Fehler beim Erzeugen', JSON.stringify(s), e.message); bad++; continue; }
    for (const t of sh.tasks) {
      count++;
      let cx;
      try { cx = MT.solveTask(t, tr); } catch (e) { console.log('Fehler beim Lösen', t.tex, e.message); bad++; continue; }
      const poly = MT.polyOf(t);
      const roots = t.roots.slice().sort((a, b) => a - b);
      const got = [...new Set(cx.sols.map(x => Math.round(x * 1e6) / 1e6))].sort((a, b) => a - b);
      const sameRoots = roots.length === got.length && roots.every((r, i) => Math.abs(r - got[i]) < 1e-6);
      const probe = cx.sols.every(x => Math.abs(MT.pval(poly, x)) < 1e-6 * (1 + Math.abs(x)) ** 6);
      if (!sameRoots || !probe) { bad++; if (bad < 15) console.log('FALSCH', t.verf, t.d, t.tex, 'erwartet', roots, 'gefunden', got, '\n' + dump(cx)); }
    }
    for (const g of sh.grund) if (g.items.length < 4) { console.log('Grundlagen zu kurz', g.type, d); bad++; }
  }
}
  return { name: 'Gleichungen lösen', count, bad };
};
