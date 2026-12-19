import Phaser from 'phaser';
import { PlaceholderScene } from './scenes/PlaceholderScene.js';

// Single entry point for the Phaser game. Scenes are registered here;
// add new scenes to the `scene` array as the game grows.
const config = {
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#1d2b53',
  width: 960,
  height: 540,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [PlaceholderScene],
};

new Phaser.Game(config);
