import { Ergebnis } from './Ergebnis.js';
import { Teamfarbe } from './Teamfarbe.js';

/** Ein Spiel: zwei nummerierte Teams (Reihenfolge = Wechselnummer) und, sobald bekannt, das Ergebnis. */
export class Runde {
  constructor({ nummer, schwarz, weiss, ergebnis = null }) {
    this.nummer = nummer;
    this.teams = { schwarz: [...schwarz], weiss: [...weiss] };
    this.ergebnis = ergebnis;
  }

  istAbgeschlossen() {
    return this.ergebnis !== null;
  }

  ergebnisFestlegen(ergebnis) {
    if (!Ergebnis.istGueltig(ergebnis)) throw new Error(`Ungültiges Ergebnis: ${ergebnis}`);
    this.ergebnis = ergebnis;
  }

  ergebnisZuruecknehmen() {
    this.ergebnis = null;
  }

  spielerIdsVon(teamfarbe) {
    return [...this.teams[teamfarbe]];
  }

  teamfarbeVon(spielerId) {
    return Teamfarbe.alle().find((farbe) => this.teams[farbe].includes(spielerId)) ?? null;
  }

  /** Wechselnummer im Team, beginnend bei 1. */
  nummerImTeamVon(spielerId) {
    const farbe = this.teamfarbeVon(spielerId);
    return farbe ? this.teams[farbe].indexOf(spielerId) + 1 : null;
  }

  /** @returns {'sieg'|'unentschieden'|'niederlage'|null} null bei offener Runde oder fremder Person */
  ausgangVon(spielerId) {
    const farbe = this.teamfarbeVon(spielerId);
    if (!this.istAbgeschlossen() || !farbe) return null;
    return Ergebnis.ausgangFuer(this.ergebnis, farbe);
  }

  punkteVon(spielerId) {
    const farbe = this.teamfarbeVon(spielerId);
    if (!this.istAbgeschlossen() || !farbe) return 0;
    return Ergebnis.punkteFuer(this.ergebnis, farbe);
  }

  /** Personen, die in dieser Runde Punkte erhalten haben (Siegerteam, bei Unentschieden alle). */
  spielerIdsMitPunkten() {
    return Teamfarbe.alle()
      .flatMap((farbe) => this.spielerIdsVon(farbe))
      .filter((id) => this.punkteVon(id) > 0)
      .sort((a, b) => a - b);
  }

  toJSON() {
    return { nummer: this.nummer, schwarz: this.teams.schwarz, weiss: this.teams.weiss, ergebnis: this.ergebnis };
  }

  static ausJson(daten) {
    return new Runde({ nummer: daten.nummer, schwarz: daten.schwarz, weiss: daten.weiss, ergebnis: daten.ergebnis ?? null });
  }
}
