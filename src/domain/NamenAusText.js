/** Macht aus erkanntem Text (zum Beispiel aus einem Foto) eine Liste von Namen. */
export class NamenAusText {
  static MAX_LAENGE = 40;

  /** Eine Zeile ergibt höchstens einen Namen. Nummern, Aufzählungszeichen, Daten und Tabellenstriche fallen weg. */
  static extrahieren(text) {
    const gesehen = new Set();
    const namen = [];
    String(text ?? '')
      .split(/\r?\n/)
      .map((zeile) => NamenAusText.zeileBereinigen(zeile))
      .filter((name) => name !== null)
      .forEach((name) => {
        const schluessel = name.toLowerCase();
        if (gesehen.has(schluessel)) return;
        gesehen.add(schluessel);
        namen.push(name);
      });
    return namen;
  }

  static zeileBereinigen(zeile) {
    const woerter = zeile
      .split(/\s+/)
      .filter((wort) => !/^[[(]\p{L}?[\])]$/u.test(wort))
      .map((wort) => wort.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, ''))
      .filter((wort) => /\p{L}/u.test(wort));
    const name = woerter.join(' ');
    const hatEchtesWort = woerter.some((wort) => [...wort].filter((z) => /\p{L}/u.test(z)).length >= 2);
    if (!hatEchtesWort || name.length > NamenAusText.MAX_LAENGE) return null;
    return name;
  }
}
