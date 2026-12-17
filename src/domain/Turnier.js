import { Rangliste } from './Rangliste.js';
import { Runde } from './Runde.js';
import { Spieler } from './Spieler.js';
import { Spielerliste } from './Spielerliste.js';
import { ZufaelligeTeameinteilung } from './ZufaelligeTeameinteilung.js';

/**
 * Ein Stöckli-Abend: feste Teilnehmende, fortlaufende Runden, Rangliste.
 * Es gibt höchstens eine offene Runde. Korrigiert werden kann nur die letzte Runde.
 */
export class Turnier {
  constructor({ spieler, runden = [], beendet = false, zufall }) {
    this.spieler = spieler;
    this.runden = runden;
    this.beendet = beendet;
    this.teameinteilung = new ZufaelligeTeameinteilung(zufall);
  }

  static starten(spielerliste, zufall) {
    if (!spielerliste.kannTurnierStarten()) {
      throw new Error(`Für ein Turnier braucht es mindestens ${Spielerliste.MINDESTANZAHL_FUER_TURNIER} Personen.`);
    }
    return new Turnier({ spieler: spielerliste.alle(), zufall });
  }

  offeneRunde() {
    const letzte = this.runden.at(-1);
    return letzte && !letzte.istAbgeschlossen() ? letzte : null;
  }

  letzteAbgeschlosseneRunde() {
    const letzte = this.runden.at(-1);
    return letzte && letzte.istAbgeschlossen() ? letzte : null;
  }

  /** @returns {'offeneRunde'|'zwischenstand'|'beendet'} Was die Oberfläche gerade zeigen soll. */
  phase() {
    if (this.beendet) return 'beendet';
    return this.offeneRunde() ? 'offeneRunde' : 'zwischenstand';
  }

  /** Wer noch mitspielt. Ausgetretene bleiben in `spieler` (Rangliste, alte Runden), werden aber nicht mehr eingeteilt. */
  aktiveSpieler() {
    return this.spieler.filter((s) => s.aktiv);
  }

  spielerMitId(id) {
    return this.spieler.find((s) => s.id === id) ?? null;
  }

  neueRunde() {
    this.sicherstellenDassNichtBeendet();
    if (this.offeneRunde()) throw new Error('Die aktuelle Runde ist noch offen: erst das Ergebnis erfassen.');
    const { schwarz, weiss } = this.teameinteilung.einteilen(this.aktiveSpieler());
    const runde = new Runde({
      nummer: this.runden.length + 1,
      schwarz: schwarz.map((s) => s.id),
      weiss: weiss.map((s) => s.id),
    });
    this.runden.push(runde);
    return runde;
  }

  /** Eine Liste zum Bearbeiten: Kopien der aktiven Personen, neue Nummern beginnen nach allen bisherigen. */
  spielerlisteZumAendern() {
    const kopien = this.aktiveSpieler().map((s) => new Spieler({ id: s.id, name: s.name, istGoalie: s.istGoalie }));
    const hoechsteId = this.spieler.reduce((hoechste, s) => Math.max(hoechste, s.id), 0);
    return new Spielerliste(kopien, hoechsteId + 1);
  }

  /**
   * Übernimmt eine bearbeitete Liste (siehe spielerlisteZumAendern): Neue kommen dazu (mit 0 Punkten, ab dem nächsten Spiel),
   * Fehlende scheiden aus (Punkte bleiben), eine ausgetretene Person mit gleichem Namen kehrt zurück.
   * Ändert sich etwas und läuft ein Spiel, wird es verworfen (die Teams stimmen nicht mehr); neu losen ist Sache des Aufrufers.
   * @returns {boolean} ob sich etwas geändert hat
   */
  spielerAbgleichen(liste) {
    this.sicherstellenDassNichtBeendet();
    const gewuenscht = liste.alle();
    if (gewuenscht.length < Spielerliste.MINDESTANZAHL_FUER_TURNIER) {
      throw new Error(`Es braucht mindestens ${Spielerliste.MINDESTANZAHL_FUER_TURNIER} Personen.`);
    }
    let geaendert = false;
    const bleibenIds = new Set();
    gewuenscht.forEach((wunsch) => {
      const name = wunsch.name.toLowerCase();
      const vorhanden = this.spieler.find((s) => s.id === wunsch.id) ?? this.spieler.find((s) => !s.aktiv && s.name.toLowerCase() === name);
      if (!vorhanden) {
        this.spieler.push(new Spieler({ id: wunsch.id, name: wunsch.name, istGoalie: wunsch.istGoalie }));
        bleibenIds.add(wunsch.id);
        geaendert = true;
        return;
      }
      if (!vorhanden.aktiv || vorhanden.istGoalie !== wunsch.istGoalie) geaendert = true;
      vorhanden.aktiv = true;
      vorhanden.istGoalie = wunsch.istGoalie;
      bleibenIds.add(vorhanden.id);
    });
    this.spieler.forEach((s) => {
      if (s.aktiv && !bleibenIds.has(s.id)) {
        s.aktiv = false;
        geaendert = true;
      }
    });
    if (geaendert && this.offeneRunde()) this.runden.pop();
    return geaendert;
  }

  ergebnisErfassen(ergebnis) {
    this.sicherstellenDassNichtBeendet();
    const offene = this.offeneRunde();
    if (!offene) throw new Error('Es gibt keine offene Runde.');
    offene.ergebnisFestlegen(ergebnis);
  }

  ergebnisDerLetztenRundeZuruecknehmen() {
    this.sicherstellenDassNichtBeendet();
    const letzte = this.letzteAbgeschlosseneRunde();
    if (!letzte) throw new Error('Es gibt keine abgeschlossene Runde, die zurückgenommen werden kann.');
    letzte.ergebnisZuruecknehmen();
  }

  offeneRundeVerwerfen() {
    this.sicherstellenDassNichtBeendet();
    if (!this.offeneRunde()) throw new Error('Es gibt keine offene Runde.');
    this.runden.pop();
  }

  beenden() {
    if (this.offeneRunde()) throw new Error('Die aktuelle Runde ist noch offen: erst das Ergebnis erfassen.');
    this.beendet = true;
  }

  rangliste() {
    return new Rangliste(this.spieler, this.runden).eintraege();
  }

  podest() {
    return new Rangliste(this.spieler, this.runden).podest();
  }

  sicherstellenDassNichtBeendet() {
    if (this.beendet) throw new Error('Das Turnier ist beendet.');
  }

  toJSON() {
    return {
      spieler: this.spieler.map((s) => s.toJSON()),
      runden: this.runden.map((r) => r.toJSON()),
      beendet: this.beendet,
    };
  }

  static ausJson(daten, zufall) {
    return new Turnier({
      spieler: daten.spieler.map((s) => Spieler.ausJson(s)),
      runden: daten.runden.map((r) => Runde.ausJson(r)),
      beendet: Boolean(daten.beendet),
      zufall,
    });
  }
}
