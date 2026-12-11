/* mathe-to · gemeinsame Helfer für alle Seiten (Startseite und Themen) */
var MTC = (function () {
'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* Knopfgruppe (aria-pressed); set(i) wird beim Klick aufgerufen */
function seg(id, opts, get, set, dis) {
  const el = $(id);
  el.innerHTML = opts.map((o, i) => `<button type="button" data-i="${i}" aria-pressed="${get() === i}" ${dis && dis(i) ? 'disabled' : ''}>${esc(o)}</button>`).join('');
  el.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; set(+b.dataset.i); };
}

/* Hell/Dunkel: ohne gespeicherte Wahl gilt die Einstellung des Geräts */
const darkMQ = typeof matchMedia !== 'undefined' ? matchMedia('(prefers-color-scheme: dark)') : null;   // null in Node (Tests)
function themeNow() { return document.documentElement.dataset.theme || (darkMQ && darkMQ.matches ? 'dark' : 'light'); }
function themeCtl() {
  if (!$('sTheme')) return;
  seg('sTheme', ['Hell', 'Dunkel'], () => themeNow() === 'dark' ? 1 : 0, i => {
    const t = i ? 'dark' : 'light'; document.documentElement.dataset.theme = t;
    try { localStorage.setItem('mathe-to-theme', t); } catch (e) {}
    themeCtl();
  });
}
if (darkMQ) darkMQ.addEventListener('change', themeCtl);

/* Blattnummer mit Themen-Kennung: "1-482193" = Thema 1, Blatt 482193 (Generator-Version 1).
   Ab Version 2 steht ein Buchstabe hinter der Kennung: "1b-482193" = Version 2, "1c-…" = Version 3.
   Version 1 hat keinen Buchstaben, damit schon gedruckte Nummern gültig bleiben.
   Erlaubt beim Eintippen auch "1482193", "1b482193", "#1-482193" oder nur "482193" (dann ohne Thema). */
const verChar = v => v > 1 ? String.fromCharCode(96 + v) : '';
function fmtNr(themaId, code, ver) { return themaId + verChar(ver || 1) + '-' + code; }
function parseNr(s) {
  s = String(s || '').trim().replace(/^#/, '');
  let m = /^(\d{1,2})\s*([a-z])?\s*[-–]?\s*(\d{6})$/i.exec(s);
  if (m && (m[2] || /[-–]/.test(s))) return { id: +m[1], ver: m[2] ? Math.max(1, m[2].toLowerCase().charCodeAt(0) - 96) : 1, code: m[3] };
  if (/[a-z]/i.test(s)) return null;
  const d = s.replace(/\D/g, '');
  if (d.length === 6) return { id: null, ver: 1, code: d };
  if (d.length === 7 || d.length === 8) return { id: +d.slice(0, d.length - 6), ver: 1, code: d.slice(-6) };
  return null;
}
/* Thema zu einer Kennung aus dem Themenverzeichnis */
function thema(id) {
  for (const k of MT_THEMEN.klassen) for (const t of k.themen) if (t.id === id) return Object.assign({ klasse: k.k }, t);
  return null;
}
function themaUrl(base, t, nr) { return base + t.klasse + '/' + t.slug + '/' + (nr ? '?nr=' + encodeURIComponent(nr) : ''); }

return { $, esc, seg, themeCtl, fmtNr, parseNr, thema, themaUrl };
})();
if (typeof module !== 'undefined') module.exports = MTC;
