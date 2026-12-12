# mathe-to – Übungsblatt-Generator Mathematik

Statische Web-App für Paul Tonaks Online-Mathematikunterricht Klasse 10 (ab 2027). Schülerinnen und Schüler erzeugen sich selbst Übungsblätter mit Lösungsblatt, drucken sie aus oder nutzen sie digital als PDF. Die Website hat eine **Startseite** (Klasse wählen, Themenkacheln) und je Thema eine eigene Seite. Fertig: **Gleichungen lösen**, **Lineare Funktionen** (Teil von „Lineare und quadratische Funktionen“, die quadratischen folgen). Ziel: zum Schuljahr 2027/28 alle Themen der Klasse 10 fertig, später weitere Klassen. Sprache der App, der Blätter und der Kommunikation: **Deutsch**.

## Grundsätze (nicht verhandelbar)

- **Keine Daten, kein Login, kein Tracking.** Es wird nichts gespeichert außer Einstellungen im `localStorage` des Geräts.
- **Keine externen Anfragen** (Datenschutz an der Schule, DSGVO): keine Google Fonts, keine CDNs, keine Analytics. Alle Schriften und Bibliotheken liegen in `docs/`.
- Statische Seite auf **GitHub Pages** aus dem Ordner `docs/` (Branch `main`).
- **Schnell laden** (Schüler nutzen oft das Handy): Jede Seite lädt nur, was ihr Thema braucht. Die Startseite kommt ohne KaTeX und ohne Bibliotheken aus; das PDF entsteht ohne Bibliotheken (eigener Code in `src/shared/sheet.js`, die Schriften werden erst beim PDF-Klick eingebettet). Keine großen Bilder oder neuen Bibliotheken ohne Rücksprache; bei Änderungen die Seitengröße (Ausgabe von `node build.js`) im Blick behalten.
- Jede Musterlösung muss **mathematisch geprüft** sein: `node test/test.js` muss mit 0 Fehlern laufen, bevor gepusht wird.

## Aufbau

| Pfad | Inhalt |
| --- | --- |
| `src/themen.js` | **Themenverzeichnis**: Klasse → Bereiche → Themen, Adresse (`slug`), Themen-Kennung (`id`), `fertig`, `version`, `eingefroren` |
| `src/start/index.html` | Startseite: Klassenauswahl, Themenkacheln, Blatt öffnen (ohne KaTeX) |
| `src/themen/<slug>/app.html` | Themenseite: Einstellungen, Blattaufbau, Seitenaufteilung, Hilfe |
| `src/themen/<slug>/gen.js` | Aufgabengeneratoren, Lösungswege, Blattnummer des Themas (läuft im Browser und in Node) |
| `src/shared/ui.css` | Gemeinsame Oberfläche (Farben, Hell/Dunkel, Knöpfe, Kopfzeile, Hilfe) |
| `src/shared/sheet.css` | Gemeinsames Blattlayout (wird als `<style id="sheetcss">` eingesetzt): A4, Kopfzeile, Karofelder, Lösungen |
| `src/shared/core.js` | Gemeinsame Helfer (`MTC`): Knopfgruppen, Hell/Dunkel, Blattnummer mit Themen-Kennung |
| `src/shared/sheet.js` | Gemeinsame Blatt-Werkzeuge (`MTS`): Verkleinern auf dem Handy (transform), PDF |
| `src/shared/koord.js` | Koordinatensystem als SVG (`MTK.draw`): 5-mm-Karo, ganze Kästchen, π-/Grad-Achsen, Graphen, Punkte; nur auf Seiten einbinden, die es brauchen |
| `src/vorschau/` | Vorschauseiten der Bausteine, gebaut nach `docs/vorschau/` (nur lokal, in `.gitignore`) |
| `build.js` | Baut `docs/index.html` und `docs/<klasse>/<slug>/index.html` für jedes fertige Thema; setzt `/*@include …*/`, `/*GEN*/`, `%BASE%`, `%PDF%` ein |
| `docs/` | Fertige Website, dazu gemeinsam `katex/` (KaTeX 0.16.47 + Schriften) und `lib/` (pdf-lib, nur noch für die lokalen Umfrage-Skripte in `material/`, die Website lädt es nicht) |
| `test/test.js` | Prüft Themenverzeichnis, Blattnummern mit Kennung und Version, die Bausteine (`test/shared/*.js`), ruft `test/themen/<slug>.js` jedes fertigen Themas auf und vergleicht mit `test/snapshots/` |
| `serve.js` | Lokale Vorschau ohne Zusatzpakete |
| `latex/` | Pauls LaTeX-Vorlagen (Merkblatt, Extra-Blatt, Übungsblätter) im mathe-to-Design |
| `material/` | Pauls Arbeitsblätter je Thema als Vorlage für neue Generatoren – **nicht im Git** (`.gitignore`, Repository ist öffentlich) |

Adressen: Startseite `…/mathe-to/`, Themen `…/mathe-to/10/gleichungen/`. Die Klasse steht in der Adresse, damit Links und QR-Codes gültig bleiben, wenn weitere Klassen dazukommen. Der Bereich steht **nicht** in der Adresse, Themen können also den Bereich wechseln.

Gliederung der Startseite (Entwurf, Paul prüft): Klasse 10 mit den Bereichen „Themen der Klasse 10“, „Grundlagen“ (Wiederholung Kl. 7–9: Terme und Rechenregeln, lineare und quadratische Funktionen) und „Fit für die Oberstufe“; Klasse 11 und 12 mit Analysis, Analytische Geometrie, Stochastik (bisher nur Platzhalter).

`docs/**/index.html` wird **nie direkt bearbeitet**, immer `src/` ändern und `node build.js` ausführen.

### Neues Thema anlegen

1. In `src/themen.js` steht das Thema schon (sonst im passenden Bereich eintragen). Platzhalter haben noch keine `id`: beim Start der Arbeit die nächste freie Kennung vergeben, nie eine wiederverwenden.
2. `src/themen/<slug>/gen.js` (Generatoren, `encode`/`decode` 6-stellig) und `app.html` nach dem Muster von `gleichungen/` anlegen; gemeinsame Teile nur über `/*@include shared/…*/` und `MTC`/`MTS` nutzen.
3. `test/themen/<slug>.js` schreiben (jede Lösung prüfen, Blattnummer hin und zurück), Rückgabe `{ name, count, bad }`.
4. `fertig: true, version: 1, eingefroren: false` setzen – erst dann wird die Seite gebaut und die Kachel klickbar.

## Befehle

```
node test/test.js        # Generatoren prüfen (muss 0 Fehler melden)
node build.js            # alle Seiten nach docs/ bauen
node serve.js            # Vorschau auf http://localhost:8080
```

Ablauf bei jeder Änderung: Test → Build → im Browser prüfen (Startseite, Aufgabenblatt, Lösungsblatt, Handybreite 390 px, PDF-Knopf, Konsole ohne Fehler) → commit (jede fertige Änderung einzeln) → push, wenn Paul es online haben will. Wenn Claude in Chrome verbunden ist, die Prüfung im Browser selbst machen.

## Blattnummer (Themen-Kennung + 6 Stellen)

Angezeigt und gedruckt als **`#1-482193`**: vor dem Strich die Themen-Kennung aus `src/themen.js` (Gleichungen lösen = 1), danach die 6 Stellen des Themas. Eingabe auch ohne Strich (`1482193`); auf einer Themenseite reicht die 6-stellige Nummer. Nummern anderer Themen leiten zu deren Seite weiter, ebenso Links mit `?nr=1-482193` (z. B. für QR-Codes).

Die 6 Stellen von Gleichungen lösen enthalten alle Einstellungen und die Zufallsvariante, damit ein Blatt ohne Server exakt wiederhergestellt werden kann:

```
Verfahren v: 0 gemischt, 1 Nullprodukt, 2 Umstellen, 3 Ausklammern, 4 pq-Formel, 5 Substitution
Schwierigkeit d: 0 Basis, 1 Standard, 2 Experte
Taschenrechner tr: 0/1
Anzahl c: Index in [4, 6, 8, 12]
Aufgabenart fmt: 0 komplett lösen, 1 Verfahren erkennen, 2 beides (nur bei gemischt)
cfg  = ((((v*3 + d)*2 + tr)*4 + c)*3 + fmt)      // 0 … 431
code = cfg * 2314 + seed                          // seed 0 … 2313, sechsstellig mit führenden Nullen
```

Jedes Thema hat seine eigene 6-stellige Kodierung (Lineare und quadratische Funktionen: siehe Kopf von `encode` in `src/themen/funktionen/gen.js`; dort gibt es zusätzlich Blätter mit nur einem Aufgabentyp für die Hilfe „Ganzes Arbeitsblatt“).

### Versionen (alte Nummern liefern immer dasselbe Blatt)

Jede Änderung an einem Generator oder an der Kodierung verändert die Blätter hinter alten Nummern. Deshalb hat jedes fertige Thema in `src/themen.js` eine **`version`** und **`eingefroren`**:

- **Version in der Nummer:** Version 1 hat keinen Buchstaben (`#1-482193`), ab Version 2 steht ein Buchstabe hinter der Kennung: `#1b-482193` = Version 2, `#1c-…` = Version 3. Gedruckte Nummern bleiben so für immer gültig.
- **`eingefroren: false`** (noch keine Schüler): Generatoren dürfen frei geändert werden. `node test/test.js` legt den Schnappschuss `test/snapshots/<slug>-v<version>.json` an bzw. aktualisiert ihn (Fingerabdruck jeder 997. Nummer).
- **`eingefroren: true`** setzen, sobald Paul sagt, dass Schüler das Thema nutzen. Danach meldet der Test jede Änderung an Blättern der aktuellen Version als Fehler.
- **Generator ändern, wenn eingefroren:** 1. `gen.js` unverändert als `gen-v<N>.js` aufbewahren (mit Schnappschuss), 2. `version` um 1 erhöhen, 3. die Themenseite lädt `gen-v<N>.js` erst nach, wenn jemand eine alte Nummer öffnet (Seite bleibt schnell; dieser Lader wird mit der ersten Version 2 gebaut), 4. Eingabefelder für die Blattnummer auf `inputmode="text"` umstellen (Buchstabe), 5. Test prüft weiter jede aufbewahrte Version gegen ihren Schnappschuss.
- Nur das Aussehen oder der Lösungsweg ändern sich, die Aufgaben bleiben gleich? Dann ist keine neue Version nötig (der Fingerabdruck umfasst das erzeugte Blatt aus `makeSheet`, nicht die Darstellung).

## Didaktische Regeln (Gleichungen)

- Aufgaben werden **rückwärts konstruiert**: erst die Lösungen wählen, dann die Gleichung bauen.
- Reihenfolge wie Pauls **Ablaufplan** (Merkblatt): Schritt 1 alles auf eine Seite, Klammern auflösen, zusammenfassen (außer Produkt = 0) → Frage 1 Produkt = 0 → Nullprodukt · Frage 2 x nur in einem Summanden → Umstellen · Frage 3 jeder Summand hat ein x → Ausklammern · Frage 4 höchste Hochzahl 2 → pq-Formel · Frage 5 nur x⁴, x², Zahl → Substitution · sonst indirektes Verfahren.
- Nur **pq-Formel**, keine abc-Formel. Vorher durch die Zahl vor x² teilen. Substitution mit `u = x²`, vorher durch die Zahl vor x⁴ teilen.
- **Schwierigkeit:** Basis steht immer als `… = 0` da, überwiegend ganzzahlige Lösungen. Standard teils erst umformen, vereinzelt Brüche und Klammern. Experte: Fallen, Bruchkoeffizienten, Wurzellösungen, x⁶-Knobelaufgabe, beim indirekten Verfahren Nullstelle selbst raten.
- **Ohne Taschenrechner:** Lösungen exakt (z. B. `√5`, Brüche). **Mit Taschenrechner:** glatte Lösungen erlaubt, sonst auf 2 Nachkommastellen runden (≈).
- **Notation:** `x₁ = …, x₂ = …`; Umformungen rechts mit Strich (`| −3`, `| :2`); Null steht links (`0 = …`); Dezimalkomma; negative Basen in Klammern, z. B. `(−3)²`; **kein Antwortsatz**.
- Aufgabenformulierungen gemischt: „Berechne die Nullstellen der Funktion.“ und „Löse die Gleichung.“ Beide Gruppen mit gerader Aufgabenzahl.
- **Grundlagen-Spirale:** jedes Blatt endet mit „Grundlagen-Training“ (20–30 %): Bruchterme, Klammern auflösen, binomische Formeln, Potenzgesetze, Terme zusammenfassen; je Aufgabe 4 Teilaufgaben a)–d).
- **Hilfe zu einer Aufgabe:** Aufgabe wählen → Typ anzeigen → „Erklären lassen“, „Zweites Beispiel“ (mit Lösungsweg), „Ganzes Arbeitsblatt“ (nur dieser Typ).

## Didaktische Regeln (Lineare und quadratische Funktionen; linear fertig, quadratisch in Arbeit)

Vollständiger Steckbrief (Aufgabentypen L1–L12, Q1–Q10, Stufen, Layout): Claude-Dokument „mathe-to – Steckbrief Lineare und quadratische Funktionen“ (https://claude.ai/artifact/AudaC35XrYRrYyhgCpGrfL). Pauls Festlegungen vom 11.12.2026:

- Immer **y = f(x) = mx + n** (y-Achsenabschnitt **n**, beide Schreibweisen zusammen). Scheitelpunktform **y = f(x) = a(x − d)² + e**, S(d|e). Punkte P(2|5).
- Senkrechte Geraden als **Normale** (m₁·m₂ = −1, Gegenstück zur Tangente), beim ersten Auftreten kurz erklärt; ab Experte.
- Quadratische Ergänzung erst ab Standard. Nullstellen nur mit pq-Formel.
- Graph zeichnen **mit Wertetabelle** und Tipp zum Taschenrechner-Modus **„Table“** (englisches Wort wie auf dem Rechner).
- Schwerpunkt ist das **Rechnen**: Anwendungsaufgaben nur in Experte, höchstens 1–2 je Blatt, nicht auf jedem Blatt.
- Dazu Steigung in Prozent (Straßen) und Steigungswinkel tan α = m (Brücke zur Trigonometrie).
- **Layout (Paul, 12.12.2026):** Wertetabelle, Koordinatensystem und Rechenfeld immer genau **80 mm** breit; a) und b) gleich groß, x-Achsen auf einer Höhe (gemeinsamer y-Bereich je Zeile). Wertetabelle mit 11 mm hoher y-Zeile. Freier Platz geht **nach Bedarf** an die Aufgaben (`growers`/`grow` in `app.html`): „m und n angeben“ höchstens 25 mm, Koordinatensysteme bis ±4 (sonst ±5), bei viel Platz unter der Wertetabelle ein Feld „Nebenrechnung“. `balance` verteilt die Aufgaben so auf die Seiten, dass keine halb leer bleibt.
- Einstellungen: Funktionsart (gemischt/linear/quadratisch), Schwerpunkt (alles/Zeichnen und Ablesen/Rechnen), Schwierigkeit, TR, Anzahl.

## Design der Blätter

- A4, Ränder oben 20 mm, unten 15 mm, links/rechts 20 mm. Kopfzeile: links „Mathematik Klasse 10“, Mitte Thema, rechts „**mathe-to**: #1-482193“ (auf der Lösung „Lösung · mathe-to: #…“), Linie 0,6 pt.
- Titel groß und fett, darunter klein Schwierigkeit und Hilfsmittel. Kein Name, kein Datum.
- Kasten „So gehst du vor“ (blauer Rahmen #2d69af, hellblauer Hintergrund) ist optional.
- Rechenfelder: 5-mm-Karos, **nur ganze Kästchen**, 80 mm breit (zwei nebeneinander) bzw. 40 mm (Grundlagen, vier nebeneinander). „Verfahren: ____“ unter der Aufgabe.
- **Jede Seite füllen:** freier Platz geht in die Rechenfelder. Keine halbleeren Seiten.
- Aufgabenblätter schwarz-weiß mit wenig Blau als Akzent; Lösungen dunkelblau (#0f2a78). Auf dem Lösungsblatt liegt ein weißer Schleier über dem **ganzen** Karofeld (60 %), die Linien sind nur ganz fein zu sehen; kein weißer Hintergrund je Zeile. Koordinatensysteme behalten ihr normales Karo.
- Schrift auf dem Blatt: KaTeX_Main (Computer-Modern-Optik wie LaTeX).
- Koordinatensysteme (`MTK`): π-Achse als ½π, π, 3/2π, 2π (π steht **hinter** dem Bruch, nicht im Zähler). Bei 1 Einheit = 5 mm keine „0“ am Ursprung (zu eng), ab 1 cm schon.

## LaTeX-Vorgaben (Ordner `latex/`)

- Immer **vollständige, direkt kompilierbare** Dokumente liefern (mit Präambel).
- `top=20mm` mindestens. Kein `tabularx`, kein `colortbl`/`\rowcolor` (Fehler in Pauls Installation), nur einfache `tabular`.
- Dezimalkomma mit `icomma`, ohne geschweifte Klammern (`1,5`). Negative Basen in Klammern: `(-3)^2`.
- Lösungsblätter im gleichen Layout wie das Aufgabenblatt, Lösungen in die Rechenfelder, schülernah formuliert.
- Zeitangaben im Format `4'`.

## Offene Aufgaben

Die vollständige, nach Bereichen sortierte Liste steht in **`ROADMAP.md`** (Themen, Design, Technik, Funktionen für Schüler und Lehrkräfte, Umfrage Oberstufe, Datenschutz). Erledigtes dort abhaken, Neues dort eintragen.

Vorgehen je neuem Thema: Paul legt seine Arbeitsblätter in `material/<slug>/` → Claude schreibt einen Steckbrief (Aufgabentypen, Stufen, Notation, Layout) → Paul korrigiert → Generatoren, Test, Seite.
