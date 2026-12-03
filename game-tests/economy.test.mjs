import test from 'node:test';
import assert from 'node:assert/strict';
import * as economy from '../game/src/economy.js';

test('a completed garden job consumes water and yields moss atomically', () => {
  const stock = { water: 10, moss: 0 };
  assert.equal(typeof economy.workBuilding, 'function', 'production must be implemented');
  assert.equal(economy.workBuilding(stock, 'mossfarm'), true);
  assert.equal(stock.water, 8);
  assert.equal(stock.moss, 8);
  const empty = { water: 1, moss: 0 };
  assert.equal(economy.workBuilding(empty, 'mossfarm'), false);
  assert.deepEqual(empty, { water: 1, moss: 0 });
});
test('daily upkeep combines food and charges Dim light', () => {
 const stock = { grain: 2, moss: 6, water: 10, lumen: 10 };
 const result = economy.dailyUpkeep(stock, 5, true);
 assert.deepEqual(stock, { grain: 0, moss: 3, water: 7, lumen: 5 });
 assert.equal(result.ok, true);
});
