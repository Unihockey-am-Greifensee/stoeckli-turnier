import { Turnier } from '../domain/Turnier.js';

/** Merkt den Turnierstand im Browser (localStorage). Nicht verfügbarer oder kaputter Speicher ist kein Fehler. */
export class TurnierSpeicher {
  static SCHLUESSEL = 'stoeckli-turnier.turnier';

  constructor(browserspeicher) {
    this.browserspeicher = browserspeicher;
  }

  speichern(turnier) {
    try {
      this.browserspeicher.setItem(TurnierSpeicher.SCHLUESSEL, JSON.stringify(turnier.toJSON()));
    } catch {
      // Speicher gesperrt (z.B. privater Modus): das Turnier läuft weiter, nur ohne Merken.
    }
  }

  laden(zufall) {
    try {
      const text = this.browserspeicher.getItem(TurnierSpeicher.SCHLUESSEL);
      return text ? Turnier.ausJson(JSON.parse(text), zufall) : null;
    } catch {
      return null;
    }
  }

  loeschen() {
    try {
      this.browserspeicher.removeItem(TurnierSpeicher.SCHLUESSEL);
    } catch {
      // siehe speichern
    }
  }
}
