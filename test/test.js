// Prüft alle Themen (test/themen/<slug>.js), das Themenverzeichnis und die Blattnummern mit Themen-Kennung.
// Aufruf: node test/test.js   (muss 0 Fehler melden, bevor gepusht wird)
const fs = require('fs');
const path = require('path');

const THEMEN = require('../src/themen.js');
global.MT_THEMEN = THEMEN;
const MTC = require('../src/shared/core.js');

let bad = 0, count = 0;
const fail = msg => { console.log('FEHLER', msg); bad++; };

/* Themenverzeichnis: Kennungen eindeutig, fertige Themen haben Seite, Generator und Test */
const ids = new Set(), slugs = new Set();
for (const k of THEMEN.klassen) for (const t of k.themen) {
  if (!Number.isInteger(t.id) || t.id < 1 || t.id > 99) fail(`Kennung ${t.id} bei „${t.titel}“ muss 1 bis 99 sein`);
  if (ids.has(t.id)) fail(`Kennung ${t.id} doppelt`); ids.add(t.id);
  const key = k.k + '/' + t.slug; if (slugs.has(key)) fail(`Adresse ${key} doppelt`); slugs.add(key);
  if (t.fertig) for (const f of [`src/themen/${t.slug}/app.html`, `src/themen/${t.slug}/gen.js`, `test/themen/${t.slug}.js`])
    if (!fs.existsSync(path.join(__dirname, '..', f))) fail(`„${t.titel}“ ist fertig, aber ${f} fehlt`);
}

/* Blattnummer mit Themen-Kennung */
const nr = [['1-482193', 1, '482193'], ['#1-482193', 1, '482193'], ['1482193', 1, '482193'], ['12-000042', 12, '000042'],
  ['12000042', 12, '000042'], ['482193', null, '482193'], [' 1 – 482193 ', 1, '482193']];
for (const [s, id, code] of nr) { const p = MTC.parseNr(s); count++; if (!p || p.id !== id || p.code !== code) fail(`Blattnummer „${s}“ gelesen als ${JSON.stringify(p)}`); }
for (const s of ['', '12345', '123-45', 'abc', '123456789']) { count++; if (MTC.parseNr(s)) fail(`„${s}“ dürfte keine Blattnummer sein`); }
if (MTC.fmtNr(1, '000123') !== '1-000123') fail('fmtNr');
if (MTC.themaUrl('../../', MTC.thema(1), '1-000123') !== '../../10/gleichungen/?nr=1-000123') fail('themaUrl');

/* Gemeinsame Bausteine */
for (const f of fs.readdirSync(path.join(__dirname, 'shared'))) {
  const r = require(`./shared/${f}`)();
  console.log(`${r.name}: ${r.count} Prüfungen, ${r.bad} Fehler`);
  count += r.count; bad += r.bad;
}

/* Jedes fertige Thema mit seinem eigenen Test */
for (const k of THEMEN.klassen) for (const t of k.themen) {
  if (!t.fertig) continue;
  const r = require(`./themen/${t.slug}.js`)();
  console.log(`${r.name}: ${r.count} Aufgaben geprüft, ${r.bad} Fehler`);
  count += r.count; bad += r.bad;
}

console.log(`Gesamt: ${count} Prüfungen, ${bad} Fehler`);
process.exit(bad ? 1 : 0);
