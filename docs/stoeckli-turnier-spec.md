# Spec: Stöckli-Turnier

Fachliche Entscheide von Raphael (Product Owner), Stand Dezember 2026.

## Zweck

Ein Coach organisiert mit einer Gruppe einen Stöckli-Abend: Alle Anwesenden werden vor jedem Spiel neu in zwei Teams (schwarz und weiss) gelost. Pro Spiel gewinnt Schwarz, Weiss oder es gibt ein Unentschieden. Jede Person sammelt über den Abend Punkte für ihr Team.

## Rahmen

- Bedienung: **ein Coach auf einem Gerät** (Handy zuerst). Kein Login, keine Datenbank, keine Live-Ansicht für andere.
- Der Stand bleibt im Browser gespeichert (überlebt Neuladen). Namen verlassen das Gerät nie.
- Spielerliste: Namen werden eingetippt, die zuletzt benutzte Liste wird gemerkt und kann übernommen werden.
- Keine Ausgabe (kein WhatsApp-Export, kein Druck), nur Anzeige am Handy.
- Kein Timer: Version 1 hilft nur bei Teams und Resultaten.

## Ablauf

1. **Spielerliste erfassen:** Name eintippen, pro Person «Goalie» oder «Feldspieler» (Standard Feldspieler). Letzte Liste übernehmen möglich. Mindestens 2 Personen.
   - **Namen aus Bild:** Foto oder Screenshot einer Liste wählen, die Namen werden im Browser erkannt (Tesseract, deutsch). Vor dem Übernehmen prüft und korrigiert der Coach die Treffer. Übernommen wird als Feldspieler, Goalies markiert der Coach danach. Das Bild verlässt das Gerät nie. Gedacht für gedruckte Listen, Handschrift wird nur unsicher erkannt.
2. **«Spiel generieren»:** Alle werden zufällig in Schwarz und Weiss eingeteilt und pro Team durchnummeriert (die Nummer ist die Wechselreihenfolge). Die Torhüter stehen im Team zuoberst.
3. **Sieger wählen:** Schwarz, Weiss oder Unentschieden.
4. **Spielübersicht:** Zeigt die Personen des Siegerteams mit ihren Punkten aus diesem Spiel.
5. **Gesamtübersicht:** Die Punkte dieses Spiels sind zu den bisherigen addiert, Rangliste mit Zwischenstand.
6. **«Nächstes Spiel generieren»:** Alle werden neu zufällig gemischt, weiter bei 2.
7. **«Turnier beenden»:** Zeigt die Schlussrangliste mit Podest. Der Coach beendet, wann er will (offene Rundenzahl).

## Punkte

| Ergebnis | Siegerteam | Verlierer | Bei Unentschieden |
|---|---|---|---|
| Punkte pro Person | 2 | 0 | 1 für alle |

Torhüter erhalten Punkte wie alle anderen.

## Teameinteilung

- **Grösse:** Bei gerader Zahl gleich gross. Bei ungerader Zahl ist ein Team eine Person grösser, wer das ist, wird pro Spiel zufällig bestimmt.
- **Torhüter:** Wer als Goalie markiert ist, steht immer im Tor und ist in seinem Team Nr. 1 (bzw. Nr. 1 und 2 bei zwei Goalies im selben Team).
  - 2 Goalies: einer pro Team.
  - 1 Goalie: Er kommt zufällig in Schwarz oder Weiss, das andere Team hat keinen festen Torhüter (der Coach regelt das vor Ort).
  - 3 oder mehr Goalies: möglichst gleichmässig auf die Teams verteilt (bei ungerader Zahl bekommt ein zufälliges Team einen mehr).
  - Kein Goalie: alle spielen Feld.
- **Reihenfolge:** Nach den Torhütern folgen die Feldspieler in zufälliger Reihenfolge.
- **Zufall:** In jedem Spiel wird neu gelost. Es gibt keine Rücksicht auf frühere Teams (Ausnahme: siehe Backlog SK-1).

## Rangliste

- Sortiert nach Punkten, absteigend. Gleichstand ergibt den gleichen Rang (1, 1, 3 …). Bei Gleichstand alphabetisch nach Name.
- Pro Person angezeigt: Rang, Name, Punkte, Spiele, Siege, Unentschieden, Niederlagen.

## Korrekturen

- Nur **die letzte Runde** lässt sich rückgängig machen (Resultat zurücknehmen oder die ganze Runde verwerfen).
- Über das Menü («☰» oben rechts) lässt sich die Spielerliste während des Turniers ändern: Neue starten mit 0 Punkten und werden ab dem nächsten Spiel eingeteilt, Fehlende scheiden aus (Punkte bleiben in der Rangliste, markiert mit «(weg)»). Ändert sich etwas bei laufendem Spiel, wird dieses verworfen und neu gelost. Ebenfalls im Menü: «Neues Turnier» (mit Rückfrage). Nach dem Beenden ist die Liste fix.

## Später geplant

- **Beste gegen Beste (SK-1):** Aus den Punkten der vorigen Spiele werden die Teams so gebildet, dass die Spieler:innen mit der höchsten Punktzahl auf beide Teams verteilt werden und gegeneinander antreten (nach Rangliste sortiert, abwechselnd auf Schwarz und Weiss, mit etwas Zufall). Das Muster ist bewusst austauschbar: `Teameinteilung` kennt eine Strategie.

## Technik

- Reines HTML und JavaScript (ES-Module ohne Build), gehostet auf GitHub Pages.
- Logik und Oberfläche getrennt: `src/domain` (Fachlogik, getestet), `src/speicher` (Browser-Speicher), `src/ui` (Anzeige).
- Zufall wird in die Logik hineingegeben (testbar mit festem Zufall).
