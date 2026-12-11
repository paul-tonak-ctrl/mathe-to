/* mathe-to · Themenverzeichnis (Startseite, Blattnummern, Build)
   Aufbau: Klasse → Bereiche (Überschriften auf der Startseite) → Themen (Kacheln, je eine Seite).
   Die Adresse enthält nur Klasse und slug (…/10/gleichungen/), nicht den Bereich: Themen dürfen also
   später in einen anderen Bereich wandern, ohne dass Links und QR-Codes kaputtgehen.
   id: Themen-Kennung in der Blattnummer (vor dem Bindestrich), nie ändern oder neu vergeben. Wird erst
       vergeben, wenn die Arbeit am Thema beginnt (Platzhalter ohne id verbrauchen keine Kennung).
   fertig: false = Kachel „in Arbeit“, es wird noch keine Seite gebaut.
   version: Generator-Version (ab 2 mit Buchstabe in der Blattnummer, #1b-482193); nur bei fertigen Themen.
   eingefroren: true, sobald Schüler das Thema nutzen – dann meldet der Test jede Änderung an alten Blättern (siehe CLAUDE.md). */
var MT_THEMEN = {
  klassen: [
    { k: 10, titel: 'Klasse 10', bereiche: [
      { titel: 'Themen der Klasse 10', text: 'Der Stoff dieses Schuljahres', themen: [
        { id: 1, slug: 'gleichungen',     titel: 'Gleichungen lösen',           text: 'Nullprodukt, Umstellen, Ausklammern, pq-Formel, Substitution', fertig: true, version: 1, eingefroren: false },
        { id: 4, slug: 'trigonometrie',   titel: 'Trigonometrie',               text: 'Rechtwinklige und allgemeine Dreiecke, Sinus- und Kosinussatz', fertig: false },
        { id: 5, slug: 'trig-funktionen', titel: 'Trigonometrische Funktionen', text: 'Zeichnen, ablesen, Rekonstruktion, Anwendungen', fertig: false },
        { id: 6, slug: 'exponential',     titel: 'Exponentialfunktionen',       text: 'Wachstum und Zerfall, Gleichungen, Anwendungen', fertig: false }
      ] },
      { titel: 'Grundlagen', text: 'Wiederholung aus den Klassen 7 bis 9 – das brauchst du in jedem Thema', themen: [
        { id: 2, slug: 'terme',      titel: 'Terme und Rechenregeln',              text: 'Bruchterme, Klammern, binomische Formeln, Potenzgesetze, Terme zusammenfassen', fertig: false },
        { id: 3, slug: 'funktionen', titel: 'Lineare und quadratische Funktionen', text: 'Steigung, Scheitelpunkt, Nullstellen, Funktionsgleichungen aufstellen', fertig: true, version: 1, eingefroren: false }
      ] },
      { titel: 'Fit für die Oberstufe', text: 'Gezielt vorbereiten auf Klasse 11', themen: [
        { slug: 'oberstufe', titel: 'Oberstufen-Check', text: 'Gemischte Blätter zu dem, was in der Oberstufe am häufigsten fehlt (nach einer Umfrage unter Oberstufen-Lehrkräften)', fertig: false }
      ] }
    ] },
    { k: 11, titel: 'Klasse 11', bereiche: [
      { titel: 'Analysis', text: 'Funktionen und Ableitungen', themen: [
        { slug: 'ableitungen',  titel: 'Ableitungen',           text: 'Änderungsrate, Ableitungsregeln, Tangenten', fertig: false },
        { slug: 'kurven',       titel: 'Funktionsuntersuchung', text: 'Ganzrationale Funktionen, Extrem- und Wendepunkte, Monotonie', fertig: false }
      ] },
      { titel: 'Analytische Geometrie', text: 'Rechnen im Raum', themen: [
        { slug: 'vektoren',     titel: 'Vektoren',              text: 'Punkte im Raum, Rechnen mit Vektoren, Länge', fertig: false },
        { slug: 'geraden',      titel: 'Geraden',               text: 'Geradengleichungen, Punktprobe, Lagebeziehungen', fertig: false }
      ] },
      { titel: 'Stochastik', text: 'Wahrscheinlichkeiten', themen: [
        { slug: 'wahrscheinlichkeit', titel: 'Wahrscheinlichkeiten', text: 'Baumdiagramme, Pfadregeln, Vierfeldertafel', fertig: false },
        { slug: 'bedingt',      titel: 'Bedingte Wahrscheinlichkeit', text: 'Abhängigkeit, Unabhängigkeit, umgekehrte Baumdiagramme', fertig: false }
      ] }
    ] },
    { k: 12, titel: 'Klasse 12', bereiche: [
      { titel: 'Analysis', text: 'Integrale und Exponentialfunktionen', themen: [
        { slug: 'integrale',    titel: 'Integralrechnung',      text: 'Stammfunktionen, Flächen, Hauptsatz', fertig: false },
        { slug: 'e-funktion',   titel: 'e-Funktion',            text: 'Ableiten, Untersuchen, Wachstumsmodelle', fertig: false }
      ] },
      { titel: 'Analytische Geometrie', text: 'Ebenen, Abstände, Winkel', themen: [
        { slug: 'ebenen',       titel: 'Ebenen',                text: 'Parameter- und Koordinatenform, Lagebeziehungen', fertig: false },
        { slug: 'abstaende',    titel: 'Abstände und Winkel',   text: 'Punkt–Ebene, Gerade–Gerade, Schnittwinkel', fertig: false }
      ] },
      { titel: 'Stochastik', text: 'Verteilungen und Tests', themen: [
        { slug: 'binomial',     titel: 'Binomialverteilung',    text: 'Bernoulli-Ketten, Erwartungswert, Sigma-Regeln', fertig: false },
        { slug: 'tests',        titel: 'Hypothesentests',       text: 'Ein- und zweiseitige Tests, Fehler 1. und 2. Art', fertig: false }
      ] }
    ] }
  ]
};
/* Alle Themen als flache Liste, jeweils mit klasse und bereich */
MT_THEMEN.alle = function () {
  var out = [];
  MT_THEMEN.klassen.forEach(function (k) { k.bereiche.forEach(function (b) { b.themen.forEach(function (t) { out.push(Object.assign({ klasse: k.k, bereich: b.titel }, t)); }); }); });
  return out;
};
if (typeof module !== 'undefined') module.exports = MT_THEMEN;
