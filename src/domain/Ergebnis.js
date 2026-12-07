import { Teamfarbe } from './Teamfarbe.js';

/** Ausgang eines Spiels: Schwarz gewinnt, Weiss gewinnt oder Unentschieden. */
export class Ergebnis {
  static SCHWARZ = Teamfarbe.SCHWARZ;
  static WEISS = Teamfarbe.WEISS;
  static UNENTSCHIEDEN = 'unentschieden';

  static PUNKTE_FUER_SIEG = 2;
  static PUNKTE_FUER_UNENTSCHIEDEN = 1;
  static PUNKTE_FUER_NIEDERLAGE = 0;

  static alle() {
    return [Ergebnis.SCHWARZ, Ergebnis.WEISS, Ergebnis.UNENTSCHIEDEN];
  }

  static istGueltig(wert) {
    return Ergebnis.alle().includes(wert);
  }

  /** @returns {'sieg'|'unentschieden'|'niederlage'} */
  static ausgangFuer(ergebnis, teamfarbe) {
    if (ergebnis === Ergebnis.UNENTSCHIEDEN) return 'unentschieden';
    return ergebnis === teamfarbe ? 'sieg' : 'niederlage';
  }

  static punkteFuer(ergebnis, teamfarbe) {
    const ausgang = Ergebnis.ausgangFuer(ergebnis, teamfarbe);
    if (ausgang === 'sieg') return Ergebnis.PUNKTE_FUER_SIEG;
    if (ausgang === 'unentschieden') return Ergebnis.PUNKTE_FUER_UNENTSCHIEDEN;
    return Ergebnis.PUNKTE_FUER_NIEDERLAGE;
  }
}
