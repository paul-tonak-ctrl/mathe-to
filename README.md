# mathe-to

Übungsblätter für Mathematik – mit Lösungsblatt, PDF, Blattnummer (z. B. `#1-482193`) und Hilfe zu jeder Aufgabe. Startseite mit Klassenauswahl und Themenkacheln; fertig ist bisher **Gleichungen lösen** (Klasse 10), weitere Themen folgen.

Online: https://paul-tonak-ctrl.github.io/mathe-to/

## Vorschau auf dem eigenen Rechner

Voraussetzung: Node.js (ist mit Claude Code schon installiert).

```
node test/test.js
node build.js
node serve.js
```

Dann im Browser `http://localhost:8080` öffnen.

## Online stellen (GitHub Pages)

Auf github.com im Repository: **Settings → Pages → Build and deployment → Source: „Deploy from a branch“ → Branch `main`, Ordner `/docs` → Save.** Nach etwa einer Minute ist die Seite unter `https://<benutzername>.github.io/mathe-to/` erreichbar.

## Lizenzen der mitgelieferten Bibliotheken

KaTeX (MIT), html-to-image (MIT), pdf-lib (MIT) – Lizenztexte liegen in `docs/katex/` und `docs/lib/`.
