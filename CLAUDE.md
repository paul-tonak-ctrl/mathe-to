# mathe-to – Übungsblatt-Generator Mathematik

Statische Web-App für Paul Tonaks Online-Mathematikunterricht Klasse 10 (ab 2027). Schülerinnen und Schüler erzeugen sich selbst Übungsblätter mit Lösungsblatt, drucken sie aus oder nutzen sie digital als PDF. Die Website hat eine **Startseite** (Klasse wählen, Themenkacheln) und je Thema eine eigene Seite. Fertig: **Gleichungen lösen**. Ziel: zum Schuljahr 2027/28 alle Themen der Klasse 10 fertig, später weitere Klassen. Sprache der App, der Blätter und der Kommunikation: **Deutsch**.

## Grundsätze (nicht verhandelbar)

- **Keine Daten, kein Login, kein Tracking.** Es wird nichts gespeichert außer Einstellungen im `localStorage` des Geräts.
- **Keine externen Anfragen** (Datenschutz an der Schule, DSGVO): keine Google Fonts, keine CDNs, keine Analytics. Alle Schriften und Bibliotheken liegen in `docs/`.
- Statische Seite auf **GitHub Pages** aus dem Ordner `docs/` (Branch `main`).
- **Schnell laden** (Schüler nutzen oft das Handy): Jede Seite lädt nur, was ihr Thema braucht. Die Startseite kommt ohne KaTeX und ohne Bibliotheken aus; pdf-lib und html-to-image werden erst beim PDF-Klick geladen. Keine großen Bilder oder neuen Bibliotheken ohne Rücksprache; bei Änderungen die Seitengröße (Ausgabe von `node build.js`) im Blick behalten.
- Jede Musterlösung muss **mathematisch geprüft** sein: `node test/test.js` muss mit 0 Fehlern laufen, bevor gepusht wird.

## Aufbau

| Pfad | Inhalt |
| --- | --- |
| `src/themen.js` | **Themenverzeichnis**: Klassen, Themen, Adresse (`slug`), Themen-Kennung (`id`), `fertig` |
| `src/start/index.html` | Startseite: Klassenauswahl, Themenkacheln, Blatt öffnen (ohne KaTeX) |
| `src/themen/<slug>/app.html` | Themenseite: Einstellungen, Blattaufbau, Seitenaufteilung, Hilfe |
| `src/themen/<slug>/gen.js` | Aufgabengeneratoren, Lösungswege, Blattnummer des Themas (läuft im Browser und in Node) |
| `src/shared/ui.css` | Gemeinsame Oberfläche (Farben, Hell/Dunkel, Knöpfe, Kopfzeile, Hilfe) |
| `src/shared/sheet.css` | Gemeinsames Blattlayout (wird als `<style id="sheetcss">` eingesetzt): A4, Kopfzeile, Karofelder, Lösungen |
| `src/shared/core.js` | Gemeinsame Helfer (`MTC`): Knopfgruppen, Hell/Dunkel, Blattnummer mit Themen-Kennung |
| `src/shared/sheet.js` | Gemeinsame Blatt-Werkzeuge (`MTS`): Verkleinern auf dem Handy (transform), PDF |
| `build.js` | Baut `docs/index.html` und `docs/<klasse>/<slug>/index.html` für jedes fertige Thema; setzt `/*@include …*/`, `/*GEN*/`, `%BASE%`, `%PDF%` ein |
| `docs/` | Fertige Website, dazu gemeinsam `katex/` (KaTeX 0.16.47 + Schriften) und `lib/` (html-to-image, pdf-lib) |
| `test/test.js` | Prüft Themenverzeichnis, Blattnummern mit Kennung und ruft `test/themen/<slug>.js` jedes fertigen Themas auf |
| `serve.js` | Lokale Vorschau ohne Zusatzpakete |
| `latex/` | Pauls LaTeX-Vorlagen (Merkblatt, Extra-Blatt, Übungsblätter) im mathe-to-Design |
| `material/` | Pauls Arbeitsblätter je Thema als Vorlage für neue Generatoren – **nicht im Git** (`.gitignore`, Repository ist öffentlich) |

Adressen: Startseite `…/mathe-to/`, Themen `…/mathe-to/10/gleichungen/`. Die Klasse steht in der Adresse, damit Links und QR-Codes gültig bleiben, wenn weitere Klassen dazukommen.

`docs/**/index.html` wird **nie direkt bearbeitet**, immer `src/` ändern und `node build.js` ausführen.

### Neues Thema anlegen

1. In `src/themen.js` steht das Thema schon (sonst eintragen, neue `id` nie wiederverwenden).
2. `src/themen/<slug>/gen.js` (Generatoren, `encode`/`decode` 6-stellig) und `app.html` nach dem Muster von `gleichungen/` anlegen; gemeinsame Teile nur über `/*@include shared/…*/` und `MTC`/`MTS` nutzen.
3. `test/themen/<slug>.js` schreiben (jede Lösung prüfen, Blattnummer hin und zurück), Rückgabe `{ name, count, bad }`.
4. `fertig: true` setzen – erst dann wird die Seite gebaut und die Kachel klickbar.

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

**Achtung:** Jede Änderung an einem Generator oder an der Kodierung verändert die Blätter hinter alten Nummern. Sobald Schüler die App nutzen, braucht es eine Versionierung (z. B. Generator-Version in der Nummer oder alte Generatoren behalten). Jedes Thema hat seine eigene 6-stellige Kodierung.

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

## Design der Blätter

- A4, Ränder oben 20 mm, unten 15 mm, links/rechts 20 mm. Kopfzeile: links „Mathematik Klasse 10“, Mitte Thema, rechts „**mathe-to**: #1-482193“ (auf der Lösung „Lösung · mathe-to: #…“), Linie 0,6 pt.
- Titel groß und fett, darunter klein Schwierigkeit und Hilfsmittel. Kein Name, kein Datum.
- Kasten „So gehst du vor“ (blauer Rahmen #2d69af, hellblauer Hintergrund) ist optional.
- Rechenfelder: 5-mm-Karos, **nur ganze Kästchen**, 80 mm breit (zwei nebeneinander) bzw. 40 mm (Grundlagen, vier nebeneinander). „Verfahren: ____“ unter der Aufgabe.
- **Jede Seite füllen:** freier Platz geht in die Rechenfelder. Keine halbleeren Seiten.
- Aufgabenblätter schwarz-weiß mit wenig Blau als Akzent; Lösungen dunkelblau (#0f2a78) mit weißem Hintergrund je Zeile, damit „=“ und „−“ auf dem Gitter lesbar bleiben.
- Schrift auf dem Blatt: KaTeX_Main (Computer-Modern-Optik wie LaTeX).

## LaTeX-Vorgaben (Ordner `latex/`)

- Immer **vollständige, direkt kompilierbare** Dokumente liefern (mit Präambel).
- `top=20mm` mindestens. Kein `tabularx`, kein `colortbl`/`\rowcolor` (Fehler in Pauls Installation), nur einfache `tabular`.
- Dezimalkomma mit `icomma`, ohne geschweifte Klammern (`1,5`). Negative Basen in Klammern: `(-3)^2`.
- Lösungsblätter im gleichen Layout wie das Aufgabenblatt, Lösungen in die Rechenfelder, schülernah formuliert.
- Zeitangaben im Format `4'`.

## Offene Aufgaben

1. **Indirektes Verfahren** als Generator: Grad 3 (Experte auch Grad 4), Horner-Schema oder Polynomdivision wählbar, in Basis und Standard ist die erste Nullstelle gegeben, in Experte wird aus den Teilern des Absolutglieds geraten. Darstellung wie im Extra-Blatt (`latex/mathe-to_Extra-Blatt_Indirekte_Verfahren.tex`).
2. Lösungen wie 3/2 aktuell als Dezimalzahl (1,5) – mit Paul klären, ob Bruch gewünscht ist.
3. GitHub Pages läuft (https://paul-tonak-ctrl.github.io/mathe-to/). Später eigene Domain (mathe-to oder mathe-tonak, noch offen). QR-Code zur Seite für das erste Arbeitsblatt (Links mit `?nr=…` öffnen ein bestimmtes Blatt).
4. Bekannte Kleinigkeiten: In 3 von über 600 geprüften Blättern (Experte, pq-Formel mit Taschenrechner) ragt eine Zeile bis 3 mm über das Feld; bei sehr langen Blättern bleibt auf der letzten Seite unter dem Grundlagen-Training etwas Platz.
5. Weitere Themen (Kacheln „in Arbeit“ stehen schon auf der Startseite). Vorgehen je Thema: Paul legt seine Arbeitsblätter in `material/<slug>/` → Claude schreibt einen Steckbrief (Aufgabentypen, Stufen, Notation, Layout) → Paul korrigiert → Generatoren, Test, Seite. Geplante Reihenfolge:
   1. Trigonometrische Funktionen (Material fertig; zeichnen, ablesen, Rekonstruktion mit Anwendungsbeispielen)
   2. Trigonometrie (rechtwinklige und allgemeine Dreiecke, Sinus-/Kosinussatz, mit Skizzen; Material teilweise)
   3. Grundlagen als eigenes Thema (ganze Blätter; Generatoren aus dem Grundlagen-Training wiederverwenden)
   4. Exponentialfunktionen
   5. Lineare und quadratische Funktionen (Wiederholung; kein Material vorhanden, Claude schlägt im mathe-to-Stil vor)
   Noch nicht als Kachel: Grenzwerte und ganzrationale Funktionen.
6. Später: weitere Klassen (Klassenauswahl auf der Startseite ist vorbereitet, Eintrag in `src/themen.js`).
7. Optional: `.tex`-Export eines erzeugten Blatts für Paul.
