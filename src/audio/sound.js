// Voice lines come from one recording, played back by start time and length.
// Short effects are synthesised, so they need no audio files.

const VOICE_LINES = {
  hungry: [0.05, 2.75],
  feed1: [4.38, 5.95],
  feed2: [7.33, 9.02],
  feed3: [10.13, 11.9],
  feed4: [13.01, 14.78],
  feed5: [15.89, 17.9],
  count1: [18.93, 19.6],
  count2: [20.37, 21.1],
  count3: [21.89, 22.46],
  count4: [23.49, 24.2],
  count5: [25.01, 25.74],
  yummy: [26.61, 28.34],
  again: [29.34, 30.65],
  go: [31.57, 32.5],
};

export function loadSounds(scene) {
  scene.load.audio('voice', 'audio/voice.mp3');
}

// Speaks lines one after another. A new call replaces whatever is playing, so
// lines never overlap.
export class Voice {
  constructor(scene) {
    this.sound = scene.sound.add('voice');
    for (const [name, [start, end]] of Object.entries(VOICE_LINES)) {
      this.sound.addMarker({ name, start, duration: end - start });
    }
    this.queue = [];
    this.sound.on('complete', () => this.playNext());
    scene.events.once('shutdown', () => this.sound.destroy());
  }

  say(...names) {
    this.sound.stop();
    this.queue = names.filter((name) => VOICE_LINES[name]);
    this.playNext();
  }

  playNext() {
    const name = this.queue.shift();
    if (name) this.sound.play(name);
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
