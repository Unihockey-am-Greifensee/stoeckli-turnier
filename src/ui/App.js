import { FotoPruefAnsicht } from './FotoPruefAnsicht.js';
import { RundenAnsicht } from './RundenAnsicht.js';
import { SchlussrangAnsicht } from './SchlussrangAnsicht.js';
import { VERSION } from './Version.js';
import { NamenAusText } from '../domain/NamenAusText.js';
import { Spielerliste } from '../domain/Spielerliste.js';
import { SpielerlistenAnsicht } from './SpielerlistenAnsicht.js';
import { SpielerlistenSpeicher } from '../speicher/SpielerlistenSpeicher.js';
import { TextErkennung } from '../erkennung/TextErkennung.js';
import { Turnier } from '../domain/Turnier.js';
import { TurnierSpeicher } from '../speicher/TurnierSpeicher.js';
import { ZwischenstandAnsicht } from './ZwischenstandAnsicht.js';
import { Zufall } from '../domain/Zufall.js';
import { Dom } from './Dom.js';

/** Verbindet Ansichten, Fachlogik und Speicher. Enthält keine Fachregeln: leitet Eingaben weiter und zeichnet neu. */
export class App {
  constructor(wurzel, browserspeicher, textErkennung = new TextErkennung()) {
    this.wurzel = wurzel;
    this.textErkennung = textErkennung;
    this.foto = null; // null | { wirdGelesen: true } | { vorschlaege: [{name, sicher}, ...] }
    this.zufall = new Zufall();
    this.turnierSpeicher = new TurnierSpeicher(browserspeicher);
    this.spielerlistenSpeicher = new SpielerlistenSpeicher(browserspeicher);
    this.turnier = this.turnierSpeicher.laden(this.zufall);
    this.entwurf = new Spielerliste();
    this.fehlermeldung = null;
  }

  starten() {
    this.zeichnen();
  }

  zeichnen() {
    Dom.leeren(this.wurzel);
    const { inhalt, nameFeld } = this.aktuelleAnsicht();
    this.wurzel.append(inhalt, App.fusszeile());
    if (nameFeld) nameFeld.focus();
    window.scrollTo(0, 0);
  }

  aktuelleAnsicht() {
    if (!this.turnier && this.foto?.vorschlaege) {
      return { inhalt: FotoPruefAnsicht.erstellen({ vorschlaege: this.foto.vorschlaege, aktionen: this.fotoAktionen() }) };
    }
    if (!this.turnier) return this.spielerlistenAnsicht();
    const phase = this.turnier.phase();
    if (phase === 'offeneRunde') {
      return { inhalt: RundenAnsicht.erstellen({ turnier: this.turnier, runde: this.turnier.offeneRunde(), aktionen: this.rundenAktionen() }) };
    }
    if (phase === 'beendet') {
      return { inhalt: SchlussrangAnsicht.erstellen({ turnier: this.turnier, aktionen: { neuesTurnier: () => this.neuesTurnier() } }) };
    }
    return { inhalt: ZwischenstandAnsicht.erstellen({ turnier: this.turnier, aktionen: this.zwischenstandAktionen() }) };
  }

  spielerlistenAnsicht() {
    const letzteListe = this.spielerlistenSpeicher.laden();
    const { wurzel, nameFeld } = SpielerlistenAnsicht.erstellen({
      spielerliste: this.entwurf,
      letzteListeAnzahl: letzteListe.anzahl(),
      fehlermeldung: this.fehlermeldung,
      fotoWirdGelesen: Boolean(this.foto?.wirdGelesen),
      aktionen: {
        hinzufuegen: (name, istGoalie) => this.ausfuehren(() => this.entwurf.hinzufuegen(name, istGoalie)),
        entfernen: (id) => this.ausfuehren(() => this.entwurf.entfernen(id)),
        goalieUmschalten: (id) => this.ausfuehren(() => this.entwurf.goalieUmschalten(id)),
        letzteListeUebernehmen: () => this.ausfuehren(() => (this.entwurf = letzteListe)),
        fotoWaehlen: (datei) => this.fotoLesen(datei),
        starten: () => this.turnierStarten(),
      },
    });
    return { inhalt: wurzel, nameFeld };
  }

  fotoAktionen() {
    return {
      uebernehmen: (namen) =>
        this.ausfuehren(() => {
          const { uebersprungen } = this.entwurf.mehrereHinzufuegen(namen);
          this.foto = null;
          if (uebersprungen.length > 0) throw new Error(`Schon in der Liste: ${uebersprungen.join(', ')}.`);
        }),
      abbrechen: () => {
        this.foto = null;
        this.zeichnen();
      },
    };
  }

  async fotoLesen(datei) {
    this.foto = { wirdGelesen: true };
    this.fehlermeldung = null;
    this.zeichnen();
    try {
      const text = await this.textErkennung.erkennen(datei);
      this.foto = { vorschlaege: NamenAusText.extrahieren(text) };
    } catch (fehler) {
      this.foto = null;
      this.fehlermeldung = `Das Bild konnte nicht gelesen werden (${fehler?.message || fehler || 'unbekannter Fehler'}). Bitte Internetverbindung prüfen und es nochmals versuchen.`;
    }
    this.zeichnen();
  }

  rundenAktionen() {
    return {
      ergebnisErfassen: (ergebnis) => this.aendern(() => this.turnier.ergebnisErfassen(ergebnis)),
      rundeVerwerfen: () => {
        if (window.confirm('Dieses Spiel verwerfen und neu losen?')) {
          this.aendern(() => {
            this.turnier.offeneRundeVerwerfen();
            this.turnier.neueRunde();
          });
        }
      },
    };
  }

  zwischenstandAktionen() {
    return {
      naechstesSpiel: () => this.aendern(() => this.turnier.neueRunde()),
      ergebnisZuruecknehmen: () => this.aendern(() => this.turnier.ergebnisDerLetztenRundeZuruecknehmen()),
      beenden: () => {
        if (window.confirm('Turnier beenden und Schlussrangliste anzeigen?')) this.aendern(() => this.turnier.beenden());
      },
    };
  }

  turnierStarten() {
    this.ausfuehren(() => {
      this.turnier = Turnier.starten(this.entwurf, this.zufall);
      this.spielerlistenSpeicher.speichern(this.entwurf);
      this.turnier.neueRunde();
      this.turnierSpeicher.speichern(this.turnier);
    });
  }

  neuesTurnier() {
    if (!window.confirm('Neues Turnier beginnen? Der Stand dieses Turniers wird gelöscht.')) return;
    this.turnierSpeicher.loeschen();
    this.turnier = null;
    this.entwurf = new Spielerliste();
    this.zeichnen();
  }

  /** Ändert das Turnier, merkt den Stand und zeichnet neu. */
  aendern(aenderung) {
    this.ausfuehren(() => {
      aenderung();
      this.turnierSpeicher.speichern(this.turnier);
    });
  }

  /** Führt eine Aktion aus; Fehlermeldungen der Fachlogik werden angezeigt statt geworfen. */
  ausfuehren(aktion) {
    try {
      aktion();
      this.fehlermeldung = null;
    } catch (fehler) {
      this.fehlermeldung = fehler.message;
    }
    this.zeichnen();
  }

  static fusszeile() {
    return Dom.element('footer', { text: `© ${new Date().getFullYear()} Unihockey am Greifensee · Stand ${VERSION}` });
  }
}
