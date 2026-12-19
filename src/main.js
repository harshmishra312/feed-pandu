import Phaser from 'phaser';
import '@fontsource/baloo-2/latin-700.css';
import '@fontsource/baloo-2/latin-800.css';
import './ui/styles.css';
import { WIDTH, HEIGHT, RES } from './ui/screen.js';
import { BootScene } from './scenes/BootScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { GameScene } from './scenes/GameScene.js';

// Canvas text is drawn once, so the font has to be ready before the game starts.
await Promise.allSettled([
  document.fonts.load('700 40px "Baloo 2"'),
  document.fonts.load('800 40px "Baloo 2"'),
]);

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#8fe3ff',
  width: Math.round(WIDTH * RES),
  height: Math.round(HEIGHT * RES),
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [BootScene, MenuScene, GameScene],
});

// Lets a browser console inspect the game during development only.
if (import.meta.env.DEV) window.game = game;
