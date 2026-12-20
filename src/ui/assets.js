// Pandu's pictures and voice. The menu doesn't need them, so they load behind
// it and only pressing Resume or Login waits for them.

const POSES = ['idle', 'ask', 'chew', 'cheer', 'walk1', 'walk2', 'walk3', 'walk4'];

// Files that are already loaded are skipped, so this is safe to call again.
export function loadGameAssets(scene) {
  const images = [...POSES.map((pose) => `pandu-${pose}`), 'banana', 'hand'];
  for (const key of images) {
    if (!scene.textures.exists(key)) scene.load.image(key, `images/${key}.webp`);
  }
  if (!scene.cache.audio.exists('voice')) scene.load.audio('voice', 'audio/voice.mp3');

  const finished = new Promise((resolve) => { scene.load.once('complete', resolve); });
  scene.load.start();
  return finished.then(() => {
    if (!images.every((key) => scene.textures.exists(key))) throw new Error('Some pictures did not load');
  });
}
