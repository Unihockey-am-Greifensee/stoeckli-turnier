import { RanglistenEintrag } from './RanglistenEintrag.js';

const ANZAHL_PODESTSTUFEN = 3;

/** Rangliste nach Punkten. Gleichstand ergibt den gleichen Rang (1, 2, 2, 4), innerhalb eines Rangs alphabetisch. */
export class Rangliste {
  constructor(spieler, runden) {
    this.spieler = spieler;
    this.runden = runden;
  }

  eintraege() {
    const eintraege = this.spieler.map((s) => {
      const eintrag = new RanglistenEintrag(s);
      this.runden.forEach((runde) => eintrag.aus(runde));
      return eintrag;
    });
    eintraege.sort((a, b) => b.punkte - a.punkte || a.spieler.name.localeCompare(b.spieler.name, 'de'));
    eintraege.forEach((eintrag, index) => {
      const vorgaenger = eintraege[index - 1];
      eintrag.rang = vorgaenger && vorgaenger.punkte === eintrag.punkte ? vorgaenger.rang : index + 1;
    });
    return eintraege;
  }

  /** Stufen für die Ränge 1 bis 3. Wer keine Punkte hat, steht nicht auf dem Podest. */
  podest() {
    const stufen = [];
    this.eintraege()
      .filter((eintrag) => eintrag.punkte > 0 && eintrag.rang <= ANZAHL_PODESTSTUFEN)
      .forEach((eintrag) => {
        const stufe = stufen.find((s) => s.rang === eintrag.rang);
        if (stufe) stufe.eintraege.push(eintrag);
        else stufen.push({ rang: eintrag.rang, eintraege: [eintrag] });
      });
    return stufen;
  }
}
