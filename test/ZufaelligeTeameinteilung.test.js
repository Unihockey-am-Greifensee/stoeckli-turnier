import test from 'node:test';
import assert from 'node:assert/strict';
import { Zufall } from '../src/domain/Zufall.js';
import { Spielerliste } from '../src/domain/Spielerliste.js';
import { ZufaelligeTeameinteilung } from '../src/domain/ZufaelligeTeameinteilung.js';
import { FesterZufallsquelle } from './FesterZufallsquelle.js';

function spielerListe(anzahlFeld, anzahlGoalies) {
  const liste = new Spielerliste();
  for (let i = 1; i <= anzahlGoalies; i += 1) liste.hinzufuegen(`Goalie${i}`, true);
  for (let i = 1; i <= anzahlFeld; i += 1) liste.hinzufuegen(`Feld${i}`, false);
  return liste.alle();
}

function einteilung(startwert) {
  return new ZufaelligeTeameinteilung(new Zufall(new FesterZufallsquelle(startwert).alsFunktion()));
}

function goaliesImTeam(team) {
  return team.filter((s) => s.istGoalie).length;
}

test('Alle Spieler sind genau einmal eingeteilt, Teamgrössen unterscheiden sich um höchstens 1', () => {
  for (let feld = 0; feld <= 12; feld += 1) {
    for (let goalies = 0; goalies <= 4; goalies += 1) {
      if (feld + goalies < 2) continue;
      const spieler = spielerListe(feld, goalies);
      for (let startwert = 1; startwert <= 20; startwert += 1) {
        const { schwarz, weiss } = einteilung(startwert).einteilen(spieler);
        const ids = [...schwarz, ...weiss].map((s) => s.id).sort((a, b) => a - b);
        assert.deepEqual(ids, spieler.map((s) => s.id).sort((a, b) => a - b));
        assert.ok(Math.abs(schwarz.length - weiss.length) <= 1, `${feld}F/${goalies}G`);
      }
    }
  }
});

test('Torhüter stehen in jedem Team zuoberst', () => {
  for (let startwert = 1; startwert <= 30; startwert += 1) {
    const { schwarz, weiss } = einteilung(startwert).einteilen(spielerListe(7, 3));
    for (const team of [schwarz, weiss]) {
      const anzahl = goaliesImTeam(team);
      assert.ok(team.slice(0, anzahl).every((s) => s.istGoalie));
      assert.ok(team.slice(anzahl).every((s) => !s.istGoalie));
    }
  }
});

test('Torhüter sind möglichst gleichmässig verteilt (Unterschied höchstens 1)', () => {
  for (let goalies = 0; goalies <= 6; goalies += 1) {
    for (let feld = 0; feld <= 6; feld += 1) {
      if (feld + goalies < 2) continue;
      for (let startwert = 1; startwert <= 15; startwert += 1) {
        const { schwarz, weiss } = einteilung(startwert).einteilen(spielerListe(feld, goalies));
        assert.ok(Math.abs(goaliesImTeam(schwarz) - goaliesImTeam(weiss)) <= 1, `${feld}F/${goalies}G`);
      }
    }
  }
});

test('Genau zwei Goalies: einer pro Team', () => {
  for (let startwert = 1; startwert <= 20; startwert += 1) {
    const { schwarz, weiss } = einteilung(startwert).einteilen(spielerListe(6, 2));
    assert.equal(goaliesImTeam(schwarz), 1);
    assert.equal(goaliesImTeam(weiss), 1);
  }
});

test('Ein einzelner Goalie landet über viele Spiele in beiden Teams', () => {
  const orte = new Set();
  for (let startwert = 1; startwert <= 40; startwert += 1) {
    const { schwarz } = einteilung(startwert).einteilen(spielerListe(6, 1));
    orte.add(goaliesImTeam(schwarz) === 1 ? 'schwarz' : 'weiss');
  }
  assert.equal(orte.size, 2);
});

test('Bei ungerader Zahl wechselt zufällig, welches Team grösser ist', () => {
  const groesser = new Set();
  for (let startwert = 1; startwert <= 40; startwert += 1) {
    const { schwarz, weiss } = einteilung(startwert).einteilen(spielerListe(5, 0));
    groesser.add(schwarz.length > weiss.length ? 'schwarz' : 'weiss');
  }
  assert.equal(groesser.size, 2);
});

test('Die Reihenfolge der Feldspieler ist zufällig (nicht immer gleich)', () => {
  const reihenfolgen = new Set();
  for (let startwert = 1; startwert <= 20; startwert += 1) {
    const { schwarz } = einteilung(startwert).einteilen(spielerListe(8, 0));
    reihenfolgen.add(schwarz.map((s) => s.id).join(','));
  }
  assert.ok(reihenfolgen.size > 5);
});

test('Gleicher Startwert ergibt gleiche Einteilung', () => {
  const a = einteilung(7).einteilen(spielerListe(9, 2));
  const b = einteilung(7).einteilen(spielerListe(9, 2));
  assert.deepEqual(a.schwarz.map((s) => s.id), b.schwarz.map((s) => s.id));
  assert.deepEqual(a.weiss.map((s) => s.id), b.weiss.map((s) => s.id));
});

test('Mindestens zwei Spieler sind nötig', () => {
  assert.throws(() => einteilung(1).einteilen(spielerListe(1, 0)), /mindestens 2/);
});
