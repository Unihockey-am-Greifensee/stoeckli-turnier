/** Kapselt den Zufall, damit Tests mit festen Zahlen laufen. */
export class Zufall {
  /** @param {() => number} quelle liefert Zahlen von 0 bis unter 1 */
  constructor(quelle = Math.random) {
    this.quelle = quelle;
  }

  ganzzahlKleinerAls(obergrenze) {
    return Math.floor(this.quelle() * obergrenze);
  }

  muenzwurf() {
    return this.ganzzahlKleinerAls(2) === 0;
  }

  /** Gibt eine neue, gemischte Liste zurück (Fisher-Yates). */
  mischen(liste) {
    const kopie = [...liste];
    for (let i = kopie.length - 1; i > 0; i -= 1) {
      const j = this.ganzzahlKleinerAls(i + 1);
      [kopie[i], kopie[j]] = [kopie[j], kopie[i]];
    }
    return kopie;
  }
}
