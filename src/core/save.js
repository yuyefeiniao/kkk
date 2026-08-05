export const DEFAULT_SAVE = Object.freeze({
  version: 1,
  unlockedLevel: 1,
  metaCoins: 0,
  upgrades: {
    towerDamage: 0,
    heroSkill: 0,
    baseHealth: 0
  },
  stars: {}
});

function integer(value, fallback, minimum, maximum) {
  const parsed = Number.isFinite(Number(value)) ? Math.floor(Number(value)) : fallback;
  return Math.max(minimum, Math.min(maximum, parsed));
}

export function normalizeSave(input, levelCount = 10) {
  const source = input && typeof input === 'object' ? input : {};
  const upgrades = source.upgrades && typeof source.upgrades === 'object' ? source.upgrades : {};
  const stars = source.stars && typeof source.stars === 'object' ? source.stars : {};
  const normalizedStars = {};
  for (let level = 1; level <= levelCount; level += 1) {
    if (stars[level] !== undefined) {
      normalizedStars[level] = integer(stars[level], 0, 0, 3);
    }
  }
  return {
    version: 1,
    unlockedLevel: integer(source.unlockedLevel, 1, 1, levelCount),
    metaCoins: integer(source.metaCoins, 0, 0, 9999999),
    upgrades: {
      towerDamage: integer(upgrades.towerDamage, 0, 0, 4),
      heroSkill: integer(upgrades.heroSkill, 0, 0, 4),
      baseHealth: integer(upgrades.baseHealth, 0, 0, 4)
    },
    stars: normalizedStars
  };
}

export function recordVictory(save, level, reward, stars, levelCount = 10) {
  const next = normalizeSave(save, levelCount);
  next.metaCoins += reward;
  next.unlockedLevel = Math.min(levelCount, Math.max(next.unlockedLevel, level + 1));
  next.stars[level] = Math.max(next.stars[level] || 0, stars);
  return next;
}

export function purchaseUpgrade(save, key, progression, levelCount = 10) {
  const next = normalizeSave(save, levelCount);
  const definition = progression[key];
  if (!definition) return { ok: false, reason: 'unknown-upgrade', save: next };
  const current = next.upgrades[key];
  if (current >= definition.costs.length) return { ok: false, reason: 'max-level', save: next };
  const cost = definition.costs[current];
  if (next.metaCoins < cost) return { ok: false, reason: 'not-enough-coins', save: next };
  next.metaCoins -= cost;
  next.upgrades[key] += 1;
  return { ok: true, cost, save: next };
}
