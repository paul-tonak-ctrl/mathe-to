# mathe-to – Arbeitsliste

Stand: 11.12.2026 · Ziel: zum Schuljahr 2027/28 alle Themen der Klasse 10 fertig.
Zeichen: `[ ]` offen · `[~]` begonnen · `[x]` erledigt · **(P)** = Paul muss entscheiden oder etwas liefern

## 1. Themen und Material

- [x] Gleichungen lösen (Klasse 10, Kennung 1)
- [ ] **Trigonometrische Funktionen** (Kennung 5): **(P)** Material in `material/trig-funktionen/` legen → Steckbrief → Generatoren
- [ ] **Trigonometrie** (Kennung 4): Material teilweise vorhanden **(P)**; braucht Dreiecksskizzen
- [ ] **Terme und Rechenregeln** (Kennung 2, Bereich Grundlagen): ganze Blätter aus den Generatoren des Grundlagen-Trainings
- [ ] **Exponentialfunktionen** (Kennung 6): **(P)** Material
- [x] **Lineare Funktionen** (Kennung 3, Bereich Grundlagen, Seite `/10/funktionen/`): Typen L1–L12 nach dem Steckbrief (Claude-Dokument „mathe-to – Steckbrief Lineare und quadratische Funktionen“), Koordinatensysteme mit `MTK`, Test rechnet jede Lösung nach und setzt jede Formel mit KaTeX
- [ ] **(P)** Lineare Funktionen ansehen: Aufgabenauswahl je Stufe, Aussehen der Zeichen- und Ableseaufgaben, Texte der Anwendungsaufgaben
- [ ] **Quadratische Funktionen** Q1–Q10 im selben Thema; dann Funktionsart „Gemischt“ und „Quadratisch“ freischalten (Blattnummern dafür sind schon reserviert)
- [ ] **(P)** Blattnummer: bei `#Thema-Nummer` bleiben oder Klasse in die Nummer (z. B. `#10.3-482193`)? Vor dem Einsatz entscheiden
- [ ] Grenzwerte und ganzrationale Funktionen: **(P)** als Kachel aufnehmen?
- [ ] Gleichungen: **indirektes Verfahren** als Generator: Grad 3 (Experte auch Grad 4), Horner-Schema oder Polynomdivision wählbar; in Basis und Standard ist die erste Nullstelle gegeben, in Experte aus den Teilern des Absolutglieds raten. Darstellung wie `latex/mathe-to_Extra-Blatt_Indirekte_Verfahren.tex`
- [ ] Gleichungen: **(P)** Lösungen wie 3/2 als Bruch oder als 1,5?
- [ ] Merkblätter (z. B. Ablaufplan Gleichungen) als PDF zum Herunterladen auf der jeweiligen Themenseite

## 2. Design und Darstellung

- [x] Hell/Dunkel-Schalter
- [x] Handy: ganze Karos, saubere Brüche
- [x] Startseite mit Klassenauswahl und Themenkacheln
- [x] Startseite gegliedert in Bereiche; Klassen 11 und 12 mit Analysis, Analytische Geometrie, Stochastik als Platzhalter
- [ ] **(P)** Gliederung und Platzhalter-Themen für 11/12 prüfen (welche Themen in welcher Klasse, Lehrplan der Schule)
- [ ] Kleines **Logo/Favicon** (Tab-Symbol fehlt bisher), auch für den Startbildschirm des Handys
- [x] Gemeinsamer **Koordinatensystem-Baustein** `src/shared/koord.js` (`MTK.draw`): SVG auf dem 5-mm-Karo, ganze Kästchen, π-Achse mit Brüchen, Gradmaß, Polstellen, Asymptoten, Punkte, Lösungsfarbe; Vorschau lokal unter `/vorschau/koord.html`. Feinschliff (Achsenlängen, Beschriftung) nach Pauls Trig-Material
- [ ] Gemeinsamer **Skizzen-Baustein** für Dreiecke (Trigonometrie)
- [ ] Kleine **Animationen** dort, wo sie beim Verstehen helfen (z. B. Einheitskreis → Sinuskurve); eigener Code, wenige KB, bei „Bewegung reduzieren“ aus
- [ ] Gleichungen: in 3 von 600 Blättern (Experte, pq-Formel, mit TR) ragt eine Lösungszeile bis 3 mm über das Feld
- [ ] Gleichungen: bei sehr langen Blättern bleibt unter dem Grundlagen-Training etwas Platz

## 3. Aufbau und Technik

- [x] Mehrseitiger Aufbau mit gemeinsamen Teilen, Blattnummer mit Themen-Kennung (`#1-482193`)
- [x] **PDF schneller machen**: eigener Weg ohne Bibliotheken, 4 Seiten in unter 2 s statt ca. 19 s (gleiche Auflösung, 288 dpi)
- [ ] PDF auf iPhone/iPad (Safari) und Firefox prüfen
- [x] **Versionierung der Blattnummer**: Buchstabe hinter der Kennung ab Version 2 (`#1b-482193`), `version`/`eingefroren` in `src/themen.js`, Schnappschuss-Test in `test/snapshots/` (CLAUDE.md, Versionen)
- [ ] **(P)** Bescheid geben, sobald Schüler ein Thema nutzen → `eingefroren: true`
- [ ] Lader für alte Generator-Versionen (`gen-v<N>.js` nachladen), sobald die erste Version 2 nötig wird
- [ ] **Offline-Fähigkeit** (Seite lädt nach dem ersten Besuch auch ohne Internet, z. B. bei schlechtem WLAN in der Schule)
- [ ] Weitere Klassen (z. B. 5–9; Eintrag mit Bereichen in `src/themen.js`)
- [ ] Eigene Domain **(P)** (mathe-to oder mathe-tonak)
- [ ] QR-Codes je Thema bzw. je Blatt für ausgedruckte Arbeitsblätter
- [ ] Größe der Seiten regelmäßig messen (Startseite 14 KB, Gleichungen 72 KB + KaTeX)

## 4. Funktionen für Schüler

- [ ] **Selbstkontrolle**: Ergebnis eintippen → richtig/falsch, erst danach den Lösungsweg zeigen
- [ ] Hilfe zu jeder Aufgabe auch in den neuen Themen (Erklären, zweites Beispiel, ganzes Blatt)
- [ ] „Zuletzt geöffnete Blätter“ (nur auf dem Gerät gespeichert)

## 5. Funktionen für Lehrkräfte

- [ ] **Gruppe A/B**: zwei gleichwertige Blätter auf einen Klick (für Tests und Partnerarbeit)
- [ ] `.tex`-Export eines erzeugten Blatts
- [ ] Lehrerseite mit Überblick: alle Themen, Einstellungen, Merkblätter, QR-Codes

## 6. Grundlagen für die Oberstufe (Idee, Umfrage)

- [ ] **(P)** Kurze Umfrage unter den Oberstufen-Lehrkräften: Welche Grundlagen fehlen am häufigsten?
- [ ] Auswertung → Inhalte des Bereichs „Fit für die Oberstufe“ (Kachel „Oberstufen-Check“ ist angelegt)
- [ ] Jede Grundlage als eigener Aufgabentyp mit Schwierigkeitsstufen, Hilfe und Lösungsweg

## 7. Recht, Datenschutz, Barrierefreiheit

- [ ] **Datenschutzhinweis und Impressum** als eigene kleine Seite **(P)** Angaben; Hinweis, dass GitHub (Hoster) beim Aufruf technisch die IP-Adresse verarbeitet. Vor dem Einsatz mit Schülern mit der/dem Datenschutzbeauftragten der Schule abstimmen.
- [ ] Barrierefreiheit prüfen: Bedienung mit Tastatur, Kontraste in Hell und Dunkel, Bildschirmleser
