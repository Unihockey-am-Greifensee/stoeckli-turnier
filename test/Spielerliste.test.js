import test from 'node:test';
import assert from 'node:assert/strict';
import { Spielerliste } from '../src/domain/Spielerliste.js';

test('Spieler hinzufügen: Name wird getrimmt, Standard ist Feldspieler', () => {
  const liste = new Spielerliste();
  const anna = liste.hinzufuegen('  Anna ');
  assert.equal(anna.name, 'Anna');
  assert.equal(anna.istGoalie, false);
  assert.equal(liste.anzahl(), 1);
});

test('Leere und doppelte Namen werden abgelehnt (Gross-/Kleinschreibung egal)', () => {
  const liste = new Spielerliste();
  liste.hinzufuegen('Anna');
  assert.throws(() => liste.hinzufuegen('   '), /Name/);
  assert.throws(() => liste.hinzufuegen('anna'), /schon/);
  assert.equal(liste.anzahl(), 1);
});

test('Jeder Spieler bekommt eine eigene Id, auch nach Entfernen', () => {
  const liste = new Spielerliste();
  const a = liste.hinzufuegen('A');
  const b = liste.hinzufuegen('B');
  liste.entfernen(b.id);
  const c = liste.hinzufuegen('C');
  assert.notEqual(a.id, c.id);
  assert.notEqual(b.id, c.id);
});

test('Goalie umschalten und zählen', () => {
  const liste = new Spielerliste();
  const a = liste.hinzufuegen('A', true);
  const b = liste.hinzufuegen('B');
  assert.equal(liste.anzahlGoalies(), 1);
  liste.goalieUmschalten(b.id);
  liste.goalieUmschalten(a.id);
  assert.equal(liste.alle().find((s) => s.id === a.id).istGoalie, false);
  assert.equal(liste.alle().find((s) => s.id === b.id).istGoalie, true);
});

test('Turnier startbar ab 2 Personen', () => {
  const liste = new Spielerliste();
  liste.hinzufuegen('A');
  assert.equal(liste.kannTurnierStarten(), false);
  liste.hinzufuegen('B');
  assert.equal(liste.kannTurnierStarten(), true);
});

test('Liste bleibt über JSON erhalten, neue Ids kollidieren nicht', () => {
  const liste = new Spielerliste();
  liste.hinzufuegen('A', true);
  liste.hinzufuegen('B');
  const wieder = Spielerliste.ausJson(JSON.parse(JSON.stringify(liste.toJSON())));
  assert.deepEqual(wieder.alle().map((s) => [s.name, s.istGoalie]), [['A', true], ['B', false]]);
  const neu = wieder.hinzufuegen('C');
  assert.equal(new Set(wieder.alle().map((s) => s.id)).size, 3);
  assert.equal(neu.name, 'C');
});

test('Eine Liste ohne Stand der Ids (aus altem Speicher) lässt sich laden', () => {
  assert.equal(Spielerliste.ausJson(null).anzahl(), 0);
  assert.equal(Spielerliste.ausJson({}).anzahl(), 0);
});

test('Mehrere Namen hinzufügen: Bekannte und leere werden übersprungen, der Rest kommt als Feldspieler dazu', () => {
  const liste = new Spielerliste();
  liste.hinzufuegen('Anna');
  const ergebnis = liste.mehrereHinzufuegen(['anna', 'Ben', '  ', 'Cleo']);
  assert.deepEqual(ergebnis.hinzugefuegt.map((s) => s.name), ['Ben', 'Cleo']);
  assert.deepEqual(ergebnis.uebersprungen, ['anna']);
  assert.equal(liste.anzahl(), 3);
  assert.equal(liste.anzahlGoalies(), 0);
});
