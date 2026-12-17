import { Spieler } from './Spieler.js';

/** Die erfassten Teilnehmenden vor dem Turnierstart. */
export class Spielerliste {
  static MINDESTANZAHL_FUER_TURNIER = 2;

  /** `naechsteId`: erste Nummer für neue Personen; Mindestwert, falls schon Personen (zum Beispiel Ausgetretene) Nummern belegen. */
  constructor(spieler = [], naechsteId = 1) {
    this.spieler = spieler;
    this.naechsteId = Math.max(naechsteId, spieler.reduce((hoechste, s) => Math.max(hoechste, s.id), 0) + 1);
  }

  alle() {
    return [...this.spieler];
  }

  anzahl() {
    return this.spieler.length;
  }

  anzahlGoalies() {
    return this.spieler.filter((s) => s.istGoalie).length;
  }

  kannTurnierStarten() {
    return this.anzahl() >= Spielerliste.MINDESTANZAHL_FUER_TURNIER;
  }

  hinzufuegen(name, istGoalie = false) {
    const bereinigt = String(name ?? '').trim();
    if (!bereinigt) throw new Error('Bitte einen Namen eingeben.');
    if (this.spieler.some((s) => s.name.toLowerCase() === bereinigt.toLowerCase())) {
      throw new Error(`«${bereinigt}» ist schon in der Liste.`);
    }
    const neu = new Spieler({ id: this.naechsteId, name: bereinigt, istGoalie });
    this.naechsteId += 1;
    this.spieler.push(neu);
    return neu;
  }

  /** Fügt mehrere Namen als Feldspieler hinzu. Wer schon in der Liste ist (oder leer), wird übersprungen. */
  mehrereHinzufuegen(namen) {
    const hinzugefuegt = [];
    const uebersprungen = [];
    namen.forEach((name) => {
      try {
        hinzugefuegt.push(this.hinzufuegen(name));
      } catch {
        uebersprungen.push(String(name ?? '').trim());
      }
    });
    return { hinzugefuegt, uebersprungen: uebersprungen.filter((name) => name !== '') };
  }

  entfernen(id) {
    this.spieler = this.spieler.filter((s) => s.id !== id);
  }

  goalieUmschalten(id) {
    const gefunden = this.spieler.find((s) => s.id === id);
    if (gefunden) gefunden.istGoalie = !gefunden.istGoalie;
  }

  toJSON() {
    return { spieler: this.spieler.map((s) => s.toJSON()), naechsteId: this.naechsteId };
  }

  static ausJson(daten) {
    const liste = new Spielerliste((daten?.spieler ?? []).map((s) => Spieler.ausJson(s)));
    if (daten?.naechsteId > liste.naechsteId) liste.naechsteId = daten.naechsteId;
    return liste;
  }
}
