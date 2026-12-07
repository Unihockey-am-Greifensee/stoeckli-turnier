/** Eine teilnehmende Person. */
export class Spieler {
  constructor({ id, name, istGoalie = false }) {
    this.id = id;
    this.name = name;
    this.istGoalie = istGoalie;
  }

  toJSON() {
    return { id: this.id, name: this.name, istGoalie: this.istGoalie };
  }

  static ausJson(daten) {
    return new Spieler({ id: daten.id, name: daten.name, istGoalie: Boolean(daten.istGoalie) });
  }
}
