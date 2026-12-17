import test from 'node:test';
import assert from 'node:assert/strict';
import { NamenAusText } from '../src/domain/NamenAusText.js';

const namen = (text) => NamenAusText.extrahieren(text).map((v) => v.name);

test('Eine Zeile pro Name, Leerzeilen fallen weg', () => {
  assert.deepEqual(namen('Anna\n\nBen\r\nCleo\n'), ['Anna', 'Ben', 'Cleo']);
});

test('Nummern, Aufzählungszeichen und Kästchen vor dem Namen fallen weg', () => {
  const text = '1. Anna\n2) Ben\n- Cleo\n• Dario\n☐ Eva\n[x] Fabio';
  assert.deepEqual(namen(text), ['Anna', 'Ben', 'Cleo', 'Dario', 'Eva', 'Fabio']);
});

test('Datum, Tabellenstriche und Satzzeichen am Rand fallen weg, Umlaute und Bindestriche bleiben', () => {
  const text = '| Müller Jörg | 14.03.2012 |\nAnna-Lena,\nLuca  Rossi  ;';
  assert.deepEqual(namen(text), ['Müller Jörg', 'Anna-Lena', 'Luca Rossi']);
});

test('Zeilen ohne echtes Wort (nur Zahlen, Zeichen, einzelne Buchstaben) werden verworfen', () => {
  assert.deepEqual(namen('123\n---\n|\nx\nAnna'), ['Anna']);
});

test('Doppelte Namen werden nur einmal aufgeführt (Gross-/Kleinschreibung egal)', () => {
  assert.deepEqual(namen('Anna\nanna\nBen'), ['Anna', 'Ben']);
});

test('Zu lange Zeilen (Fliesstext) werden verworfen', () => {
  const lang = 'Dies ist ein langer Satz der ganz bestimmt kein Name ist';
  assert.deepEqual(namen(`${lang}\nAnna`), ['Anna']);
});

test('Leerer oder fehlender Text ergibt eine leere Liste', () => {
  assert.deepEqual(namen(''), []);
  assert.deepEqual(namen(undefined), []);
});

test('Überschriften und Spaltenköpfe von Listen werden verworfen', () => {
  const text = 'Absenzenliste: Unihockey\nVorname Familienname\nNino Meier\nAnwesenheit';
  assert.deepEqual(namen(text), ['Nino Meier']);
});

test('Zeilen mit Zeit oder Datum sind unsicher (nicht vorausgewählt), reine Namen sind sicher', () => {
  const vorschlaege = NamenAusText.extrahieren('Nino Meier\nDonnerstag, 15:30 - 16:30, Turnhalle\nAnna 14.03.2012\nAnton Wo0og');
  assert.deepEqual(vorschlaege, [
    { name: 'Nino Meier', sicher: true },
    { name: 'Donnerstag Turnhalle', sicher: false },
    { name: 'Anna', sicher: false },
    { name: 'Anton Wo0og', sicher: false },
  ]);
});

test('Nummerierung allein macht eine Zeile nicht unsicher', () => {
  assert.deepEqual(NamenAusText.extrahieren('1. Anna\n2) Ben'), [
    { name: 'Anna', sicher: true },
    { name: 'Ben', sicher: true },
  ]);
});

test('Was nicht wie ein Name aussieht (klein, nur Grossbuchstaben, Einzelbuchstabe), ist unsicher', () => {
  const vorschlaege = NamenAusText.extrahieren('Anna-Lena Müller\nup\nBANNER AUGEN\nA Ben');
  assert.deepEqual(vorschlaege, [
    { name: 'Anna-Lena Müller', sicher: true },
    { name: 'up', sicher: false },
    { name: 'BANNER AUGEN', sicher: false },
    { name: 'A Ben', sicher: false },
  ]);
});
