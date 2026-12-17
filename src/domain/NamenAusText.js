/** Macht aus erkanntem Text (zum Beispiel aus einem Foto) eine Liste von Namen-Vorschlägen. */
export class NamenAusText {
  static MAX_LAENGE = 40;
  static NAMENSFORM = /^\p{Lu}\p{Ll}+(?:-\p{Lu}\p{Ll}+)*$/u;
  /** Wörter, die in Überschriften und Spaltenköpfen von Listen vorkommen, nie in Namen. */
  static UEBERSCHRIFT_TEILE = ['vorname', 'familienname', 'nachname', 'absenz', 'anwesen', 'liste', 'datum', 'semester', 'total', 'summe'];

  /**
   * Eine Zeile ergibt höchstens einen Vorschlag { name, sicher }.
   * Nummern, Aufzählungszeichen, Daten und Tabellenstriche fallen weg. «Sicher» ist nur, was wie ein Name aussieht:
   * jedes Wort gross geschrieben mit Kleinbuchstaben dahinter (auch mit Bindestrich), ohne Ziffern, Zeit oder Datum in der Zeile.
   * Alles andere ist «unsicher»: sichtbar, aber nicht vorausgewählt. Überschriften werden verworfen.
   */
  static extrahieren(text) {
    const gesehen = new Set();
    const vorschlaege = [];
    String(text ?? '')
      .split(/\r?\n/)
      .map((zeile) => NamenAusText.zeileBereinigen(zeile))
      .filter((vorschlag) => vorschlag !== null)
      .forEach((vorschlag) => {
        const schluessel = vorschlag.name.toLowerCase();
        if (gesehen.has(schluessel)) return;
        gesehen.add(schluessel);
        vorschlaege.push(vorschlag);
      });
    return vorschlaege;
  }

  static zeileBereinigen(zeile) {
    const woerter = zeile
      .split(/\s+/)
      .filter((wort) => !/^[[(]\p{L}?[\])]$/u.test(wort))
      .map((wort) => ({ roh: wort, sauber: wort.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '') }))
      .filter(({ sauber }) => /\p{L}/u.test(sauber));
    const name = woerter.map(({ sauber }) => sauber).join(' ');
    const hatEchtesWort = woerter.some(({ sauber }) => [...sauber].filter((z) => /\p{L}/u.test(z)).length >= 2);
    if (!hatEchtesWort || name.length > NamenAusText.MAX_LAENGE) return null;
    if (NamenAusText.UEBERSCHRIFT_TEILE.some((teil) => name.toLowerCase().includes(teil))) return null;
    const sicher = woerter.every(({ sauber }) => NamenAusText.NAMENSFORM.test(sauber)) && !NamenAusText.hatZahlenspalte(zeile);
    return { name, sicher };
  }

  /** Zeit- oder Datumsangaben wie «15:30» oder «2026/2027» in der Zeile (nicht blosse Nummerierung wie «1.»). */
  static hatZahlenspalte(zeile) {
    return /\d[:/.]\d/.test(zeile);
  }
}
