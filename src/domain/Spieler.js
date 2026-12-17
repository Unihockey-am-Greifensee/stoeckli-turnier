/** Eine teilnehmende Person. Wer das Turnier verlässt, bleibt mit seinen Punkten in der Rangliste (aktiv = false), wird aber nicht mehr eingeteilt. */
export class Spieler {
  constructor({ id, name, istGoalie = false, aktiv = true }) {
    this.id = id;
    this.name = name;
    this.istGoalie = istGoalie;
    this.aktiv = aktiv;
  }

  toJSON() {
    return { id: this.id, name: this.name, istGoalie: this.istGoalie, aktiv: this.aktiv };
  }

  static ausJson(daten) {
    return new Spieler({ id: daten.id, name: daten.name, istGoalie: Boolean(daten.istGoalie), aktiv: daten.aktiv !== false });
  }
}
