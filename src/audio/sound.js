// Voice lines come from one recording, played back by start time and length.
// Short effects are synthesised, so they need no audio files.

const VOICE_LINES = {
  hungry: [0.06, 2.81],
  feed1: [4.38, 5.94],
  feed2: [7.27, 9.09],
  feed3: [10.14, 11.97],
  feed4: [13.03, 14.86],
  feed5: [15.9, 17.71],
  count1: [18.74, 19.39],
  count2: [20.34, 20.95],
  count3: [21.88, 22.46],
  count4: [23.47, 24.1],
  count5: [24.94, 25.75],
  count6: [36.78, 37.65],
  count7: [38.66, 39.53],
  count8: [40.38, 41.12],
  yummy: [26.35, 28.43],
  again: [29.26, 30.5],
  go: [31.49, 32.51],
  done: [33.42, 35.65],
  wanted1: [42.05, 43.86],
  wanted2: [45.67, 47.75],
  wanted3: [49.03, 51.13],
  wanted4: [52.36, 54.41],
  wanted5: [55.65, 57.72],
  gave1: [58.74, 60.68],
  gave2: [62.02, 63.79],
  gave3: [65.08, 66.9],
  gave4: [68.19, 70.02],
  gave5: [71.31, 73.23],
  gave6: [74.52, 76.44],
  gave7: [77.64, 79.52],
  gave8: [80.76, 82.62],
  tooMany: [83.07, 85.33],
  notEnough: [86.31, 87.63],
};

// Speaks lines one after another. A new call replaces whatever is playing, so
// lines never overlap. Returns how many seconds the new lines take.
export class Voice {
  constructor(scene) {
    this.queue = [];
    // If the recording could not be loaded, the game still works without it.
    if (!scene.cache.audio.exists('voice')) return;
    this.sound = scene.sound.add('voice');
    for (const [name, [start, end]] of Object.entries(VOICE_LINES)) {
      this.sound.addMarker({ name, start, duration: end - start });
    }
    this.sound.on('complete', () => this.playNext());
    scene.events.once('shutdown', () => this.sound.destroy());
  }

  say(...names) {
    this.sound?.stop();
    this.queue = names.filter((name) => VOICE_LINES[name]);
    const seconds = this.queue.reduce((sum, name) => sum + VOICE_LINES[name][1] - VOICE_LINES[name][0], 0);
    this.playNext();
    return seconds;
  }

  playNext() {
    const name = this.queue.shift();
    if (name) this.sound?.play(name);
  }
}

function tone(scene, { from, to = from, at = 0, length, type = 'sine', volume = 0.2 }) {
  const ctx = scene.sound.context;
  if (!ctx || ctx.state !== 'running' || scene.sound.mute) return;
  const start = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + length);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + length);
}

// Stand-in background tune, two notes per beat at 100 bpm. 0 is a rest.
const MELODY = [
  523, 0, 659, 784, 0, 659, 523, 0, 587, 0, 698, 880, 0, 698, 587, 0,
  784, 0, 659, 523, 0, 587, 659, 0, 587, 0, 392, 440, 523, 0, 0, 0,
];
const BASS = [131, 147, 131, 98];

export function startMusic(scene) {
  let step = 0;
  scene.time.addEvent({
    delay: 300,
    loop: true,
    callback: () => {
      const note = MELODY[step % MELODY.length];
      if (note) tone(scene, { from: note, length: 0.45, volume: 0.035 });
      if (step % 4 === 0) {
        tone(scene, { from: BASS[Math.floor(step / 8) % BASS.length], length: 0.6, type: 'triangle', volume: 0.05 });
      }
      step += 1;
    },
  });
}

export const playPop = (scene) => tone(scene, { from: 340, to: 760, length: 0.09 });

export function playMunch(scene) {
  for (const at of [0, 0.13, 0.26]) {
    tone(scene, { from: 210, to: 90, at, length: 0.09, type: 'square', volume: 0.07 });
  }
}

export function playCheer(scene) {
  [523, 659, 784, 1047].forEach((from, i) => tone(scene, { from, at: i * 0.1, length: 0.28, type: 'triangle' }));
}
