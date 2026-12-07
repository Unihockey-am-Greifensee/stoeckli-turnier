import test from 'node:test';
import assert from 'node:assert/strict';
import { Rangliste } from '../src/domain/Rangliste.js';
import { Runde } from '../src/domain/Runde.js';
import { Ergebnis } from '../src/domain/Ergebnis.js';
import { Spieler } from '../src/domain/Spieler.js';

const anna = new Spieler({ id: 1, name: 'Anna', istGoalie: false });
const ben = new Spieler({ id: 2, name: 'Ben', istGoalie: true });
const cleo = new Spieler({ id: 3, name: 'Cleo', istGoalie: false });
const dario = new Spieler({ id: 4, name: 'Dario', istGoalie: false });

function runde(nummer, schwarz, weiss, ergebnis) {
  const r = new Runde({ nummer, schwarz, weiss });
  if (ergebnis) r.ergebnisFestlegen(ergebnis);
  return r;
}

test('Ohne Runden stehen alle mit 0 Punkten auf Rang 1, alphabetisch', () => {
  const eintraege = new Rangliste([dario, anna, cleo, ben], []).eintraege();
  assert.deepEqual(eintraege.map((e) => e.spieler.name), ['Anna', 'Ben', 'Cleo', 'Dario']);
  assert.ok(eintraege.every((e) => e.rang === 1 && e.punkte === 0 && e.spiele === 0));
});

test('Punkte, Spiele, Siege, Unentschieden und Niederlagen werden addiert', () => {
  const runden = [
    runde(1, [1, 2], [3, 4], Ergebnis.SCHWARZ),
    runde(2, [1, 3], [2, 4], Ergebnis.UNENTSCHIEDEN),
    runde(3, [1, 4], [2, 3], Ergebnis.WEISS),
  ];
  const nachName = Object.fromEntries(
    new Rangliste([anna, ben, cleo, dario], runden).eintraege().map((e) => [e.spieler.name, e]),
  );
  assert.deepEqual(
    [nachName.Anna.punkte, nachName.Anna.siege, nachName.Anna.unentschieden, nachName.Anna.niederlagen, nachName.Anna.spiele],
    [3, 1, 1, 1, 3],
  );
  assert.equal(nachName.Ben.punkte, 5);
  assert.equal(nachName.Cleo.punkte, 3);
  assert.equal(nachName.Dario.punkte, 1);
});

test('Gleichstand ergibt gleichen Rang, danach wird übersprungen (1, 2, 2, 4)', () => {
  const runden = [
    runde(1, [1, 2], [3, 4], Ergebnis.SCHWARZ),
    runde(2, [1], [2], Ergebnis.SCHWARZ),
  ];
  // Anna 4, Ben 2, Cleo 0, Dario 0
  const e = new Rangliste([anna, ben, cleo, dario], runden).eintraege();
  assert.deepEqual(e.map((x) => [x.spieler.name, x.punkte, x.rang]), [
    ['Anna', 4, 1],
    ['Ben', 2, 2],
    ['Cleo', 0, 3],
    ['Dario', 0, 3],
  ]);
});

test('Offene Runden zählen nicht', () => {
  const runden = [runde(1, [1, 2], [3, 4], null)];
  const e = new Rangliste([anna, ben, cleo, dario], runden).eintraege();
  assert.ok(e.every((x) => x.punkte === 0 && x.spiele === 0));
});

test('Gleichstand mit Punkten: gleiche Punkte, gleicher Rang', () => {
  const runden = [runde(1, [1, 2], [3, 4], Ergebnis.UNENTSCHIEDEN)];
  const e = new Rangliste([anna, ben, cleo, dario], runden).eintraege();
  assert.ok(e.every((x) => x.rang === 1 && x.punkte === 1));
});

test('Podest: bei Gleichstand stehen mehrere Personen auf einer Stufe, die nächste Stufe entfällt', () => {
  const runden = [
    runde(1, [1, 2], [3, 4], Ergebnis.SCHWARZ),
    runde(2, [1, 3], [2, 4], Ergebnis.SCHWARZ),
  ];
  // Anna 4, Ben 2, Cleo 2, Dario 0 -> Rang 1, 2, 2, 4 (Dario ohne Punkte)
  const podest = new Rangliste([anna, ben, cleo, dario], runden).podest();
  assert.deepEqual(podest.map((stufe) => [stufe.rang, stufe.eintraege.map((e) => e.spieler.name)]), [
    [1, ['Anna']],
    [2, ['Ben', 'Cleo']],
  ]);
});

test('Podest ohne gespielte Runde ist leer', () => {
  assert.deepEqual(new Rangliste([anna, ben], []).podest(), []);
});

test('Podest lässt Ränge ohne Punkte aus (wer nichts geholt hat, steht nicht auf dem Podest)', () => {
  const runden = [runde(1, [1], [2], Ergebnis.SCHWARZ)];
  const podest = new Rangliste([anna, ben, cleo], runden).podest();
  assert.deepEqual(podest.map((stufe) => stufe.eintraege.map((e) => e.spieler.name)), [['Anna']]);
});
