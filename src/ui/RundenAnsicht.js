import { Dom } from './Dom.js';
import { Ergebnis } from '../domain/Ergebnis.js';
import { Kopfzeile } from './Kopfzeile.js';
import { Teamfarbe } from '../domain/Teamfarbe.js';

const TEAMNAMEN = { [Teamfarbe.SCHWARZ]: 'Schwarz', [Teamfarbe.WEISS]: 'Weiss' };

/**
 * Offene Runde: zwei nummerierte Teams, darunter die Sieger-Wahl.
 * aktionen = { ergebnisErfassen(ergebnis), rundeVerwerfen() }, menue = Einträge fürs Menü oben rechts
 */
export class RundenAnsicht {
  static erstellen({ turnier, runde, aktionen, menue }) {
    const teams = Teamfarbe.alle().map((farbe) => RundenAnsicht.team(turnier, runde, farbe));
    return Dom.element('main', {}, [
      Kopfzeile.erstellen(`Spiel ${runde.nummer}`, menue),
      Dom.element('div', { klasse: 'teams' }, teams),
      Dom.element('h2', { text: 'Wer hat gewonnen?' }),
      Dom.element('div', { klasse: 'ergebnis-knoepfe' }, [
        Dom.knopf('Schwarz', () => aktionen.ergebnisErfassen(Ergebnis.SCHWARZ), { klasse: 'knopf knopf-schwarz' }),
        Dom.knopf('Unentschieden', () => aktionen.ergebnisErfassen(Ergebnis.UNENTSCHIEDEN), { klasse: 'knopf knopf-hell' }),
        Dom.knopf('Weiss', () => aktionen.ergebnisErfassen(Ergebnis.WEISS), { klasse: 'knopf knopf-weiss' }),
      ]),
      Dom.knopf('Neu losen (Spiel verwerfen)', aktionen.rundeVerwerfen, { klasse: 'knopf-link' }),
    ]);
  }

  static team(turnier, runde, farbe) {
    const personen = runde.spielerIdsVon(farbe).map((id, index) => {
      const spieler = turnier.spielerMitId(id);
      return Dom.element('li', { klasse: 'teamzeile' }, [
        Dom.element('span', { klasse: 'nummer', text: String(index + 1) }),
        Dom.element('span', { klasse: 'name', text: spieler.name }),
        spieler.istGoalie ? Dom.element('span', { klasse: 'torhueter', text: '🥅', attribute: { title: 'Goalie', 'aria-label': 'Goalie' } }) : null,
      ]);
    });
    return Dom.element('section', { klasse: `team team-${farbe}` }, [
      Dom.element('h2', { text: `${TEAMNAMEN[farbe]} (${personen.length})` }),
      Dom.element('ol', { klasse: 'teamliste' }, personen),
    ]);
  }
}
