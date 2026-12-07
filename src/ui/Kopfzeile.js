import { Dom } from './Dom.js';

/** Titel mit Untertitel und Logo oben rechts. */
export class Kopfzeile {
  static erstellen(untertitel) {
    return Dom.element('header', { klasse: 'kopfzeile' }, [
      Dom.element('div', {}, [
        Dom.element('h1', { text: 'Stöckli-Turnier' }),
        Dom.element('p', { klasse: 'untertitel', text: untertitel }),
      ]),
      Dom.element('img', { klasse: 'logo', attribute: { src: 'Grizzlys_512x512.png', alt: 'Grizzlys' } }),
    ]);
  }
}
