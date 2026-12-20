import Phaser from 'phaser';
import { Background } from '../art/background.js';
import { bubbleButton, bubblyTitle, fallingLeaves, textLink, FONT } from '../ui/widgets.js';
import { showLogin, showParentNotice } from '../ui/parentDialogs.js';
import { startMusic } from '../audio/sound.js';
import { enterFullscreen } from '../ui/fullscreen.js';
import { getStore } from '../services/store.js';
import { loadGameAssets } from '../ui/assets.js';
import { WIDTH, RES, useSharpCamera } from '../ui/screen.js';

const CENTER = WIDTH / 2;

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  async create() {
    useSharpCamera(this);
    document.querySelector('.loading')?.remove();
    this.busy = false;
    this.background = new Background(this, { mountain: 0, forest: 0, order: [1, 0, 3, 2] });
    fallingLeaves(this);
    startMusic(this);
    bubblyTitle(this, CENTER, 190);
    this.message = this.add.text(CENTER, 655, '', {
      fontFamily: FONT, resolution: RES, fontStyle: '700', fontSize: '26px', color: '#14532d', align: 'center',
    }).setOrigin(0.5);

    this.startLoading();

    try {
      this.store = await getStore();
      const user = await this.store.currentUser();
      if (this.scene.isActive()) this.showChoices(user);
    } catch (error) {
      console.error(error);
      this.message.setText('Could not connect. Please check the internet and reload.');
    }
  }

  showChoices(user) {
    this.choices?.forEach((item) => item.destroy());
    if (user) {
      this.choices = [bubbleButton(this, CENTER, 430, 'Resume', () => this.once(() => this.play(user)))];
      if (this.store.needsLogin) {
        this.choices.push(textLink(this, CENTER, 535, `Log out ${user.email}`, () => this.once(async () => {
          await this.store.signOut();
          this.showChoices(null);
        })));
      }
    } else {
      this.choices = [bubbleButton(this, CENTER, 430, 'Parent Login', () => this.once(() => this.login()))];
    }
    this.message.setText(this.store.needsLogin ? '' : 'Login is not connected yet. Progress is saved on this device only.');
  }

  // Ignores extra taps while a choice is being handled.
  async once(action) {
    if (this.busy) return;
    this.busy = true;
    try {
      await action();
    } catch (error) {
      console.error(error);
      this.message.setText('Something went wrong. Please check the internet and try again.');
    } finally {
      this.busy = false;
    }
  }

  async login() {
    // Before the login box opens, because full screen would cover an open one.
    await enterFullscreen();
    if (!(await showParentNotice())) return;
    const user = this.store.needsLogin ? await showLogin(this.store) : { id: 'device', email: null };
    if (!user) return;
    this.showChoices(user);
    await this.play(user);
  }

  startLoading() {
    this.assets = loadGameAssets(this);
    // A failure only matters once the player wants to start.
    this.assets.catch(() => {});
  }

  async waitForAssets() {
    try {
      await this.assets;
    } catch (error) {
      this.assets = null; // The next press starts a new download.
      throw error;
    }
  }

  async play(user) {
    enterFullscreen();
    if (!this.assets) this.startLoading();
    const showPercent = (value) => this.message.setText(`Loading ${Math.round(value * 100)}%`);
    if (this.load.isLoading()) {
      showPercent(this.load.progress);
      this.load.on('progress', showPercent);
    }
    const [progress] = await Promise.all([this.store.load(user), this.waitForAssets()]);
    this.scene.start('Game', { store: this.store, user, progress });
  }

  update(_time, delta) {
    this.background.update(delta);
  }
}
