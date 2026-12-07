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

  spielerMitId(id) {
    return this.spieler.find((s) => s.id === id) ?? null;
  }

  neueRunde() {
    this.sicherstellenDassNichtBeendet();
    if (this.offeneRunde()) throw new Error('Die aktuelle Runde ist noch offen: erst das Ergebnis erfassen.');
    const { schwarz, weiss } = this.teameinteilung.einteilen(this.spieler);
    const runde = new Runde({
      nummer: this.runden.length + 1,
      schwarz: schwarz.map((s) => s.id),
      weiss: weiss.map((s) => s.id),
    });
    this.runden.push(runde);
    return runde;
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
