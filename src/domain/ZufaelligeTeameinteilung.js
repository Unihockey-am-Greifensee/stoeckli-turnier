import { Teamfarbe } from './Teamfarbe.js';

/**
 * Teilt alle Spieler zufällig in Schwarz und Weiss ein.
 * Die Reihenfolge im Team ist die Wechselnummer: Torhüter zuoberst, dann die Feldspieler.
 * Weitere Strategien (z.B. nach Rangliste, SK-1) bieten dieselbe Methode `einteilen` an.
 */
export class ZufaelligeTeameinteilung {
  constructor(zufall) {
    this.zufall = zufall;
  }

  /** @returns {{schwarz: Spieler[], weiss: Spieler[]}} */
  einteilen(spieler) {
    if (spieler.length < 2) throw new Error('Für eine Einteilung braucht es mindestens 2 Spieler.');

    const groessen = this.teamgroessenBestimmen(spieler.length);
    const torhueter = this.zufall.mischen(spieler.filter((s) => s.istGoalie));
    const feldspieler = this.zufall.mischen(spieler.filter((s) => !s.istGoalie));

    const teams = { schwarz: [], weiss: [] };
    this.torhueterVerteilen(torhueter, teams, groessen);
    this.mitFeldspielernAuffuellen(feldspieler, teams, groessen);
    return teams;
  }

  /** Bei ungerader Zahl ist ein zufälliges Team um eine Person grösser. */
  teamgroessenBestimmen(anzahl) {
    const kleiner = Math.floor(anzahl / 2);
    const groesser = anzahl - kleiner;
    return this.zufall.muenzwurf()
      ? { schwarz: groesser, weiss: kleiner }
      : { schwarz: kleiner, weiss: groesser };
  }

  /** Jeder Torhüter kommt in das Team mit den wenigsten Torhütern, das noch Platz hat; bei Gleichstand entscheidet der Zufall. */
  torhueterVerteilen(torhueter, teams, groessen) {
    for (const person of torhueter) {
      const mitPlatz = Teamfarbe.alle().filter((farbe) => teams[farbe].length < groessen[farbe]);
      const wenigste = Math.min(...mitPlatz.map((farbe) => teams[farbe].length));
      const kandidaten = mitPlatz.filter((farbe) => teams[farbe].length === wenigste);
      const gewaehlt = kandidaten[this.zufall.ganzzahlKleinerAls(kandidaten.length)];
      teams[gewaehlt].push(person);
    }
  }

  mitFeldspielernAuffuellen(feldspieler, teams, groessen) {
    let naechster = 0;
    for (const farbe of Teamfarbe.alle()) {
      const fehlend = groessen[farbe] - teams[farbe].length;
      teams[farbe].push(...feldspieler.slice(naechster, naechster + fehlend));
      naechster += fehlend;
    }
  }
}
