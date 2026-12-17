import test from 'node:test';
import assert from 'node:assert/strict';
import { NamenAusText } from '../src/domain/NamenAusText.js';

test('Eine Zeile pro Name, Leerzeilen fallen weg', () => {
  assert.deepEqual(NamenAusText.extrahieren('Anna\n\nBen\r\nCleo\n'), ['Anna', 'Ben', 'Cleo']);
});

test('Nummern, Aufzählungszeichen und Kästchen vor dem Namen fallen weg', () => {
  const text = '1. Anna\n2) Ben\n- Cleo\n• Dario\n☐ Eva\n[x] Fabio';
  assert.deepEqual(NamenAusText.extrahieren(text), ['Anna', 'Ben', 'Cleo', 'Dario', 'Eva', 'Fabio']);
});

test('Datum, Tabellenstriche und Satzzeichen am Rand fallen weg, Umlaute und Bindestriche bleiben', () => {
  const text = '| Müller Jörg | 14.03.2012 |\nAnna-Lena,\nLuca  Rossi  ;';
  assert.deepEqual(NamenAusText.extrahieren(text), ['Müller Jörg', 'Anna-Lena', 'Luca Rossi']);
});

test('Zeilen ohne echtes Wort (nur Zahlen, Zeichen, einzelne Buchstaben) werden verworfen', () => {
  assert.deepEqual(NamenAusText.extrahieren('123\n---\n|\nx\nAnna'), ['Anna']);
});

test('Doppelte Namen werden nur einmal aufgeführt (Gross-/Kleinschreibung egal)', () => {
  assert.deepEqual(NamenAusText.extrahieren('Anna\nanna\nBen'), ['Anna', 'Ben']);
});

test('Zu lange Zeilen (Fliesstext) werden verworfen', () => {
  const lang = 'Dies ist ein langer Satz der ganz bestimmt kein Name ist';
  assert.deepEqual(NamenAusText.extrahieren(`${lang}\nAnna`), ['Anna']);
});

test('Leerer oder fehlender Text ergibt eine leere Liste', () => {
  assert.deepEqual(NamenAusText.extrahieren(''), []);
  assert.deepEqual(NamenAusText.extrahieren(undefined), []);
});
