import { Dom } from './Dom.js';
import { Ergebnis } from '../domain/Ergebnis.js';
import { Kopfzeile } from './Kopfzeile.js';
import { RanglisteTabelle } from './RanglisteTabelle.js';

const ERGEBNISTEXTE = {
  [Ergebnis.SCHWARZ]: 'Schwarz hat gewonnen',
  [Ergebnis.WEISS]: 'Weiss hat gewonnen',
  [Ergebnis.UNENTSCHIEDEN]: 'Unentschieden',
};

/**
 * Nach einem Spiel: erst die Spielübersicht (wer Punkte geholt hat), dann die Gesamtübersicht.
 * Vor dem ersten Spiel nur die Aufforderung, ein Spiel zu generieren.
 * aktionen = { naechstesSpiel(), ergebnisZuruecknehmen(), beenden() }, menue = Einträge fürs Menü oben rechts
 */
export class ZwischenstandAnsicht {
  static erstellen({ turnier, aktionen, menue }) {
    const runde = turnier.letzteAbgeschlosseneRunde();
    const abschnitte = runde ? [ZwischenstandAnsicht.spieluebersicht(turnier, runde), ZwischenstandAnsicht.gesamtuebersicht(turnier, runde)] : [];
    return Dom.element('main', {}, [
      Kopfzeile.erstellen(runde ? `Nach Spiel ${runde.nummer}` : 'Bereit', menue),
      ...abschnitte,
      Dom.knopf('Nächstes Spiel generieren', aktionen.naechstesSpiel),
      runde ? Dom.knopf('Resultat zurücknehmen', aktionen.ergebnisZuruecknehmen, { klasse: 'knopf knopf-hell' }) : null,
      runde ? Dom.knopf('Turnier beenden', aktionen.beenden, { klasse: 'knopf-link' }) : null,
    ]);
  }

  static spieluebersicht(turnier, runde) {
    const empfaenger = runde.spielerIdsMitPunkten().map((id) => {
      const spieler = turnier.spielerMitId(id);
      return Dom.element('li', { klasse: 'teamzeile' }, [
        Dom.element('span', { klasse: 'name', text: spieler.name }),
        Dom.element('span', { klasse: 'plus', text: `+${runde.punkteVon(id)}` }),
      ]);
    });
    return Dom.element('section', {}, [
      Dom.element('h2', { text: `Spiel ${runde.nummer}: ${ERGEBNISTEXTE[runde.ergebnis]}` }),
      Dom.element('ul', { klasse: 'spielerliste' }, empfaenger),
    ]);
  }

  static gesamtuebersicht(turnier, runde) {
    return Dom.element('section', {}, [
      Dom.element('h2', { text: 'Gesamtübersicht' }),
      RanglisteTabelle.erstellen(turnier.rangliste(), { runde }),
    ]);
  }
}
