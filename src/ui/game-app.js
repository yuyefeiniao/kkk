import { APP_STATES, LOGICAL_HEIGHT, LOGICAL_WIDTH } from '../core/constants.js';
import { GameEngine } from '../core/game-engine.js';
import { normalizeSave, purchaseUpgrade, recordVictory } from '../core/save.js';

const COLORS = Object.freeze({
  ink: '#20282a',
  paper: '#efe1bd',
  paperDark: '#d8c18e',
  red: '#9d352b',
  redDark: '#6f211f',
  jade: '#3f6b5b',
  gold: '#c49232',
  path: '#b69a68',
  pathEdge: '#7d6949',
  white: '#fff8e8'
});

function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}

function roundRect(context, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(x + width, y + height, x, y + height, r);
  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);
  context.closePath();
}

export class GameApp {
  constructor({ platform, config }) {
    this.platform = platform;
    this.config = config;
    const surface = platform.createCanvas();
    this.canvas = surface.canvas;
    this.context = surface.context;
    this.state = APP_STATES.HOME;
    this.save = normalizeSave(platform.loadSave(), config.levels.length);
    this.engine = null;
    this.selectedLevel = 1;
    this.selectedNode = null;
    this.lastTimestamp = null;
    this.notice = '';
    this.noticeLife = 0;
    this.resultHandled = false;
    this.platform.getPointerInput((point) => this.handlePointer(point));
  }

  start() {
    this.platform.requestFrame((timestamp) => this.loop(timestamp));
  }

  loop(timestamp) {
    const delta = this.lastTimestamp === null ? 0 : Math.min(0.05, (timestamp - this.lastTimestamp) / 1000);
    this.lastTimestamp = timestamp;
    this.update(delta);
    this.render();
    this.platform.requestFrame((nextTimestamp) => this.loop(nextTimestamp));
  }

  update(delta) {
    this.noticeLife = Math.max(0, this.noticeLife - delta);
    if (this.state !== APP_STATES.PLAYING || !this.engine) return;
    this.engine.update(delta);
    if (this.engine.status !== 'playing' && !this.resultHandled) {
      this.resultHandled = true;
      if (this.engine.status === 'victory') {
        const stars = this.engine.starsEarned();
        this.save = recordVictory(
          this.save,
          this.selectedLevel,
          this.engine.level.reward,
          stars,
          this.config.levels.length
        );
        this.persistSave();
      }
      this.state = APP_STATES.RESULT;
    }
  }

  persistSave() {
    this.platform.saveSave(this.save);
  }

  showNotice(message) {
    this.notice = message;
    this.noticeLife = 1.3;
  }

  startLevel(levelId) {
    const level = this.config.levels.find((item) => item.id === levelId);
    if (!level || levelId > this.save.unlockedLevel) return;
    this.selectedLevel = levelId;
    this.selectedNode = null;
    this.resultHandled = false;
    this.engine = new GameEngine({
      level,
      enemies: this.config.enemies,
      towers: this.config.towers,
      progression: this.config.progression,
      upgrades: this.save.upgrades,
      seed: 1000 + levelId
    });
    this.state = APP_STATES.PLAYING;
  }

  handlePointer(point) {
    if (this.state === APP_STATES.HOME) return this.handleHome(point);
    if (this.state === APP_STATES.LEVEL_SELECT) return this.handleLevelSelect(point);
    if (this.state === APP_STATES.UPGRADE) return this.handleUpgrade(point);
    if (this.state === APP_STATES.PLAYING) return this.handlePlaying(point);
    if (this.state === APP_STATES.PAUSED) return this.handlePaused(point);
    if (this.state === APP_STATES.RESULT) return this.handleResult(point);
  }

  handleHome(point) {
    if (inside(point, { x: 54, y: 288, w: 212, h: 54 })) this.state = APP_STATES.LEVEL_SELECT;
    else if (inside(point, { x: 54, y: 356, w: 212, h: 54 })) this.state = APP_STATES.UPGRADE;
    else if (inside(point, { x: 95, y: 445, w: 130, h: 34 })) {
      this.platform.clearSave();
      this.save = normalizeSave(null, this.config.levels.length);
      this.showNotice('进度已清除');
    }
  }

  handleLevelSelect(point) {
    if (inside(point, { x: 12, y: 12, w: 58, h: 32 })) {
      this.state = APP_STATES.HOME;
      return;
    }
    for (let index = 0; index < this.config.levels.length; index += 1) {
      const column = index % 2;
      const row = Math.floor(index / 2);
      const rect = { x: 18 + column * 151, y: 82 + row * 86, w: 133, h: 68 };
      if (inside(point, rect)) this.startLevel(index + 1);
    }
  }

  handleUpgrade(point) {
    if (inside(point, { x: 12, y: 12, w: 58, h: 32 })) {
      this.state = APP_STATES.HOME;
      return;
    }
    const keys = ['towerDamage', 'heroSkill', 'baseHealth'];
    keys.forEach((key, index) => {
      const rect = { x: 28, y: 124 + index * 118, w: 264, h: 92 };
      if (!inside(point, rect)) return;
      const result = purchaseUpgrade(this.save, key, this.config.progression, this.config.levels.length);
      if (result.ok) {
        this.save = result.save;
        this.persistSave();
        this.showNotice('升级成功');
      } else if (result.reason === 'not-enough-coins') this.showNotice('功勋不足');
      else if (result.reason === 'max-level') this.showNotice('已升至满级');
    });
  }

  handlePlaying(point) {
    if (inside(point, { x: 278, y: 8, w: 34, h: 30 })) {
      this.state = APP_STATES.PAUSED;
      return;
    }
    if (inside(point, { x: 244, y: 498, w: 68, h: 58 })) {
      if (!this.engine.activateSkill()) this.showNotice(this.engine.skillRemaining > 0 ? '技能尚未冷却' : '暂无目标');
      return;
    }

    if (this.selectedNode !== null) {
      const node = this.engine.nodes[this.selectedNode];
      if (!node.tower) {
        const types = ['arrow', 'spear', 'drum'];
        types.forEach((type, index) => {
          const rect = { x: 6 + index * 78, y: 498, w: 72, h: 58 };
          if (inside(point, rect)) {
            const result = this.engine.buildTower(this.selectedNode, type);
            if (!result.ok) this.showNotice(result.reason === 'not-enough-coins' ? '军资不足' : '无法建造');
            else this.selectedNode = null;
          }
        });
      } else {
        if (inside(point, { x: 28, y: 505, w: 92, h: 44 })) {
          const result = this.engine.upgradeTower(this.selectedNode);
          if (!result.ok) this.showNotice(result.reason === 'max-level' ? '已满级' : '军资不足');
          return;
        }
        if (inside(point, { x: 136, y: 505, w: 76, h: 44 })) {
          this.engine.sellTower(this.selectedNode);
          this.selectedNode = null;
          return;
        }
      }
    }

    const node = this.engine.nodes.find((item) => Math.hypot(point.x - item.x, point.y - item.y) <= 22);
    this.selectedNode = node ? node.id : null;
  }

  handlePaused(point) {
    if (inside(point, { x: 60, y: 250, w: 200, h: 52 })) this.state = APP_STATES.PLAYING;
    else if (inside(point, { x: 60, y: 320, w: 200, h: 52 })) {
      this.engine = null;
      this.state = APP_STATES.HOME;
    }
  }

  handleResult(point) {
    if (inside(point, { x: 54, y: 350, w: 212, h: 50 })) this.startLevel(this.selectedLevel);
    else if (inside(point, { x: 54, y: 416, w: 212, h: 50 })) {
      this.engine = null;
      this.state = APP_STATES.LEVEL_SELECT;
    }
  }

  render() {
    const context = this.context;
    context.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    context.fillStyle = COLORS.paper;
    context.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    if (this.state === APP_STATES.HOME) this.renderHome();
    else if (this.state === APP_STATES.LEVEL_SELECT) this.renderLevelSelect();
    else if (this.state === APP_STATES.UPGRADE) this.renderUpgrade();
    else if ([APP_STATES.PLAYING, APP_STATES.PAUSED, APP_STATES.RESULT].includes(this.state)) this.renderBattle();
    if (this.state === APP_STATES.PAUSED) this.renderPause();
    if (this.state === APP_STATES.RESULT) this.renderResult();
    if (this.noticeLife > 0) this.renderNotice();
  }

  renderHome() {
    const context = this.context;
    context.fillStyle = COLORS.jade;
    context.fillRect(0, 0, LOGICAL_WIDTH, 180);
    context.fillStyle = COLORS.white;
    context.font = 'bold 36px sans-serif';
    context.textAlign = 'center';
    context.fillText('赵云与阿斗', 160, 82);
    context.font = '15px sans-serif';
    context.fillText('原创微信塔防学习模拟版', 160, 116);
    context.strokeStyle = COLORS.gold;
    context.lineWidth = 3;
    context.beginPath();
    context.arc(160, 190, 54, Math.PI, Math.PI * 2);
    context.stroke();
    context.fillStyle = COLORS.red;
    context.font = 'bold 52px serif';
    context.fillText('赵', 160, 235);
    this.drawButton({ x: 54, y: 288, w: 212, h: 54 }, '开始护送', COLORS.red);
    this.drawButton({ x: 54, y: 356, w: 212, h: 54 }, `军帐科技  ·  ${this.save.metaCoins}功勋`, COLORS.jade);
    this.drawButton({ x: 95, y: 445, w: 130, h: 34 }, '清除进度', '#7b715e', 14);
    context.fillStyle = '#6f6048';
    context.font = '12px sans-serif';
    context.fillText('固定路径 · 三类军阵 · 十关战役', 160, 520);
  }

  renderLevelSelect() {
    this.drawHeader('选择战役');
    this.drawBackButton();
    const context = this.context;
    this.config.levels.forEach((level, index) => {
      const column = index % 2;
      const row = Math.floor(index / 2);
      const rect = { x: 18 + column * 151, y: 82 + row * 86, w: 133, h: 68 };
      const unlocked = level.id <= this.save.unlockedLevel;
      roundRect(context, rect.x, rect.y, rect.w, rect.h, 8);
      context.fillStyle = unlocked ? '#f8edce' : '#b9ac91';
      context.fill();
      context.strokeStyle = unlocked ? COLORS.red : '#837966';
      context.stroke();
      context.fillStyle = COLORS.ink;
      context.textAlign = 'left';
      context.font = 'bold 14px sans-serif';
      context.fillText(`${level.id}. ${unlocked ? level.name : '尚未解锁'}`, rect.x + 10, rect.y + 24);
      context.font = '14px sans-serif';
      context.fillStyle = COLORS.gold;
      context.fillText(unlocked ? '★'.repeat(this.save.stars[level.id] || 0) || '未通关' : '锁', rect.x + 10, rect.y + 50);
    });
  }

  renderUpgrade() {
    this.drawHeader(`军帐科技 · ${this.save.metaCoins}功勋`);
    this.drawBackButton();
    const context = this.context;
    const keys = ['towerDamage', 'heroSkill', 'baseHealth'];
    keys.forEach((key, index) => {
      const definition = this.config.progression[key];
      const level = this.save.upgrades[key];
      const rect = { x: 28, y: 124 + index * 118, w: 264, h: 92 };
      roundRect(context, rect.x, rect.y, rect.w, rect.h, 10);
      context.fillStyle = '#f8edce';
      context.fill();
      context.strokeStyle = COLORS.jade;
      context.stroke();
      context.textAlign = 'left';
      context.fillStyle = COLORS.ink;
      context.font = 'bold 17px sans-serif';
      context.fillText(`${definition.name}  Lv.${level}`, rect.x + 14, rect.y + 27);
      context.font = '12px sans-serif';
      context.fillStyle = '#665c49';
      context.fillText(definition.description, rect.x + 14, rect.y + 49);
      context.fillStyle = level >= definition.costs.length ? COLORS.jade : COLORS.red;
      context.font = 'bold 14px sans-serif';
      context.fillText(level >= definition.costs.length ? '已满级' : `升级：${definition.costs[level]}功勋`, rect.x + 14, rect.y + 75);
    });
  }

  renderBattle() {
    const context = this.context;
    const engine = this.engine;
    context.fillStyle = '#d9cfad';
    context.fillRect(0, 44, LOGICAL_WIDTH, 446);
    this.renderPath();
    this.renderNodes();
    this.renderBaseAndHero();
    this.renderEnemies();
    this.renderEffects();
    context.fillStyle = COLORS.ink;
    context.fillRect(0, 0, LOGICAL_WIDTH, 44);
    context.fillStyle = COLORS.white;
    context.textAlign = 'left';
    context.font = 'bold 13px sans-serif';
    context.fillText(`军资 ${Math.floor(engine.coins)}`, 10, 18);
    context.fillText(`阿斗 ${engine.baseHealth}/${engine.baseMaxHealth}`, 10, 36);
    context.textAlign = 'center';
    context.fillText(`第 ${engine.currentWave}/${engine.level.waves.length} 波`, 185, 27);
    this.drawButton({ x: 278, y: 8, w: 34, h: 30 }, 'Ⅱ', '#675f54', 15);
    context.fillStyle = '#d7c79f';
    context.fillRect(0, 490, LOGICAL_WIDTH, 78);
    this.renderBattleControls();
  }

  renderPath() {
    const context = this.context;
    const points = this.engine.path.points;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.strokeStyle = COLORS.pathEdge;
    context.lineWidth = 34;
    context.beginPath();
    context.moveTo(points[0].x, points[0].y);
    points.slice(1).forEach((point) => context.lineTo(point.x, point.y));
    context.stroke();
    context.strokeStyle = COLORS.path;
    context.lineWidth = 27;
    context.stroke();
  }

  renderNodes() {
    const context = this.context;
    for (const node of this.engine.nodes) {
      const selected = node.id === this.selectedNode;
      context.beginPath();
      context.arc(node.x, node.y, selected ? 18 : 15, 0, Math.PI * 2);
      context.fillStyle = node.tower ? this.config.towers[node.tower.type].color : '#ebdcaf';
      context.fill();
      context.strokeStyle = selected ? COLORS.gold : COLORS.ink;
      context.lineWidth = selected ? 3 : 1.5;
      context.stroke();
      context.fillStyle = node.tower ? COLORS.white : COLORS.ink;
      context.font = 'bold 12px sans-serif';
      context.textAlign = 'center';
      context.fillText(node.tower ? `${node.tower.type === 'arrow' ? '弓' : node.tower.type === 'spear' ? '枪' : '鼓'}${node.tower.level + 1}` : '+', node.x, node.y + 4);
    }
  }

  renderBaseAndHero() {
    const context = this.context;
    const last = this.engine.path.points.at(-1);
    context.fillStyle = COLORS.redDark;
    context.fillRect(last.x - 24, last.y - 25, 42, 50);
    context.fillStyle = COLORS.white;
    context.font = 'bold 13px serif';
    context.textAlign = 'center';
    context.fillText('阿斗', last.x - 3, last.y + 4);
    const hero = this.engine.heroPosition;
    context.beginPath();
    context.arc(hero.x, hero.y, 13, 0, Math.PI * 2);
    context.fillStyle = '#e7e7dc';
    context.fill();
    context.strokeStyle = COLORS.jade;
    context.lineWidth = 3;
    context.stroke();
    context.fillStyle = COLORS.ink;
    context.font = 'bold 11px serif';
    context.fillText('赵', hero.x, hero.y + 4);
  }

  renderEnemies() {
    const context = this.context;
    for (const enemy of this.engine.enemies) {
      if (enemy.dead || enemy.escaped) continue;
      const definition = this.config.enemies[enemy.type];
      context.beginPath();
      context.arc(enemy.position.x, enemy.position.y, definition.radius, 0, Math.PI * 2);
      context.fillStyle = definition.color;
      context.fill();
      if (enemy.slowAmount > 0) {
        context.strokeStyle = '#5a9bab';
        context.lineWidth = 2;
        context.stroke();
      }
      const width = Math.max(12, definition.radius * 2.2);
      context.fillStyle = '#412a24';
      context.fillRect(enemy.position.x - width / 2, enemy.position.y - definition.radius - 7, width, 3);
      context.fillStyle = '#6aaa55';
      context.fillRect(enemy.position.x - width / 2, enemy.position.y - definition.radius - 7, width * Math.max(0, enemy.hp / enemy.maxHp), 3);
    }
  }

  renderEffects() {
    const context = this.context;
    for (const projectile of this.engine.projectiles) {
      context.strokeStyle = '#f3e08a';
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(projectile.from.x, projectile.from.y);
      context.lineTo(projectile.to.x, projectile.to.y);
      context.stroke();
    }
    for (const effect of this.engine.effects) {
      context.save();
      context.globalAlpha = Math.min(1, effect.life * 2);
      if (effect.type === 'drum' || effect.type === 'spear') {
        context.strokeStyle = effect.type === 'drum' ? COLORS.gold : COLORS.red;
        context.lineWidth = 3;
        context.beginPath();
        context.arc(effect.x, effect.y, effect.radius * (1.2 - effect.life), 0, Math.PI * 2);
        context.stroke();
      } else if (effect.type === 'skill') {
        context.fillStyle = '#f2f0dc';
        context.fillRect(0, 44, LOGICAL_WIDTH, 446);
        context.fillStyle = COLORS.red;
        context.font = 'bold 28px serif';
        context.textAlign = 'center';
        context.fillText('龙胆突袭', 160, 260);
      } else {
        context.fillStyle = effect.type === 'coin' ? COLORS.gold : COLORS.red;
        context.beginPath();
        context.arc(effect.x, effect.y, 8 + effect.life * 10, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
    }
  }

  renderBattleControls() {
    const context = this.context;
    const node = this.selectedNode === null ? null : this.engine.nodes[this.selectedNode];
    if (!node) {
      context.fillStyle = '#665c49';
      context.textAlign = 'left';
      context.font = '13px sans-serif';
      context.fillText('点击圆形营地建造防御', 12, 532);
    } else if (!node.tower) {
      ['arrow', 'spear', 'drum'].forEach((type, index) => {
        const definition = this.config.towers[type];
        const cost = definition.levels[0].cost;
        this.drawButton({ x: 6 + index * 78, y: 498, w: 72, h: 58 }, `${type === 'arrow' ? '弓塔' : type === 'spear' ? '枪营' : '军鼓'}\n${cost}`, definition.color, 12);
      });
    } else {
      const levels = this.config.towers[node.tower.type].levels;
      const nextCost = node.tower.level < levels.length - 1 ? levels[node.tower.level + 1].cost : null;
      this.drawButton({ x: 28, y: 505, w: 92, h: 44 }, nextCost ? `升级 ${nextCost}` : '已满级', COLORS.jade, 13);
      this.drawButton({ x: 136, y: 505, w: 76, h: 44 }, `出售 ${Math.floor(node.tower.spent * 0.65)}`, '#786246', 12);
    }
    const ready = this.engine.skillRemaining <= 0;
    this.drawButton({ x: 244, y: 498, w: 68, h: 58 }, ready ? '龙胆\n突袭' : `冷却\n${this.engine.skillRemaining.toFixed(1)}`, ready ? COLORS.red : '#726a60', 12);
  }

  renderPause() {
    this.drawOverlay();
    const context = this.context;
    context.fillStyle = COLORS.white;
    context.textAlign = 'center';
    context.font = 'bold 28px sans-serif';
    context.fillText('战斗暂停', 160, 205);
    this.drawButton({ x: 60, y: 250, w: 200, h: 52 }, '继续战斗', COLORS.jade);
    this.drawButton({ x: 60, y: 320, w: 200, h: 52 }, '返回首页', COLORS.redDark);
  }

  renderResult() {
    this.drawOverlay();
    const context = this.context;
    const victory = this.engine.status === 'victory';
    context.fillStyle = COLORS.white;
    context.textAlign = 'center';
    context.font = 'bold 30px serif';
    context.fillText(victory ? '护送成功' : '阿斗失守', 160, 195);
    context.font = '20px sans-serif';
    context.fillStyle = COLORS.gold;
    context.fillText(victory ? '★'.repeat(this.engine.starsEarned()) : '整军再战', 160, 238);
    context.font = '14px sans-serif';
    context.fillStyle = COLORS.white;
    context.fillText(victory ? `获得 ${this.engine.level.reward} 功勋` : '尝试调整军阵与升级顺序', 160, 278);
    this.drawButton({ x: 54, y: 350, w: 212, h: 50 }, '重新挑战', COLORS.red);
    this.drawButton({ x: 54, y: 416, w: 212, h: 50 }, '返回选关', COLORS.jade);
  }

  renderNotice() {
    const context = this.context;
    roundRect(context, 85, 58, 150, 34, 8);
    context.fillStyle = 'rgba(32,40,42,0.9)';
    context.fill();
    context.fillStyle = COLORS.white;
    context.textAlign = 'center';
    context.font = '13px sans-serif';
    context.fillText(this.notice, 160, 80);
  }

  drawHeader(title) {
    const context = this.context;
    context.fillStyle = COLORS.jade;
    context.fillRect(0, 0, LOGICAL_WIDTH, 62);
    context.fillStyle = COLORS.white;
    context.textAlign = 'center';
    context.font = 'bold 20px sans-serif';
    context.fillText(title, 160, 38);
  }

  drawBackButton() {
    this.drawButton({ x: 12, y: 12, w: 58, h: 32 }, '返回', '#665f50', 13);
  }

  drawOverlay() {
    const context = this.context;
    context.fillStyle = 'rgba(25,29,28,0.78)';
    context.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  }

  drawButton(rect, label, color, fontSize = 16) {
    const context = this.context;
    roundRect(context, rect.x, rect.y, rect.w, rect.h, 8);
    context.fillStyle = color;
    context.fill();
    context.strokeStyle = 'rgba(255,255,255,0.35)';
    context.stroke();
    context.fillStyle = COLORS.white;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.font = `bold ${fontSize}px sans-serif`;
    const lines = String(label).split('\n');
    lines.forEach((line, index) => {
      context.fillText(line, rect.x + rect.w / 2, rect.y + rect.h / 2 + (index - (lines.length - 1) / 2) * (fontSize + 3));
    });
    context.textBaseline = 'alphabetic';
  }
}
