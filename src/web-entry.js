import { CONFIG } from './generated/config.js';
import { createWebPlatform } from './platform/web-platform.js';
import { GameApp } from './ui/game-app.js';

const canvas = document.querySelector('#game');
const app = new GameApp({ platform: createWebPlatform(canvas), config: CONFIG });
app.start();
