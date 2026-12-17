import { Dom } from './Dom.js';
import { Kopfzeile } from './Kopfzeile.js';

/**
 * Erkannte Namen prüfen, bevor sie übernommen werden. Jeder Name ist ein Textfeld mit Häkchen (Erkennungsfehler lassen sich korrigieren). Unsichere Vorschläge sind nicht vorausgewählt.
 * aktionen = { uebernehmen(namen), abbrechen() }
 */
export class FotoPruefAnsicht {
  static erstellen({ vorschlaege, aktionen }) {
    const zeilen = vorschlaege.map(({ name, sicher }) => {
      const haken = Dom.element('input', { attribute: { type: 'checkbox', checked: sicher, 'aria-label': 'Übernehmen' } });
      const feld = Dom.element('input', { attribute: { type: 'text', value: name, maxlength: 40, autocomplete: 'off', 'aria-label': 'Name' } });
      return { haken, feld, zeile: Dom.element('li', { klasse: 'spielerzeile pruefzeile' }, [haken, feld]) };
    });
    const gewaehlteNamen = () => zeilen.filter((z) => z.haken.checked).map((z) => z.feld.value);

    const inhalt =
      vorschlaege.length === 0
        ? [Dom.element('p', { klasse: 'hinweis', text: 'Auf dem Bild wurden keine Namen erkannt. Ein schärferes Bild oder ein Screenshot hilft.' })]
        : [
            Dom.element('p', { klasse: 'hinweis', text: 'Bitte prüfen: Falsche Namen korrigieren oder abwählen. Unsichere Zeilen sind nicht angehakt. Alle werden als Feldspieler übernommen, Goalies markierst du danach.' }),
            Dom.element('ul', { klasse: 'spielerliste' }, zeilen.map((z) => z.zeile)),
          ];

    return Dom.element('main', {}, [
      Kopfzeile.erstellen('Erkannte Namen'),
      ...inhalt,
      vorschlaege.length === 0 ? null : Dom.knopf('Übernehmen', () => aktionen.uebernehmen(gewaehlteNamen())),
      Dom.knopf('Abbrechen', aktionen.abbrechen, { klasse: 'knopf knopf-hell' }),
    ]);
  }
}
