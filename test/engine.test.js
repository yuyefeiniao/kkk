import test from 'node:test';
import assert from 'node:assert/strict';
import { GameEngine } from '../src/core/game-engine.js';
import { CONFIG } from '../src/generated/config.js';

function createEngine(level, overrides = {}) {
  return new GameEngine({
    level,
    enemies: CONFIG.enemies,
    towers: CONFIG.towers,
    progression: CONFIG.progression,
    upgrades: {},
    seed: 42,
    ...overrides
  });
}

function advance(engine, seconds) {
  const steps = Math.ceil(seconds / 0.05);
  for (let index = 0; index < steps; index += 1) engine.update(0.05);
}

test('all ten configured levels create valid battle engines', () => {
  assert.equal(CONFIG.levels.length, 10);
  CONFIG.levels.forEach((level) => {
    const engine = createEngine(level);
    assert.ok(engine.path.totalLength > 0);
    assert.ok(engine.nodes.length >= 5);
    assert.ok(engine.schedule.length > 0);
    assert.equal(engine.status, 'playing');
  });
});

test('tower economy supports build, upgrade and sell', () => {
  const engine = createEngine(CONFIG.levels[0]);
  const built = engine.buildTower(0, 'arrow');
  assert.equal(built.ok, true);
  assert.equal(engine.coins, CONFIG.levels[0].startCoins - 45);
  assert.equal(engine.buildTower(0, 'spear').reason, 'occupied');
  const upgraded = engine.upgradeTower(0);
  assert.equal(upgraded.ok, true);
  assert.equal(engine.nodes[0].tower.level, 1);
  const sold = engine.sellTower(0);
  assert.equal(sold.ok, true);
  assert.equal(engine.nodes[0].tower, null);
  assert.equal(sold.refund, Math.floor((45 + 62) * 0.65));
});

test('drum tower applies slow to enemies in range', () => {
  const level = {
    id: 99,
    startCoins: 100,
    baseHealth: 10,
    reward: 1,
    path: [[0, 100], [300, 100]],
    nodes: [[20, 125]],
    waves: [[{ enemy: 'runner', count: 1, interval: 1, delay: 0 }]]
  };
  const engine = createEngine(level);
  assert.equal(engine.buildTower(0, 'drum').ok, true);
  engine.update(0.05);
  assert.equal(engine.enemies.length, 1);
  assert.ok(engine.enemies[0].slowAmount > 0);
});

test('hero skill kills targets and respects cooldown', () => {
  const level = {
    id: 99,
    startCoins: 0,
    baseHealth: 10,
    reward: 1,
    path: [[0, 100], [300, 100]],
    nodes: [],
    waves: [[{ enemy: 'swarm', count: 2, interval: 0, delay: 0 }]]
  };
  const engine = createEngine(level);
  engine.update(0.05);
  assert.equal(engine.activateSkill(), true);
  assert.equal(engine.activateSkill(), false);
  engine.update(0.05);
  assert.equal(engine.status, 'victory');
});

test('escaped enemy can defeat the base', () => {
  const level = {
    id: 99,
    startCoins: 0,
    baseHealth: 1,
    reward: 1,
    path: [[0, 100], [5, 100]],
    nodes: [],
    waves: [[{ enemy: 'militia', count: 1, interval: 1, delay: 0 }]]
  };
  const engine = createEngine(level);
  advance(engine, 1);
  assert.equal(engine.status, 'defeat');
  assert.equal(engine.baseHealth, 0);
});

test('fixed seed produces repeatable enemy health', () => {
  const first = createEngine(CONFIG.levels[0], { seed: 777 });
  const second = createEngine(CONFIG.levels[0], { seed: 777 });
  first.update(0.05);
  second.update(0.05);
  assert.equal(first.enemies[0].maxHp, second.enemies[0].maxHp);
});
