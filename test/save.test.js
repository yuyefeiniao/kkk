import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeSave, purchaseUpgrade, recordVictory } from '../src/core/save.js';
import { CONFIG } from '../src/generated/config.js';

test('normalizeSave repairs invalid input', () => {
  const save = normalizeSave({
    unlockedLevel: 99,
    metaCoins: -40,
    upgrades: { towerDamage: 8, heroSkill: '2', baseHealth: null },
    stars: { 1: 5, 2: -1, 99: 3 }
  }, 10);
  assert.equal(save.unlockedLevel, 10);
  assert.equal(save.metaCoins, 0);
  assert.deepEqual(save.upgrades, { towerDamage: 4, heroSkill: 2, baseHealth: 0 });
  assert.deepEqual(save.stars, { 1: 3, 2: 0 });
});

test('recordVictory grants reward and unlocks the next level', () => {
  const save = recordVictory(normalizeSave(null), 1, 70, 2, 10);
  assert.equal(save.metaCoins, 70);
  assert.equal(save.unlockedLevel, 2);
  assert.equal(save.stars[1], 2);
  const replay = recordVictory(save, 1, 70, 1, 10);
  assert.equal(replay.stars[1], 2);
});

test('purchaseUpgrade enforces cost and maximum level', () => {
  const poor = normalizeSave({ metaCoins: 10 });
  const failed = purchaseUpgrade(poor, 'towerDamage', CONFIG.progression);
  assert.equal(failed.ok, false);
  assert.equal(failed.reason, 'not-enough-coins');

  const funded = normalizeSave({ metaCoins: 1000 });
  const purchased = purchaseUpgrade(funded, 'towerDamage', CONFIG.progression);
  assert.equal(purchased.ok, true);
  assert.equal(purchased.save.upgrades.towerDamage, 1);
  assert.equal(purchased.save.metaCoins, 920);
});
