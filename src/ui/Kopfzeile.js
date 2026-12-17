import { Dom } from './Dom.js';

/**
 * Titel mit Untertitel, optionalem Menü («☰») und Logo oben rechts.
 * menue = [{ text, beiKlick }]; leer oder weggelassen: kein Menü.
 */
export class Kopfzeile {
  static erstellen(untertitel, menue = []) {
    return Dom.element('header', { klasse: 'kopfzeile' }, [
      Dom.element('div', {}, [
        Dom.element('h1', { text: 'Stöckli-Turnier' }),
        Dom.element('p', { klasse: 'untertitel', text: untertitel }),
      ]),
      Dom.element('div', { klasse: 'kopf-rechts' }, [
        Kopfzeile.menue(menue),
        Dom.element('img', { klasse: 'logo', attribute: { src: 'Grizzlys_512x512.png', alt: 'Grizzlys' } }),
      ]),
    ]);
  }

  static menue(eintraege) {
    if (eintraege.length === 0) return null;
    const knoepfe = eintraege.map(({ text, beiKlick }) => Dom.knopf(text, beiKlick, { klasse: 'menue-eintrag' }));
    return Dom.element('details', { klasse: 'menue' }, [
      Dom.element('summary', { text: '☰', attribute: { 'aria-label': 'Menü' } }),
      Dom.element('div', { klasse: 'menue-liste' }, knoepfe),
    ]);
  }
}
