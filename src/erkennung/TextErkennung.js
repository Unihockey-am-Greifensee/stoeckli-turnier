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

  /** Grosse Handyfotos werden verkleinert (schneller, gleich gut lesbar) und nach Exif gedreht. */
  static async verkleinern(bilddatei) {
    const bitmap = await createImageBitmap(bilddatei, { imageOrientation: 'from-image' });
    const faktor = Math.min(1, MAX_SEITE_PIXEL / Math.max(bitmap.width, bitmap.height));
    const leinwand = document.createElement('canvas');
    leinwand.width = Math.round(bitmap.width * faktor);
    leinwand.height = Math.round(bitmap.height * faktor);
    leinwand.getContext('2d').drawImage(bitmap, 0, 0, leinwand.width, leinwand.height);
    bitmap.close();
    return leinwand;
  }
}
