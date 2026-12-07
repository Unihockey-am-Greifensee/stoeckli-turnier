import test from 'node:test';
import assert from 'node:assert/strict';
import { Ergebnis } from '../src/domain/Ergebnis.js';
import { Teamfarbe } from '../src/domain/Teamfarbe.js';

test('Sieger bekommt 2 Punkte, Verlierer 0', () => {
  assert.equal(Ergebnis.punkteFuer(Ergebnis.SCHWARZ, Teamfarbe.SCHWARZ), 2);
  assert.equal(Ergebnis.punkteFuer(Ergebnis.SCHWARZ, Teamfarbe.WEISS), 0);
  assert.equal(Ergebnis.punkteFuer(Ergebnis.WEISS, Teamfarbe.WEISS), 2);
  assert.equal(Ergebnis.punkteFuer(Ergebnis.WEISS, Teamfarbe.SCHWARZ), 0);
});

test('Unentschieden gibt beiden Teams 1 Punkt', () => {
  assert.equal(Ergebnis.punkteFuer(Ergebnis.UNENTSCHIEDEN, Teamfarbe.SCHWARZ), 1);
  assert.equal(Ergebnis.punkteFuer(Ergebnis.UNENTSCHIEDEN, Teamfarbe.WEISS), 1);
});

test('Ausgang je Team', () => {
  assert.equal(Ergebnis.ausgangFuer(Ergebnis.SCHWARZ, Teamfarbe.SCHWARZ), 'sieg');
  assert.equal(Ergebnis.ausgangFuer(Ergebnis.SCHWARZ, Teamfarbe.WEISS), 'niederlage');
  assert.equal(Ergebnis.ausgangFuer(Ergebnis.UNENTSCHIEDEN, Teamfarbe.WEISS), 'unentschieden');
});

test('Gültigkeit prüft nur bekannte Ergebnisse', () => {
  assert.equal(Ergebnis.istGueltig('schwarz'), true);
  assert.equal(Ergebnis.istGueltig('weiss'), true);
  assert.equal(Ergebnis.istGueltig('unentschieden'), true);
  assert.equal(Ergebnis.istGueltig('rot'), false);
  assert.equal(Ergebnis.istGueltig(null), false);
});

test('Teamfarbe kennt ihren Gegner', () => {
  assert.equal(Teamfarbe.gegnerVon(Teamfarbe.SCHWARZ), Teamfarbe.WEISS);
  assert.equal(Teamfarbe.gegnerVon(Teamfarbe.WEISS), Teamfarbe.SCHWARZ);
  assert.deepEqual(Teamfarbe.alle(), ['schwarz', 'weiss']);
});
