import test from 'node:test';
import assert from 'node:assert/strict';
import { APP_STATES } from '../src/core/constants.js';
import { CONFIG } from '../src/generated/config.js';
import { GameApp } from '../src/ui/game-app.js';

function createContext() {
  const methods = new Set([
    'clearRect', 'fillRect', 'beginPath', 'moveTo', 'lineTo', 'stroke', 'fill',
    'arc', 'arcTo', 'closePath', 'fillText', 'save', 'restore'
  ]);
  return new Proxy({}, {
    get(target, property) {
      if (methods.has(property)) return () => {};
      return target[property];
    },
    set(target, property, value) {
      target[property] = value;
      return true;
    }
  });
}

function createPlatform() {
  let inputHandler = null;
  let stored = null;
  return {
    createCanvas: () => ({ canvas: {}, context: createContext(), width: 320, height: 568 }),
    requestFrame: () => 1,
    getPointerInput: (handler) => { inputHandler = handler; },
    loadSave: () => stored,
    saveSave: (save) => { stored = save; },
    clearSave: () => { stored = null; },
    playAudio: () => {},
    click: (x, y) => inputHandler({ x, y })
  };
}

test('all interface states render without canvas errors', () => {
  const platform = createPlatform();
  const app = new GameApp({ platform, config: CONFIG });
  app.render();

  platform.click(160, 315);
  assert.equal(app.state, APP_STATES.LEVEL_SELECT);
  app.render();

  platform.click(70, 110);
  assert.equal(app.state, APP_STATES.PLAYING);
  app.render();

  const firstNode = app.engine.nodes[0];
  platform.click(firstNode.x, firstNode.y);
  platform.click(42, 525);
  assert.equal(app.engine.nodes[0].tower.type, 'arrow');
  app.render();

  platform.click(294, 20);
  assert.equal(app.state, APP_STATES.PAUSED);
  app.render();

  app.state = APP_STATES.RESULT;
  app.engine.status = 'defeat';
  app.render();

  app.state = APP_STATES.UPGRADE;
  app.render();
});
