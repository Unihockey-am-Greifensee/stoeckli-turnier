import test from 'node:test';
import assert from 'node:assert/strict';
import { Turnier } from '../src/domain/Turnier.js';
import { Spielerliste } from '../src/domain/Spielerliste.js';
import { Zufall } from '../src/domain/Zufall.js';
import { Ergebnis } from '../src/domain/Ergebnis.js';
import { FesterZufallsquelle } from './FesterZufallsquelle.js';

function zufall(startwert = 1) {
  return new Zufall(new FesterZufallsquelle(startwert).alsFunktion());
}

function turnier(namen = ['Anna', 'Ben', 'Cleo', 'Dario', 'Emil'], goalies = ['Ben']) {
  const liste = new Spielerliste();
  for (const name of namen) liste.hinzufuegen(name, goalies.includes(name));
  return Turnier.starten(liste, zufall());
}

test('Starten braucht mindestens 2 Personen', () => {
  const liste = new Spielerliste();
  liste.hinzufuegen('Anna');
  assert.throws(() => Turnier.starten(liste, zufall()), /mindestens 2/);
});

test('Neue Runde teilt alle ein und nummeriert fortlaufend', () => {
  const t = turnier();
  const r1 = t.neueRunde();
  assert.equal(r1.nummer, 1);
  assert.equal(r1.spielerIdsVon('schwarz').length + r1.spielerIdsVon('weiss').length, 5);
  assert.equal(t.offeneRunde(), r1);
});

test('Solange eine Runde offen ist, gibt es keine neue', () => {
  const t = turnier();
  t.neueRunde();
  assert.throws(() => t.neueRunde(), /offen/);
});

test('Ergebnis erfassen schliesst die Runde und zählt Punkte in die Rangliste', () => {
  const t = turnier();
  const runde = t.neueRunde();
  t.ergebnisErfassen(Ergebnis.SCHWARZ);
  assert.equal(t.offeneRunde(), null);
  assert.equal(t.letzteAbgeschlosseneRunde(), runde);
  const summe = t.rangliste().reduce((s, e) => s + e.punkte, 0);
  assert.equal(summe, runde.spielerIdsVon('schwarz').length * 2);
});

test('Ergebnis ohne offene Runde ist ein Fehler', () => {
  assert.throws(() => turnier().ergebnisErfassen(Ergebnis.WEISS), /keine offene Runde/);
});

test('Resultat der letzten Runde lässt sich zurücknehmen und neu erfassen', () => {
  const t = turnier();
  t.neueRunde();
  t.ergebnisErfassen(Ergebnis.SCHWARZ);
  t.ergebnisDerLetztenRundeZuruecknehmen();
  assert.equal(t.rangliste().reduce((s, e) => s + e.punkte, 0), 0);
  assert.ok(t.offeneRunde());
  t.ergebnisErfassen(Ergebnis.UNENTSCHIEDEN);
  assert.equal(t.rangliste().reduce((s, e) => s + e.punkte, 0), 5);
});

test('Zurücknehmen geht nur, wenn die letzte Runde abgeschlossen ist', () => {
  const t = turnier();
  assert.throws(() => t.ergebnisDerLetztenRundeZuruecknehmen(), /abgeschlossene Runde/);
  t.neueRunde();
  assert.throws(() => t.ergebnisDerLetztenRundeZuruecknehmen(), /abgeschlossene Runde/);
});

test('Offene Runde verwerfen entfernt sie, die Nummer wird wieder frei', () => {
  const t = turnier();
  t.neueRunde();
  t.offeneRundeVerwerfen();
  assert.equal(t.runden.length, 0);
  assert.equal(t.neueRunde().nummer, 1);
  assert.throws(() => { t.ergebnisErfassen(Ergebnis.WEISS); t.offeneRundeVerwerfen(); }, /keine offene Runde/);
});

test('Spiele hintereinander: jedes Mal neu gelost, Punkte addieren sich', () => {
  const t = turnier();
  const einteilungen = new Set();
  for (let i = 0; i < 8; i += 1) {
    const runde = t.neueRunde();
    einteilungen.add(runde.spielerIdsVon('schwarz').join(','));
    t.ergebnisErfassen(Ergebnis.UNENTSCHIEDEN);
  }
  assert.ok(einteilungen.size > 1);
  assert.ok(t.rangliste().every((e) => e.punkte === 8 && e.spiele === 8));
});

test('Nach dem Beenden sind keine Änderungen mehr möglich', () => {
  const t = turnier();
  t.neueRunde();
  t.ergebnisErfassen(Ergebnis.WEISS);
  t.beenden();
  assert.equal(t.beendet, true);
  assert.throws(() => t.neueRunde(), /beendet/);
  assert.throws(() => t.ergebnisDerLetztenRundeZuruecknehmen(), /beendet/);
});

test('Beenden mit offener Runde ist nicht möglich', () => {
  const t = turnier();
  t.neueRunde();
  assert.throws(() => t.beenden(), /offen/);
});

test('Turnier überlebt JSON samt Runden und Beendet-Zustand', () => {
  const t = turnier();
  t.neueRunde();
  t.ergebnisErfassen(Ergebnis.SCHWARZ);
  t.neueRunde();
  const wieder = Turnier.ausJson(JSON.parse(JSON.stringify(t.toJSON())), zufall(2));
  assert.equal(wieder.runden.length, 2);
  assert.equal(wieder.offeneRunde().nummer, 2);
  assert.deepEqual(wieder.rangliste().map((e) => e.punkte), t.rangliste().map((e) => e.punkte));
  assert.equal(wieder.spieler.length, 5);
});

test('Phase: noch keine Runde, offene Runde, Zwischenstand, beendet', () => {
  const t = turnier();
  assert.equal(t.phase(), 'zwischenstand');
  t.neueRunde();
  assert.equal(t.phase(), 'offeneRunde');
  t.ergebnisErfassen(Ergebnis.WEISS);
  assert.equal(t.phase(), 'zwischenstand');
  t.beenden();
  assert.equal(t.phase(), 'beendet');
});

test('Podest des Turniers: Siegerteam steht vorne, ohne Punkte kein Podest', () => {
  const t = turnier();
  assert.deepEqual(t.podest(), []);
  const runde = t.neueRunde();
  t.ergebnisErfassen(Ergebnis.SCHWARZ);
  const idsAufDemPodest = t.podest().flatMap((stufe) => stufe.eintraege.map((e) => e.spieler.id));
  assert.deepEqual(idsAufDemPodest.sort((a, b) => a - b), runde.spielerIdsVon('schwarz').sort((a, b) => a - b));
});
