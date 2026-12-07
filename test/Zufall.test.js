import test from 'node:test';
import assert from 'node:assert/strict';
import { Zufall } from '../src/domain/Zufall.js';
import { FesterZufallsquelle } from './FesterZufallsquelle.js';

test('Mischen behält alle Elemente und verändert die Eingabe nicht', () => {
  const zufall = new Zufall(new FesterZufallsquelle(3).alsFunktion());
  const eingabe = [1, 2, 3, 4, 5, 6, 7, 8];
  const gemischt = zufall.mischen(eingabe);
  assert.deepEqual(eingabe, [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual([...gemischt].sort((a, b) => a - b), eingabe);
});

test('Ganzzahl liegt immer im Bereich 0 bis Obergrenze-1', () => {
  const zufall = new Zufall(new FesterZufallsquelle(5).alsFunktion());
  for (let i = 0; i < 200; i += 1) {
    const zahl = zufall.ganzzahlKleinerAls(4);
    assert.ok(Number.isInteger(zahl) && zahl >= 0 && zahl < 4);
  }
});

test('Münzwurf liefert beide Seiten', () => {
  const zufall = new Zufall(new FesterZufallsquelle(9).alsFunktion());
  const seiten = new Set();
  for (let i = 0; i < 50; i += 1) seiten.add(zufall.muenzwurf());
  assert.equal(seiten.size, 2);
});
