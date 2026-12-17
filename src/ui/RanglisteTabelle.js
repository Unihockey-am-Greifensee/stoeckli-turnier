import { Dom } from './Dom.js';

/** Zeigt Rangliste-Einträge. Mit `punkteDieserRunde` erscheint hinter den Punkten «+2» o. ä. */
export class RanglisteTabelle {
  static erstellen(eintraege, { runde = null } = {}) {
    const kopf = Dom.element('tr', {}, [
      Dom.element('th', { text: 'Rang' }),
      Dom.element('th', { text: 'Name' }),
      Dom.element('th', { text: 'Punkte', klasse: 'zahl' }),
      Dom.element('th', { text: 'Sp', klasse: 'zahl', attribute: { title: 'Spiele' } }),
      Dom.element('th', { text: 'S', klasse: 'zahl', attribute: { title: 'Siege' } }),
      Dom.element('th', { text: 'U', klasse: 'zahl', attribute: { title: 'Unentschieden' } }),
      Dom.element('th', { text: 'N', klasse: 'zahl', attribute: { title: 'Niederlagen' } }),
    ]);
    const zeilen = eintraege.map((eintrag) => RanglisteTabelle.zeile(eintrag, runde));
    return Dom.element('div', { klasse: 'tabellenrahmen' }, [
      Dom.element('table', { klasse: 'rangliste' }, [Dom.element('thead', {}, [kopf]), Dom.element('tbody', {}, zeilen)]),
    ]);
  }

  static zeile(eintrag, runde) {
    const punkteDerRunde = runde ? runde.punkteVon(eintrag.spieler.id) : 0;
    const punkte = Dom.element('td', { klasse: 'zahl punkte' }, [
      Dom.element('span', { text: String(eintrag.punkte) }),
      punkteDerRunde > 0 ? Dom.element('span', { klasse: 'plus', text: ` +${punkteDerRunde}` }) : null,
    ]);
    return Dom.element('tr', {}, [
      Dom.element('td', { text: String(eintrag.rang), klasse: 'rang' }),
      Dom.element('td', { text: eintrag.spieler.name + (eintrag.spieler.istGoalie ? ' 🥅' : '') + (eintrag.spieler.aktiv ? '' : ' (weg)') }),
      punkte,
      Dom.element('td', { text: String(eintrag.spiele), klasse: 'zahl' }),
      Dom.element('td', { text: String(eintrag.siege), klasse: 'zahl' }),
      Dom.element('td', { text: String(eintrag.unentschieden), klasse: 'zahl' }),
      Dom.element('td', { text: String(eintrag.niederlagen), klasse: 'zahl' }),
    ]);
  }
}
