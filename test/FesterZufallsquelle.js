/** Testdouble: liefert reproduzierbare Zufallszahlen von 0 bis unter 1 (Mulberry32). */
export class FesterZufallsquelle {
  constructor(startwert) {
    this.zustand = startwert >>> 0;
  }

  naechsteZahl() {
    this.zustand = (this.zustand + 0x6d2b79f5) >>> 0;
    let t = this.zustand;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  alsFunktion() {
    return () => this.naechsteZahl();
  }
}
