import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aujourdhui, composerMessage, fetesDuJour, lireDate, lireFeuille } from '../src/calendrier.js';

test('la date du jour suit le fuseau de Paris', () => {
  assert.deepEqual(aujourdhui(new Date('2026-12-31T23:30:00Z')), { jour: 1, mois: 1, annee: 2027 });
});

test('lecture des dates', () => {
  assert.deepEqual(lireDate('07/01'), { jour: 7, mois: 1 });
  assert.deepEqual(lireDate('7/1/1990'), { jour: 7, mois: 1 });
  for (const d of ['', '31/02', '12/25', 'mars']) assert.equal(lireDate(d), null);
});

test('lecture de la feuille', () => {
  const r = 'x({"status":"ok","table":{"rows":[{"c":[{"v":"07/01"},{"v":"Alice"}]},{"c":[null,null]}]}});';
  assert.deepEqual(lireFeuille(r), [{ date: '07/01', pseudo: 'Alice' }]);
  assert.throws(() => lireFeuille('<html>connexion</html>'), /illisible/);
});

test('anniversaires du jour, 29 février compris', () => {
  const l = [{ date: '29/02', pseudo: 'A' }, { date: '28/02', pseudo: 'B' }];
  assert.deepEqual(fetesDuJour(l, { jour: 28, mois: 2, annee: 2027 }), ['A', 'B']);
  assert.deepEqual(fetesDuJour(l, { jour: 28, mois: 2, annee: 2028 }), ['B']);
  assert.deepEqual(fetesDuJour(l, { jour: 29, mois: 2, annee: 2028 }), ['A']);
});

test('message à plusieurs', () => {
  assert.match(composerMessage(['A', 'B']), /\*\*A\*\* et \*\*B\*\*/);
});
