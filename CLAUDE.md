# mathe-to – Übungsblatt-Generator Mathematik Klasse 10

Statische Web-App für Paul Tonaks Online-Mathematikunterricht Klasse 10 (ab 2027). Schülerinnen und Schüler erzeugen sich selbst Übungsblätter mit Lösungsblatt, drucken sie aus oder nutzen sie digital als PDF. Erstes Modul: **Gleichungen lösen**. Sprache der App, der Blätter und der Kommunikation: **Deutsch**.

## Grundsätze (nicht verhandelbar)

- **Keine Daten, kein Login, kein Tracking.** Es wird nichts gespeichert außer Einstellungen im `localStorage` des Geräts.
- **Keine externen Anfragen** (Datenschutz an der Schule, DSGVO): keine Google Fonts, keine CDNs, keine Analytics. Alle Schriften und Bibliotheken liegen in `docs/`.
- Statische Seite auf **GitHub Pages** aus dem Ordner `docs/` (Branch `main`).
- Jede Musterlösung muss **mathematisch geprüft** sein: `node test/test.js` muss mit 0 Fehlern laufen, bevor gepusht wird.

## Aufbau

| Pfad | Inhalt |
| --- | --- |
| `src/gen.js` | Aufgabengeneratoren, Lösungswege, Blattnummer, Grundlagen-Training (läuft im Browser und in Node) |
| `src/app.html` | Oberfläche, Blattlayout (CSS in `<style id="sheetcss">`), Seitenaufteilung, Hilfe, PDF-Erzeugung |
| `build.js` | Setzt `src/` zu `docs/index.html` zusammen |
| `docs/` | Fertige Website: `index.html`, `katex/` (KaTeX 0.16.47 + Schriften), `lib/` (html-to-image, pdf-lib) |
| `test/test.js` | Prüft Generatoren: Einsetzen jeder Lösung, keine fehlende Lösung, Blattnummer hin und zurück |
| `serve.js` | Lokale Vorschau ohne Zusatzpakete |
| `latex/` | Pauls LaTeX-Vorlagen (Merkblatt, Extra-Blatt, Übungsblätter) im mathe-to-Design |

`docs/index.html` wird **nie direkt bearbeitet**, immer `src/` ändern und `node build.js` ausführen.

## Befehle

```
node test/test.js        # Generatoren prüfen (muss 0 Fehler melden)
node build.js            # docs/index.html bauen
node serve.js            # Vorschau auf http://localhost:8080
```

Ablauf bei jeder Änderung: Test → Build → im Browser prüfen (Aufgabenblatt, Lösungsblatt, Handybreite 390 px, PDF-Knopf, Konsole ohne Fehler) → commit → push. Wenn Claude in Chrome verbunden ist, die Prüfung im Browser selbst machen.

## Blattnummer (6 Stellen)

Die Nummer enthält alle Einstellungen und die Zufallsvariante, damit ein Blatt ohne Server exakt wiederhergestellt werden kann:

```
Verfahren v: 0 gemischt, 1 Nullprodukt, 2 Umstellen, 3 Ausklammern, 4 pq-Formel, 5 Substitution
Schwierigkeit d: 0 Basis, 1 Standard, 2 Experte
Taschenrechner tr: 0/1
Anzahl c: Index in [4, 6, 8, 12]
Aufgabenart fmt: 0 komplett lösen, 1 Verfahren erkennen, 2 beides (nur bei gemischt)
cfg  = ((((v*3 + d)*2 + tr)*4 + c)*3 + fmt)      // 0 … 431
code = cfg * 2314 + seed                          // seed 0 … 2313, sechsstellig mit führenden Nullen
```

**Achtung:** Jede Änderung an einem Generator oder an der Kodierung verändert die Blätter hinter alten Nummern. Sobald Schüler die App nutzen, braucht es eine Versionierung (z. B. Generator-Version in der Nummer oder alte Generatoren behalten). Weitere Themen brauchen mehr Stellen oder eine Themen-Kennung.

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

- A4, Ränder oben 20 mm, unten 15 mm, links/rechts 20 mm. Kopfzeile: links „Mathematik Klasse 10“, Mitte Thema, rechts „**mathe-to**: #482193“ (auf der Lösung „Lösung · mathe-to: #…“), Linie 0,6 pt.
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
3. GitHub Pages einrichten, später eigene Domain (mathe-to oder mathe-tonak, noch offen). QR-Code zur Seite für das erste Arbeitsblatt.
4. Bekannte Kleinigkeiten: In 3 von über 600 geprüften Blättern (Experte, pq-Formel mit Taschenrechner) ragt eine Zeile bis 3 mm über das Feld; bei sehr langen Blättern bleibt auf der letzten Seite unter dem Grundlagen-Training etwas Platz.
5. Weitere Module nach dem Schuljahresplan: Wiederholung lineare und quadratische Funktionen, Trigonometrie (rechtwinklige und allgemeine Dreiecke, Sinus-/Kosinussatz, mit Skizzen), trigonometrische Funktionen (zeichnen, ablesen, Rekonstruktion mit Anwendungsbeispielen), Exponentialfunktionen, Grenzwerte und ganzrationale Funktionen. Jedes Modul bekommt eigene Generatoren nach demselben Muster.
6. Optional: `.tex`-Export eines erzeugten Blatts für Paul.
