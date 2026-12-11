/* mathe-to · Themenverzeichnis (Startseite, Blattnummern, Build)
   id: Themen-Kennung in der Blattnummer (vor dem Bindestrich), nie ändern oder neu vergeben.
   fertig: false = Kachel „in Arbeit“, es wird noch keine Seite gebaut.
   version: Generator-Version (ab 2 mit Buchstabe in der Blattnummer, #1b-482193); nur bei fertigen Themen.
   eingefroren: true, sobald Schüler das Thema nutzen – dann meldet der Test jede Änderung an alten Blättern (siehe CLAUDE.md). */
var MT_THEMEN = {
  klassen: [
    { k: 10, titel: 'Klasse 10', themen: [
      { id: 2, slug: 'grundlagen',      titel: 'Grundlagen',                          text: 'Bruchterme, Klammern, binomische Formeln, Potenzgesetze, Terme zusammenfassen', fertig: false },
      { id: 3, slug: 'funktionen',      titel: 'Lineare und quadratische Funktionen', text: 'Wiederholung: Steigung, Scheitelpunkt, Nullstellen, Funktionsgleichungen', fertig: false },
      { id: 1, slug: 'gleichungen',     titel: 'Gleichungen lösen',                   text: 'Nullprodukt, Umstellen, Ausklammern, pq-Formel, Substitution', fertig: true, version: 1, eingefroren: false },
      { id: 4, slug: 'trigonometrie',   titel: 'Trigonometrie',                       text: 'Rechtwinklige und allgemeine Dreiecke, Sinus- und Kosinussatz', fertig: false },
      { id: 5, slug: 'trig-funktionen', titel: 'Trigonometrische Funktionen',         text: 'Zeichnen, ablesen, Rekonstruktion, Anwendungen', fertig: false },
      { id: 6, slug: 'exponential',     titel: 'Exponentialfunktionen',               text: 'Wachstum und Zerfall, Gleichungen, Anwendungen', fertig: false }
    ] }
  ]
};
if (typeof module !== 'undefined') module.exports = MT_THEMEN;
