/** Die beiden Teams eines Spiels. */
export class Teamfarbe {
  static SCHWARZ = 'schwarz';
  static WEISS = 'weiss';

  static alle() {
    return [Teamfarbe.SCHWARZ, Teamfarbe.WEISS];
  }

  static gegnerVon(farbe) {
    return farbe === Teamfarbe.SCHWARZ ? Teamfarbe.WEISS : Teamfarbe.SCHWARZ;
  }
}
