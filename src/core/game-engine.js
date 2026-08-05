import { buildPath, distance, pointOnPath } from './geometry.js';
import { SeededRandom } from './random.js';

function makeSchedule(waves) {
  const schedule = [];
  let waveStart = 0;
  waves.forEach((groups, waveIndex) => {
    let waveEnd = waveStart;
    groups.forEach((group) => {
      for (let index = 0; index < group.count; index += 1) {
        const time = waveStart + group.delay + index * group.interval;
        schedule.push({ time, enemy: group.enemy, wave: waveIndex + 1 });
        waveEnd = Math.max(waveEnd, time);
      }
    });
    waveStart = waveEnd + 5;
  });
  return schedule.sort((a, b) => a.time - b.time);
}

export class GameEngine {
  constructor({ level, enemies, towers, progression, upgrades = {}, seed = 1 }) {
    this.level = level;
    this.enemyDefinitions = enemies;
    this.towerDefinitions = towers;
    this.progression = progression;
    this.upgrades = { towerDamage: 0, heroSkill: 0, baseHealth: 0, ...upgrades };
    this.path = buildPath(level.path);
    this.nodes = level.nodes.map(([x, y], index) => ({ id: index, x, y, tower: null }));
    this.schedule = makeSchedule(level.waves);
    this.random = new SeededRandom(seed);
    this.time = 0;
    this.coins = level.startCoins;
    this.baseMaxHealth = level.baseHealth + progression.baseHealth.values[this.upgrades.baseHealth];
    this.baseHealth = this.baseMaxHealth;
    this.enemies = [];
    this.projectiles = [];
    this.effects = [];
    this.spawnIndex = 0;
    this.nextEnemyId = 1;
    this.status = 'playing';
    this.skillCooldown = 13;
    this.skillRemaining = 0;
    this.heroCooldown = 0;
    this.heroPosition = pointOnPath(this.path, Math.max(0, this.path.totalLength - 92));
  }

  get currentWave() {
    if (this.spawnIndex >= this.schedule.length) return this.level.waves.length;
    return this.schedule[this.spawnIndex].wave;
  }

  towerDamageMultiplier() {
    return 1 + this.progression.towerDamage.values[this.upgrades.towerDamage];
  }

  heroDamageMultiplier() {
    return 1 + this.progression.heroSkill.values[this.upgrades.heroSkill];
  }

  spawnEnemy(type) {
    const definition = this.enemyDefinitions[type];
    const healthVariance = 0.96 + this.random.next() * 0.08;
    this.enemies.push({
      id: this.nextEnemyId++,
      type,
      progress: 0,
      hp: definition.hp * healthVariance,
      maxHp: definition.hp * healthVariance,
      slowAmount: 0,
      slowRemaining: 0,
      dead: false,
      escaped: false,
      position: pointOnPath(this.path, 0)
    });
  }

  update(deltaSeconds) {
    if (this.status !== 'playing') return;
    const delta = Math.min(0.05, Math.max(0, deltaSeconds));
    this.time += delta;
    this.skillRemaining = Math.max(0, this.skillRemaining - delta);
    this.heroCooldown = Math.max(0, this.heroCooldown - delta);

    while (this.spawnIndex < this.schedule.length && this.schedule[this.spawnIndex].time <= this.time) {
      this.spawnEnemy(this.schedule[this.spawnIndex].enemy);
      this.spawnIndex += 1;
    }

    for (const enemy of this.enemies) {
      if (enemy.dead || enemy.escaped) continue;
      enemy.slowRemaining = Math.max(0, enemy.slowRemaining - delta);
      if (enemy.slowRemaining === 0) enemy.slowAmount = 0;
      const definition = this.enemyDefinitions[enemy.type];
      enemy.progress += definition.speed * (1 - enemy.slowAmount) * delta;
      enemy.position = pointOnPath(this.path, enemy.progress);
      if (enemy.progress >= this.path.totalLength) {
        enemy.escaped = true;
        this.baseHealth -= definition.damage;
        this.effects.push({ type: 'base-hit', x: 300, y: 430, life: 0.5 });
      }
    }

    this.updateTowers(delta);
    this.updateHero(delta);
    this.resolveDeaths();
    this.effects.forEach((effect) => { effect.life -= delta; });
    this.effects = this.effects.filter((effect) => effect.life > 0);

    if (this.baseHealth <= 0) {
      this.baseHealth = 0;
      this.status = 'defeat';
    } else if (this.spawnIndex >= this.schedule.length && this.enemies.every((enemy) => enemy.dead || enemy.escaped)) {
      this.status = 'victory';
    }
  }

  updateTowers(delta) {
    for (const node of this.nodes) {
      if (!node.tower) continue;
      node.tower.cooldown = Math.max(0, node.tower.cooldown - delta);
      if (node.tower.cooldown > 0) continue;
      const definition = this.towerDefinitions[node.tower.type].levels[node.tower.level];
      const targets = this.enemies
        .filter((enemy) => !enemy.dead && !enemy.escaped && distance(node, enemy.position) <= definition.range)
        .sort((a, b) => b.progress - a.progress);
      if (targets.length === 0) continue;
      node.tower.cooldown = definition.cooldown;
      if (node.tower.type === 'drum') {
        targets.forEach((enemy) => {
          enemy.slowAmount = Math.max(enemy.slowAmount, definition.slow);
          enemy.slowRemaining = Math.max(enemy.slowRemaining, definition.slowDuration);
        });
        this.effects.push({ type: 'drum', x: node.x, y: node.y, radius: definition.range, life: 0.45 });
      } else if (node.tower.type === 'spear') {
        const primary = targets[0];
        this.enemies
          .filter((enemy) => !enemy.dead && !enemy.escaped && distance(enemy.position, primary.position) <= definition.splash)
          .forEach((enemy) => this.damageEnemy(enemy, definition.damage * this.towerDamageMultiplier()));
        this.effects.push({ type: 'spear', x: primary.position.x, y: primary.position.y, radius: definition.splash, life: 0.22 });
      } else {
        const target = targets[0];
        this.damageEnemy(target, definition.damage * this.towerDamageMultiplier());
        this.projectiles.push({ from: { x: node.x, y: node.y }, to: { ...target.position }, life: 0.12 });
      }
    }
    this.projectiles.forEach((projectile) => { projectile.life -= delta; });
    this.projectiles = this.projectiles.filter((projectile) => projectile.life > 0);
  }

  updateHero(delta) {
    if (this.heroCooldown > 0) return;
    const target = this.enemies
      .filter((enemy) => !enemy.dead && !enemy.escaped && distance(this.heroPosition, enemy.position) <= 82)
      .sort((a, b) => b.progress - a.progress)[0];
    if (!target) return;
    this.heroCooldown = 0.8;
    this.damageEnemy(target, 24 * this.heroDamageMultiplier());
    this.effects.push({ type: 'hero-hit', x: target.position.x, y: target.position.y, life: 0.18 });
    void delta;
  }

  damageEnemy(enemy, amount) {
    const armor = this.enemyDefinitions[enemy.type].armor || 0;
    enemy.hp -= amount * (1 - armor);
  }

  resolveDeaths() {
    for (const enemy of this.enemies) {
      if (!enemy.dead && !enemy.escaped && enemy.hp <= 0) {
        enemy.dead = true;
        this.coins += this.enemyDefinitions[enemy.type].reward;
        this.effects.push({ type: 'coin', x: enemy.position.x, y: enemy.position.y, life: 0.6 });
      }
    }
  }

  activateSkill() {
    if (this.status !== 'playing' || this.skillRemaining > 0) return false;
    this.skillRemaining = this.skillCooldown;
    const damage = 86 * this.heroDamageMultiplier();
    const targets = this.enemies
      .filter((enemy) => !enemy.dead && !enemy.escaped)
      .sort((a, b) => b.progress - a.progress)
      .slice(0, 10);
    targets.forEach((enemy) => this.damageEnemy(enemy, damage));
    this.effects.push({ type: 'skill', x: 160, y: 260, life: 0.75 });
    this.resolveDeaths();
    return targets.length > 0;
  }

  buildTower(nodeId, type) {
    const node = this.nodes[nodeId];
    const definition = this.towerDefinitions[type];
    if (!node || node.tower) return { ok: false, reason: 'occupied' };
    if (!definition) return { ok: false, reason: 'unknown-tower' };
    const cost = definition.levels[0].cost;
    if (this.coins < cost) return { ok: false, reason: 'not-enough-coins' };
    this.coins -= cost;
    node.tower = { type, level: 0, cooldown: 0, spent: cost };
    return { ok: true, cost };
  }

  upgradeTower(nodeId) {
    const node = this.nodes[nodeId];
    if (!node?.tower) return { ok: false, reason: 'empty' };
    const levels = this.towerDefinitions[node.tower.type].levels;
    if (node.tower.level >= levels.length - 1) return { ok: false, reason: 'max-level' };
    const cost = levels[node.tower.level + 1].cost;
    if (this.coins < cost) return { ok: false, reason: 'not-enough-coins' };
    this.coins -= cost;
    node.tower.level += 1;
    node.tower.spent += cost;
    return { ok: true, cost };
  }

  sellTower(nodeId) {
    const node = this.nodes[nodeId];
    if (!node?.tower) return { ok: false, reason: 'empty' };
    const refund = Math.floor(node.tower.spent * 0.65);
    this.coins += refund;
    node.tower = null;
    return { ok: true, refund };
  }

  starsEarned() {
    const ratio = this.baseMaxHealth === 0 ? 0 : this.baseHealth / this.baseMaxHealth;
    if (ratio >= 0.8) return 3;
    if (ratio >= 0.45) return 2;
    return this.status === 'victory' ? 1 : 0;
  }
}
