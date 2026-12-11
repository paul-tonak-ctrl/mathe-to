// Prüft alle Themen (test/themen/<slug>.js), das Themenverzeichnis und die Blattnummern mit Themen-Kennung.
// Aufruf: node test/test.js   (muss 0 Fehler melden, bevor gepusht wird)
const fs = require('fs');
const crypto = require('crypto');
const path = require('path');

const THEMEN = require('../src/themen.js');
global.MT_THEMEN = THEMEN;
const MTC = require('../src/shared/core.js');

let bad = 0, count = 0;
const fail = msg => { console.log('FEHLER', msg); bad++; };

/* Themenverzeichnis: Kennungen eindeutig, fertige Themen haben Seite, Generator und Test */
const ids = new Set(), slugs = new Set();
for (const t of THEMEN.alle()) {
  if (t.fertig && t.id === undefined) fail(`„${t.titel}“ ist fertig und braucht eine Kennung (id)`);
  if (t.id !== undefined) {
    if (!Number.isInteger(t.id) || t.id < 1 || t.id > 99) fail(`Kennung ${t.id} bei „${t.titel}“ muss 1 bis 99 sein`);
    if (ids.has(t.id)) fail(`Kennung ${t.id} doppelt`); ids.add(t.id);
  }
  if (!/^[a-z0-9-]+$/.test(t.slug || '')) fail(`Adresse „${t.slug}“ bei „${t.titel}“: nur a–z, 0–9, -`);
  const key = t.klasse + '/' + t.slug; if (slugs.has(key)) fail(`Adresse ${key} doppelt`); slugs.add(key);
  if (t.fertig) for (const f of [`src/themen/${t.slug}/app.html`, `src/themen/${t.slug}/gen.js`, `test/themen/${t.slug}.js`])
    if (!fs.existsSync(path.join(__dirname, '..', f))) fail(`„${t.titel}“ ist fertig, aber ${f} fehlt`);
  if (t.fertig && (!Number.isInteger(t.version) || t.version < 1 || t.version > 26 || typeof t.eingefroren !== 'boolean'))
    fail(`„${t.titel}“ ist fertig und braucht version (1 bis 26) und eingefroren (true/false)`);
}

/* Blattnummer mit Themen-Kennung */
const nr = [['1-482193', 1, 1, '482193'], ['#1-482193', 1, 1, '482193'], ['1482193', 1, 1, '482193'], ['12-000042', 12, 1, '000042'],
  ['12000042', 12, 1, '000042'], ['482193', null, 1, '482193'], [' 1 – 482193 ', 1, 1, '482193'],
  ['1b-482193', 1, 2, '482193'], ['#1B-482193', 1, 2, '482193'], ['1b482193', 1, 2, '482193'], ['12c-000042', 12, 3, '000042'], ['1a-482193', 1, 1, '482193']];
for (const [s, id, ver, code] of nr) { const p = MTC.parseNr(s); count++; if (!p || p.id !== id || p.ver !== ver || p.code !== code) fail(`Blattnummer „${s}“ gelesen als ${JSON.stringify(p)}`); }
for (const s of ['', '12345', '123-45', 'abc', '123456789', 'b482193', '1bb-482193', '1-48219x']) { count++; if (MTC.parseNr(s)) fail(`„${s}“ dürfte keine Blattnummer sein`); }
if (MTC.fmtNr(1, '000123') !== '1-000123' || MTC.fmtNr(1, '000123', 1) !== '1-000123' || MTC.fmtNr(1, '000123', 2) !== '1b-000123') fail('fmtNr');
for (const v of [1, 2, 3, 26]) { count++; const p = MTC.parseNr(MTC.fmtNr(7, '123456', v)); if (!p || p.ver !== v) fail(`Version ${v} hin und zurück`); }
if (MTC.themaUrl('../../', MTC.thema(1), '1-000123') !== '../../10/gleichungen/?nr=1-000123') fail('themaUrl');

/* Gemeinsame Bausteine */
for (const f of fs.readdirSync(path.join(__dirname, 'shared'))) {
  const r = require(`./shared/${f}`)();
  console.log(`${r.name}: ${r.count} Prüfungen, ${r.bad} Fehler`);
  count += r.count; bad += r.bad;
}

/* Jedes fertige Thema mit seinem eigenen Test */
for (const t of THEMEN.alle()) {
  if (!t.fertig) continue;
  const r = require(`./themen/${t.slug}.js`)();
  console.log(`${r.name}: ${r.count} Aufgaben geprüft, ${r.bad} Fehler`);
  count += r.count; bad += r.bad;
}

/* Schnappschuss: Blätter hinter alten Nummern dürfen sich nicht ändern, sobald ein Thema eingefroren ist.
   Stichprobe: jede 997. Nummer, Fingerabdruck des ganzen Blatts (Aufgaben, Lösungen, Grundlagen). */
const snapDir = path.join(__dirname, 'snapshots');
for (const t of THEMEN.alle()) {
  if (!t.fertig) continue;
  const MT = require(`../src/themen/${t.slug}/gen.js`);
  const print = code => crypto.createHash('sha1').update(JSON.stringify(MT.makeSheet(MT.decode(code)))).digest('hex').slice(0, 12);
  const now = {};
  for (let n = 0; n < 1e6; n += 997) { const code = String(n).padStart(6, '0'); if (MT.decode(code)) now[code] = print(code); }
  const codes = Object.keys(now);
  for (const c of codes.slice(0, 30)) if (print(c) !== now[c]) fail(`${t.titel}: Blatt ${c} ist nicht jedes Mal gleich (Zufall ohne Blattnummer?)`);
  const file = path.join(snapDir, `${t.slug}-v${t.version}.json`);
  const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
  const changed = old ? codes.filter(c => old[c] !== now[c]).concat(Object.keys(old).filter(c => !(c in now))) : codes;
  count += codes.length;
  if (t.eingefroren) {
    if (!old) fail(`${t.titel}: Schnappschuss ${path.basename(file)} fehlt`);
    else if (changed.length) fail(`${t.titel}: ${changed.length} Blätter von Version ${t.version} haben sich verändert (z. B. #${MTC.fmtNr(t.id, changed[0], t.version)}). Alte Nummern müssen dasselbe Blatt liefern: Generator-Version erhöhen und alten Generator behalten (CLAUDE.md, Versionen).`);
  } else if (changed.length) {
    fs.mkdirSync(snapDir, { recursive: true });
    fs.writeFileSync(file, JSON.stringify(now, null, 0).replace(/,"/g, ',\n"') + '\n');
    console.log(`${t.titel}: Schnappschuss ${path.basename(file)} ${old ? `aktualisiert (${changed.length} Blätter geändert, Thema noch nicht eingefroren)` : 'angelegt'}`);
  }
}

console.log(`Gesamt: ${count} Prüfungen, ${bad} Fehler`);
process.exit(bad ? 1 : 0);
