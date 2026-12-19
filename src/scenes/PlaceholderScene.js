import Phaser from 'phaser';

// Placeholder scene: proves Phaser is wired up. Replace with real game
// scenes once gameplay work starts.
export class PlaceholderScene extends Phaser.Scene {
  constructor() {
    super('PlaceholderScene');
  }

  create() {
    const { width, height } = this.scale;

    this.add
      .text(width / 2, height / 2, 'Feed Pandu\n(placeholder scene)', {
        fontFamily: 'sans-serif',
        fontSize: '40px',
        color: '#ffffff',
        align: 'center',
      })
      .setOrigin(0.5);
  }
}
