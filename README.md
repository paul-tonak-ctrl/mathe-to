# mathe-to

Übungsblätter für Mathematik Klasse 10 – zum Thema **Gleichungen lösen**, mit Lösungsblatt, 6-stelliger Blattnummer und Hilfe zu jeder Aufgabe.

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
