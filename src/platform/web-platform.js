import { LOGICAL_HEIGHT, LOGICAL_WIDTH, SAVE_KEY } from '../core/constants.js';

export function createWebPlatform(canvasElement) {
  const canvas = canvasElement;
  const context = canvas.getContext('2d');
  const pixelRatio = Math.min(3, window.devicePixelRatio || 1);
  canvas.width = LOGICAL_WIDTH * pixelRatio;
  canvas.height = LOGICAL_HEIGHT * pixelRatio;
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  const resize = () => {
    const availableWidth = Math.max(240, window.innerWidth - 24);
    const availableHeight = Math.max(426, window.innerHeight - 24);
    const scale = Math.min(availableWidth / LOGICAL_WIDTH, availableHeight / LOGICAL_HEIGHT);
    canvas.style.width = `${Math.floor(LOGICAL_WIDTH * scale)}px`;
    canvas.style.height = `${Math.floor(LOGICAL_HEIGHT * scale)}px`;
  };
  resize();
  window.addEventListener('resize', resize);

  return {
    createCanvas() {
      return { canvas, context, width: LOGICAL_WIDTH, height: LOGICAL_HEIGHT };
    },
    requestFrame(callback) {
      return window.requestAnimationFrame(callback);
    },
    getPointerInput(handler) {
      const onPointer = (event) => {
        const rect = canvas.getBoundingClientRect();
        handler({
          x: (event.clientX - rect.left) * LOGICAL_WIDTH / rect.width,
          y: (event.clientY - rect.top) * LOGICAL_HEIGHT / rect.height
        });
      };
      canvas.addEventListener('pointerdown', onPointer);
      return () => canvas.removeEventListener('pointerdown', onPointer);
    },
    loadSave() {
      try {
        return JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      } catch {
        return null;
      }
    },
    saveSave(save) {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    },
    clearSave() {
      localStorage.removeItem(SAVE_KEY);
    },
    playAudio() {}
  };
}
