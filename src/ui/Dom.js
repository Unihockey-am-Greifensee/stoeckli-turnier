/** Baut DOM-Elemente. Texte laufen immer über textContent, damit Namen nie als HTML gelesen werden. */
export class Dom {
  /**
   * @param {string} tag
   * @param {{klasse?: string, text?: string, attribute?: Object, beiKlick?: Function}} optionen
   * @param {Array<Node|string|null>} kinder
   */
  static element(tag, { klasse, text, attribute = {}, beiKlick } = {}, kinder = []) {
    const element = document.createElement(tag);
    if (klasse) element.className = klasse;
    if (text !== undefined) element.textContent = text;
    Object.entries(attribute).forEach(([name, wert]) => {
      if (wert === false || wert === null || wert === undefined) return;
      element.setAttribute(name, wert === true ? '' : wert);
    });
    if (beiKlick) element.addEventListener('click', beiKlick);
    kinder.filter((kind) => kind !== null).forEach((kind) => element.append(kind));
    return element;
  }

  static knopf(text, beiKlick, { klasse = 'knopf', deaktiviert = false } = {}) {
    return Dom.element('button', { klasse, text, attribute: { type: 'button', disabled: deaktiviert }, beiKlick });
  }

  static leeren(element) {
    element.replaceChildren();
  }
}
