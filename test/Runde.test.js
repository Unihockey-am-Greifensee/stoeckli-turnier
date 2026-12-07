import test from 'node:test';
import assert from 'node:assert/strict';
import { Runde } from '../src/domain/Runde.js';
import { Ergebnis } from '../src/domain/Ergebnis.js';
import { Teamfarbe } from '../src/domain/Teamfarbe.js';

function neueRunde() {
  return new Runde({ nummer: 1, schwarz: [10, 11, 12], weiss: [20, 21] });
}

test('Neue Runde ist offen, ohne Ergebnis', () => {
  const runde = neueRunde();
  assert.equal(runde.ergebnis, null);
  assert.equal(runde.istAbgeschlossen(), false);
  assert.equal(runde.punkteVon(10), 0);
  assert.equal(runde.ausgangVon(10), null);
});

test('Ergebnis festlegen verteilt die Punkte nach Team', () => {
  const runde = neueRunde();
  runde.ergebnisFestlegen(Ergebnis.WEISS);
  assert.equal(runde.istAbgeschlossen(), true);
  assert.equal(runde.punkteVon(20), 2);
  assert.equal(runde.punkteVon(10), 0);
  assert.equal(runde.ausgangVon(21), 'sieg');
  assert.equal(runde.ausgangVon(12), 'niederlage');
});

test('Unentschieden gibt allen einen Punkt', () => {
  const runde = neueRunde();
  runde.ergebnisFestlegen(Ergebnis.UNENTSCHIEDEN);
  for (const id of [10, 11, 12, 20, 21]) assert.equal(runde.punkteVon(id), 1);
});

test('Ungültiges Ergebnis wird abgelehnt', () => {
  assert.throws(() => neueRunde().ergebnisFestlegen('rot'), /Ergebnis/);
});

test('Ergebnis zurücknehmen macht die Runde wieder offen', () => {
  const runde = neueRunde();
  runde.ergebnisFestlegen(Ergebnis.SCHWARZ);
  runde.ergebnisZuruecknehmen();
  assert.equal(runde.istAbgeschlossen(), false);
});

test('Team und Mitglieder abfragen, Nummer ergibt sich aus der Position', () => {
  const runde = neueRunde();
  assert.equal(runde.teamfarbeVon(11), Teamfarbe.SCHWARZ);
  assert.equal(runde.teamfarbeVon(21), Teamfarbe.WEISS);
  assert.deepEqual(runde.spielerIdsVon(Teamfarbe.WEISS), [20, 21]);
  assert.equal(runde.nummerImTeamVon(12), 3);
  assert.equal(runde.nummerImTeamVon(20), 1);
  assert.equal(runde.teamfarbeVon(99), null);
});

test('Runde überlebt JSON', () => {
  const runde = neueRunde();
  runde.ergebnisFestlegen(Ergebnis.SCHWARZ);
  const wieder = Runde.ausJson(JSON.parse(JSON.stringify(runde.toJSON())));
  assert.equal(wieder.nummer, 1);
  assert.equal(wieder.ergebnis, 'schwarz');
  assert.deepEqual(wieder.spielerIdsVon('schwarz'), [10, 11, 12]);
});

test('Personen mit Punkten: Siegerteam, bei Unentschieden alle, bei offener Runde niemand', () => {
  const runde = neueRunde();
  assert.deepEqual(runde.spielerIdsMitPunkten(), []);
  runde.ergebnisFestlegen(Ergebnis.WEISS);
  assert.deepEqual(runde.spielerIdsMitPunkten(), [20, 21]);
  runde.ergebnisFestlegen(Ergebnis.UNENTSCHIEDEN);
  assert.deepEqual(runde.spielerIdsMitPunkten(), [10, 11, 12, 20, 21]);
});
