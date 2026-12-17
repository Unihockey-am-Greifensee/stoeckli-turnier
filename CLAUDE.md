# Hinweise für Claude: stoeckli-turnier

Stöckli-Turnier der Grizzlys: Ein Coach erfasst die Anwesenden (Goalie oder Feldspieler), lost vor jedem Spiel zwei Teams (schwarz und weiss, durchnummeriert, Torhüter zuoberst), wählt den Sieger, und das Tool zählt die Punkte (Sieg 2, Unentschieden 1, Niederlage 0). Allgemeine Regeln: `~/Projects/CLAUDE.md`. Fachliche Vorgaben: `docs/stoeckli-turnier-spec.md`. Offene Punkte: `docs/backlog.md`.

## Stand

Version 1 (ein Coach, ein Gerät, Handy zuerst) gebaut und im Handy-Format geprüft. Vorschau lokal: `preview_start` mit dem Eintrag `stoeckli-turnier` (`~/Projects/.claude/launch.json`). Offen: siehe Backlog.

## Aufbau

- Reines HTML und JavaScript als ES-Module, **kein Build**. `index.html` lädt `src/ui/start.js`, das `App` mit dem Browser-Speicher verbindet.
- `src/domain/`: Fachlogik ohne Browser-Bezug, getestet (`npm test`, `node --test`). Eine Klasse pro Datei.
- `src/speicher/`: Anbindung an `localStorage` (Turnierstand, zuletzt benutzte Spielerliste).
- `src/erkennung/`: Texterkennung aus Bildern (Tesseract.js, wird beim ersten Gebrauch vom CDN jsdelivr geladen; im Browser geprüft, nicht in `npm test`).
- `src/ui/`: Anzeige, ohne Fachlogik. Die UI zeigt an und leitet Eingaben weiter.
- Zufall wird als Funktion (`() => Zahl von 0 bis unter 1`) in die Logik gegeben, damit Tests mit festem Zufall laufen.
- Design wie die anderen Grizzlys-Tools: Orange `#FF6507`, Bungee für Titel, Inter für Text, 2-px-Rahmen ohne Schatten. Die Schriften stehen als Base64 in `css/schriften.css` (Quelle: nachwuchs-training), damit sie auch in Google Sites funktionieren.

## Daten und Datenschutz

Namen werden nur im Browser des Coachs gespeichert (`localStorage`), nie übertragen. Das Repository ist öffentlich und Pages veröffentlicht alle Dateien: keine Namen und keine internen Angaben ablegen.

## Prüfen vor dem Push

`npm test`. Die Oberfläche von Hand auf dem Handy-Format prüfen (Vorschau).

## Veröffentlichen

Jeder Push auf `main` veröffentlicht über GitHub Pages (`.github/workflows/static.yml`): https://unihockey-am-greifensee.github.io/stoeckli-turnier/ (GitHub: Unihockey-am-Greifensee/stoeckli-turnier).
