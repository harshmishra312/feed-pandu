// Positions in the game always use a 1280x720 space. RES is how many real
// pixels each unit gets, so text and art stay sharp on large or dense screens.

export const WIDTH = 1280;
export const HEIGHT = 720;

const longSide = Math.max(window.screen.width, window.screen.height);
const shortSide = Math.min(window.screen.width, window.screen.height);
const fit = Math.min(longSide / WIDTH, shortSide / HEIGHT) * (window.devicePixelRatio || 1);

// Capped at 2 to keep memory use reasonable on phones.
export const RES = Math.min(2, Math.max(1, fit));

// Every scene calls this first, so its 1280x720 space fills the sharper canvas.
export function useSharpCamera(scene) {
  scene.cameras.main.setOrigin(0, 0).setZoom(RES);
}

// Draws a texture once at full sharpness. Show it at a scale of 1 / RES.
export function canvasTexture(scene, key, w, h, draw) {
  if (scene.textures.exists(key)) return key;
  const texture = scene.textures.createCanvas(key, Math.ceil(w * RES), Math.ceil(h * RES));
  const ctx = texture.getContext();
  ctx.scale(RES, RES);
  draw(ctx);
  texture.refresh();
  return key;
}
