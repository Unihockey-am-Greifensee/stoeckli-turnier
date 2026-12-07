import { Spielerliste } from '../domain/Spielerliste.js';

/** Merkt die zuletzt benutzte Spielerliste im Browser (localStorage). */
export class SpielerlistenSpeicher {
  static SCHLUESSEL = 'stoeckli-turnier.spielerliste';

  constructor(browserspeicher) {
    this.browserspeicher = browserspeicher;
  }

  speichern(spielerliste) {
    try {
      this.browserspeicher.setItem(SpielerlistenSpeicher.SCHLUESSEL, JSON.stringify(spielerliste.toJSON()));
    } catch {
      // Speicher gesperrt: ohne Merken weiterarbeiten.
    }
  }

  laden() {
    try {
      const text = this.browserspeicher.getItem(SpielerlistenSpeicher.SCHLUESSEL);
      return Spielerliste.ausJson(text ? JSON.parse(text) : null);
    } catch {
      return new Spielerliste();
    }
  }
}
