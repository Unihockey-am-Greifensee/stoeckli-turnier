/** Eine Zeile der Rangliste: eine Person mit ihrer Bilanz. */
export class RanglistenEintrag {
  constructor(spieler) {
    this.spieler = spieler;
    this.rang = 0;
    this.punkte = 0;
    this.spiele = 0;
    this.siege = 0;
    this.unentschieden = 0;
    this.niederlagen = 0;
  }

  aus(runde) {
    const ausgang = runde.ausgangVon(this.spieler.id);
    if (ausgang === null) return;
    this.spiele += 1;
    this.punkte += runde.punkteVon(this.spieler.id);
    if (ausgang === 'sieg') this.siege += 1;
    else if (ausgang === 'unentschieden') this.unentschieden += 1;
    else this.niederlagen += 1;
  }
}
