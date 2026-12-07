import test from 'node:test';
import assert from 'node:assert/strict';
import { TurnierSpeicher } from '../src/speicher/TurnierSpeicher.js';
import { SpielerlistenSpeicher } from '../src/speicher/SpielerlistenSpeicher.js';
import { Turnier } from '../src/domain/Turnier.js';
import { Spielerliste } from '../src/domain/Spielerliste.js';
import { Zufall } from '../src/domain/Zufall.js';
import { Ergebnis } from '../src/domain/Ergebnis.js';
import { FesterZufallsquelle } from './FesterZufallsquelle.js';

class FalscherBrowserspeicher {
  constructor() { this.daten = new Map(); }
  getItem(schluessel) { return this.daten.has(schluessel) ? this.daten.get(schluessel) : null; }
  setItem(schluessel, wert) { this.daten.set(schluessel, String(wert)); }
  removeItem(schluessel) { this.daten.delete(schluessel); }
}

function zufall() {
  return new Zufall(new FesterZufallsquelle(1).alsFunktion());
}

function kleinesTurnier() {
  const liste = new Spielerliste();
  liste.hinzufuegen('Anna', true);
  liste.hinzufuegen('Ben');
  liste.hinzufuegen('Cleo');
  return Turnier.starten(liste, zufall());
}

test('Turnier speichern und wieder laden', () => {
  const speicher = new TurnierSpeicher(new FalscherBrowserspeicher());
  const t = kleinesTurnier();
  t.neueRunde();
  t.ergebnisErfassen(Ergebnis.WEISS);
  speicher.speichern(t);
  const geladen = speicher.laden(zufall());
  assert.equal(geladen.runden.length, 1);
  assert.deepEqual(geladen.rangliste().map((e) => e.punkte), t.rangliste().map((e) => e.punkte));
});

test('Ohne gespeichertes Turnier liefert Laden null', () => {
  assert.equal(new TurnierSpeicher(new FalscherBrowserspeicher()).laden(zufall()), null);
});

test('Kaputte Daten im Speicher führen zu null statt zu einem Absturz', () => {
  const browser = new FalscherBrowserspeicher();
  browser.setItem('stoeckli-turnier.turnier', '{kaputt');
  assert.equal(new TurnierSpeicher(browser).laden(zufall()), null);
});

test('Löschen entfernt das Turnier', () => {
  const speicher = new TurnierSpeicher(new FalscherBrowserspeicher());
  speicher.speichern(kleinesTurnier());
  speicher.loeschen();
  assert.equal(speicher.laden(zufall()), null);
});

test('Ein nicht verfügbarer Browserspeicher bricht nichts ab', () => {
  const kaputt = { getItem() { throw new Error('gesperrt'); }, setItem() { throw new Error('gesperrt'); }, removeItem() { throw new Error('gesperrt'); } };
  const speicher = new TurnierSpeicher(kaputt);
  assert.doesNotThrow(() => speicher.speichern(kleinesTurnier()));
  assert.equal(speicher.laden(zufall()), null);
  assert.doesNotThrow(() => speicher.loeschen());
});

test('Zuletzt benutzte Spielerliste merken und laden', () => {
  const speicher = new SpielerlistenSpeicher(new FalscherBrowserspeicher());
  assert.equal(speicher.laden().anzahl(), 0);
  const liste = new Spielerliste();
  liste.hinzufuegen('Anna', true);
  liste.hinzufuegen('Ben');
  speicher.speichern(liste);
  assert.deepEqual(speicher.laden().alle().map((s) => [s.name, s.istGoalie]), [['Anna', true], ['Ben', false]]);
});
