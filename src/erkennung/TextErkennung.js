const TESSERACT_URL = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.esm.min.js';
const SPRACHE = 'deu';
const MAX_SEITE_PIXEL = 1800;

/**
 * Liest Text aus einem Bild (Foto oder Screenshot), direkt im Browser mit Tesseract.
 * Das Bild verlässt das Gerät nie; geladen werden nur die Programmteile und das Sprachpaket (einmalig, danach im Browser-Cache).
 */
export class TextErkennung {
  async erkennen(bilddatei) {
    const [bild, tesseractModul] = await Promise.all([TextErkennung.verkleinern(bilddatei), import(TESSERACT_URL)]);
    const tesseract = tesseractModul.default ?? tesseractModul;
    const ergebnis = await tesseract.recognize(bild, SPRACHE);
    return ergebnis.data.text;
  }

  /** Grosse Handyfotos werden verkleinert (schneller, gleich gut lesbar). Das img-Element dreht nach Exif selbst, in jedem Browser. */
  static async verkleinern(bilddatei) {
    const adresse = URL.createObjectURL(bilddatei);
    try {
      const bild = new Image();
      bild.src = adresse;
      await bild.decode();
      const faktor = Math.min(1, MAX_SEITE_PIXEL / Math.max(bild.naturalWidth, bild.naturalHeight));
      const leinwand = document.createElement('canvas');
      leinwand.width = Math.round(bild.naturalWidth * faktor);
      leinwand.height = Math.round(bild.naturalHeight * faktor);
      leinwand.getContext('2d').drawImage(bild, 0, 0, leinwand.width, leinwand.height);
      return leinwand;
    } finally {
      URL.revokeObjectURL(adresse);
    }
  }
}
