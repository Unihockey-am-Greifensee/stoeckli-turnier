import { Dom } from './Dom.js';
import { Kopfzeile } from './Kopfzeile.js';
import { RanglisteTabelle } from './RanglisteTabelle.js';

const MEDAILLEN = { 1: '🥇', 2: '🥈', 3: '🥉' };

/**
 * Nach «Turnier beenden»: Podest und Schlussrangliste.
 * aktionen = { neuesTurnier() }
 */
export class SchlussrangAnsicht {
  static erstellen({ turnier, aktionen }) {
    const podest = turnier.podest();
    const stufen = podest.map((stufe) =>
      Dom.element('div', { klasse: `podeststufe stufe-${stufe.rang}` }, [
        Dom.element('span', { klasse: 'medaille', text: MEDAILLEN[stufe.rang] }),
        Dom.element('span', { klasse: 'name', text: stufe.eintraege.map((e) => e.spieler.name).join(', ') }),
        Dom.element('span', { klasse: 'punkte', text: `${stufe.eintraege[0].punkte} Punkte` }),
      ]),
    );
    return Dom.element('main', {}, [
      Kopfzeile.erstellen(`Schlussrangliste nach ${turnier.runden.length} Spielen`),
      stufen.length ? Dom.element('div', { klasse: 'podest' }, stufen) : null,
      RanglisteTabelle.erstellen(turnier.rangliste()),
      Dom.knopf('Neues Turnier', aktionen.neuesTurnier),
    ]);
  }
}
