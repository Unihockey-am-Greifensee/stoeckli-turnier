import { Dom } from './Dom.js';
import { Kopfzeile } from './Kopfzeile.js';

/**
 * Teilnehmende erfassen. Zeigt an und leitet weiter:
 * aktionen = { hinzufuegen(name, istGoalie), entfernen(id), goalieUmschalten(id), letzteListeUebernehmen(), fotoWaehlen(datei), starten(), abbrechen()? }
 * titel: Untertitel der Seite; startText: Beschriftung des Hauptknopfs; hinweis: optionaler Hinweis; `abbrechen` nur beim Ändern während des Turniers.
 */
export class SpielerlistenAnsicht {
  static erstellen({ spielerliste, letzteListeAnzahl, fehlermeldung, fotoWirdGelesen, aktionen, titel = 'Wer ist heute dabei?', startText = 'Spiel generieren', hinweis = null }) {
    const nameFeld = Dom.element('input', {
      attribute: { type: 'text', id: 'name', placeholder: 'Name', autocomplete: 'off', autocapitalize: 'words', maxlength: 40 },
    });
    const goalieFeld = Dom.element('input', { attribute: { type: 'checkbox', id: 'goalie' } });
    const formular = Dom.element('form', { klasse: 'erfassung' }, [
      Dom.element('label', { klasse: 'feldname', text: 'Name', attribute: { for: 'name' } }),
      Dom.element('div', { klasse: 'eingabezeile' }, [
        nameFeld,
        Dom.element('label', { klasse: 'goalie-wahl' }, [goalieFeld, Dom.element('span', { text: 'Goalie' })]),
        Dom.element('button', { klasse: 'knopf', text: 'Hinzufügen', attribute: { type: 'submit' } }),
      ]),
    ]);
    formular.addEventListener('submit', (ereignis) => {
      ereignis.preventDefault();
      aktionen.hinzufuegen(nameFeld.value, goalieFeld.checked);
    });

    const uebernehmen =
      spielerliste.anzahl() === 0 && letzteListeAnzahl > 0
        ? Dom.knopf(`Letzte Liste übernehmen (${letzteListeAnzahl})`, aktionen.letzteListeUebernehmen, { klasse: 'knopf knopf-hell' })
        : null;

    const bildFeld = Dom.element('input', { klasse: 'bildfeld', attribute: { type: 'file', accept: 'image/*', disabled: fotoWirdGelesen } });
    bildFeld.addEventListener('change', () => {
      if (bildFeld.files[0]) aktionen.fotoWaehlen(bildFeld.files[0]);
    });
    const fotoWahl = Dom.element('label', { klasse: `knopf knopf-hell bildwahl${fotoWirdGelesen ? ' bildwahl-aus' : ''}` }, [
      Dom.element('span', { text: fotoWirdGelesen ? 'Namen werden gelesen …' : '📷 Namen aus Foto oder Screenshot' }),
      bildFeld,
    ]);

    const zeilen = spielerliste.alle().map((spieler) =>
      Dom.element('li', { klasse: 'spielerzeile' }, [
        Dom.element('span', { klasse: 'name', text: spieler.name }),
        Dom.knopf(spieler.istGoalie ? 'Goalie' : 'Feldspieler', () => aktionen.goalieUmschalten(spieler.id), {
          klasse: spieler.istGoalie ? 'marke marke-goalie' : 'marke',
        }),
        Dom.element('button', {
          klasse: 'entfernen',
          text: '✕',
          attribute: { type: 'button', 'aria-label': `${spieler.name} entfernen` },
          beiKlick: () => aktionen.entfernen(spieler.id),
        }),
      ]),
    );

    const zusammenfassung = `${spielerliste.anzahl()} Personen, davon ${spielerliste.anzahlGoalies()} Goalie${spielerliste.anzahlGoalies() === 1 ? '' : 's'}`;

    const wurzel = Dom.element('main', {}, [
      Kopfzeile.erstellen(titel),
      hinweis ? Dom.element('p', { klasse: 'hinweis', text: hinweis }) : null,
      formular,
      fotoWahl,
      fehlermeldung ? Dom.element('p', { klasse: 'fehler', text: fehlermeldung, attribute: { role: 'alert' } }) : null,
      uebernehmen,
      Dom.element('ul', { klasse: 'spielerliste' }, zeilen),
      Dom.element('p', { klasse: 'zusammenfassung', text: zusammenfassung }),
      Dom.knopf(startText, aktionen.starten, { deaktiviert: !spielerliste.kannTurnierStarten() }),
      spielerliste.kannTurnierStarten() ? null : Dom.element('p', { klasse: 'hinweis', text: 'Es braucht mindestens 2 Personen.' }),
      aktionen.abbrechen ? Dom.knopf('Abbrechen', aktionen.abbrechen, { klasse: 'knopf knopf-hell' }) : null,
    ]);
    return { wurzel, nameFeld };
  }
}
