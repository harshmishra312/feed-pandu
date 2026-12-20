import Phaser from 'phaser';
import { loadSounds } from '../audio/sound.js';
import { WIDTH, HEIGHT, useSharpCamera } from '../ui/screen.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    useSharpCamera(this);
    this.add.rectangle(WIDTH / 2, HEIGHT / 2, 500, 36, 0xffffff);
    const bar = this.add.rectangle(WIDTH / 2 - 244, HEIGHT / 2, 488, 24, 0x43d15b).setOrigin(0, 0.5).setScale(0, 1);
    this.load.on('progress', (value) => bar.setScale(value, 1));

    for (const pose of ['idle', 'ask', 'chew', 'cheer', 'walk1', 'walk2', 'walk3', 'walk4']) {
      this.load.image(`pandu-${pose}`, `images/pandu-${pose}.png`);
    }
    this.load.image('banana', 'images/banana.png');
    this.load.image('hand', 'images/hand.png');
    loadSounds(this);
  }

  create() {
    this.scene.start('Menu');
  }
}
