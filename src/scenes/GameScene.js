import Phaser from 'phaser';
import { Background } from '../art/background.js';
import { Voice, playCheer, playMunch, playPop, startMusic } from '../audio/sound.js';
import { bubbleButton, countCard, speechBubble, textLink, FONT } from '../ui/widgets.js';
import { WIDTH, RES, canvasTexture, useSharpCamera } from '../ui/screen.js';
import { createRoundPicker, isCorrect } from '../game/rounds.js';
import { recordAttempt } from '../game/progress.js';

const PANDU = { x: 720, y: 655, height: 390 };
// Standing up he is a little taller than sitting down.
const WALK_HEIGHT = 440;
const WALK_STEP = 150;
const PILE = { x: 250, y: 610 };
// More bananas than any round needs, so the child has to count and stop.
const PILE_SIZE = 8;
const PILE_SPOTS = [
  [-110, 20], [-38, 26], [38, 26], [110, 20], [-74, -26], [0, -22], [74, -26], [0, -72],
];
const BANANA_WIDTH = 120;
const MOUTH_REACH = 95;
const HINT_DELAY = 7000;

export class GameScene extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  init({ store, user, progress }) {
    this.store = store;
    this.user = user;
    this.progress = progress;
  }

  create() {
    useSharpCamera(this);
    this.nextTarget = createRoundPicker();
    this.background = new Background(this);
    this.voice = new Voice(this);
    startMusic(this);
    this.held = null;
    this.accepting = false;

    this.createPandu();
    this.createHud();
    this.crumbs = this.add.particles(0, 0, 'crumb', {
      speed: { min: 80, max: 220 },
      angle: { min: 20, max: 160 },
      gravityY: 600,
      scale: { start: 1 / RES, end: 0.3 / RES },
      lifespan: 800,
      tint: [0x4ccf5a, 0x8be36a, 0xffd02e],
      emitting: false,
    }).setDepth(20);

    this.input.on('pointerdown', this.grab, this);
    this.input.on('pointermove', this.drag, this);
    this.input.on('pointerup', this.release, this);
    this.input.on('pointerupoutside', this.release, this);

    this.startRound(true);
  }

  createPandu() {
    canvasTexture(this, 'crumb', 20, 20, (ctx) => {
      ctx.fillStyle = '#ffffff';
      ctx.arc(10, 10, 10, 0, Math.PI * 2);
      ctx.fill();
    });
    this.pandu = this.add.image(PANDU.x, PANDU.y, 'pandu-idle').setOrigin(0.5, 1);
    this.pandu.setScale(PANDU.height / this.pandu.height);
    this.baseScale = this.pandu.scale;
    this.mouth = new Phaser.Math.Vector2(PANDU.x, PANDU.y - PANDU.height * 0.6);
    this.breathe();
  }

  breathe() {
    this.tweens.killTweensOf(this.pandu);
    this.pandu.setPosition(PANDU.x, PANDU.y).setAngle(0).setScale(this.baseScale);
    this.tweens.add({
      targets: this.pandu, scaleY: this.baseScale * 1.025, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
    });
  }

  createHud() {
    const label = (x, y, size) => this.add.text(x, y, '', {
      fontFamily: FONT, resolution: RES, fontStyle: '800', fontSize: `${size}px`, color: '#ffffff', stroke: '#2b2b3a', strokeThickness: 10,
    }).setOrigin(0.5).setDepth(10);
    this.request = label(WIDTH / 2, 62, 62);
    this.starLabel = label(130, 60, 48);
    this.fedLabel = label(1090, 420, 120);
    this.showStars();
    this.done = bubbleButton(this, 1090, 560, 'Done', () => this.checkAnswer(), { width: 270, tick: true }).setDepth(10).setVisible(false);
    this.saveNote = this.add.text(WIDTH / 2, 695, 'Not saved. Please check the internet.', {
      fontFamily: FONT, resolution: RES, fontStyle: '700', fontSize: '24px', color: '#14532d',
    }).setOrigin(0.5).setDepth(10).setVisible(false);
    textLink(this, 1190, 56, 'Menu', () => this.scene.start('Menu')).setDepth(10);
  }

  showStars() {
    this.starLabel.setText(`★ ${this.progress.stars}`).setColor('#ffd02e');
  }

  setFed(fed) {
    this.fed = fed;
    this.fedLabel.setText(fed === 0 ? '' : String(fed));
    this.done.setVisible(fed > 0);
  }

  pose(name) {
    this.pandu.setTexture(`pandu-${name}`);
  }

  // ---- Round flow ----

  startRound(first = false) {
    this.target = this.nextTarget();
    this.setFed(0);
    this.request.setText(`Feed Pandu ${this.target} banana${this.target === 1 ? '' : 's'}`);
    this.tweens.add({ targets: this.request, scale: { from: 0, to: 1 }, duration: 400, ease: 'Back.easeOut' });
    this.voice.say(...(first ? ['hungry'] : []), `feed${this.target}`);

    // Pandu points at his mouth and rubs his tummy while he asks.
    this.bubble = speechBubble(this, 1000, 220, 'I am hungry!\nPlease feed me!').setDepth(5);
    this.pose('ask');
    this.tweens.add({
      targets: this.pandu, angle: { from: -3, to: 3 }, duration: 260, yoyo: true, repeat: 4, ease: 'Sine.easeInOut',
      onComplete: () => this.pandu.setAngle(0),
    });
    this.time.delayedCall(2600, () => {
      if (!this.held && this.accepting) this.pose('idle');
    });
    this.dropPile();
  }

  dropPile() {
    this.pile?.forEach((banana) => banana.destroy());
    this.pile = PILE_SPOTS.slice(0, PILE_SIZE).map(([dx, dy], i) => {
      const banana = this.add.image(PILE.x + dx, -80, 'banana').setAngle(Phaser.Math.Between(-25, 25)).setDepth(6);
      banana.setScale(BANANA_WIDTH / banana.width);
      banana.home = { x: PILE.x + dx, y: PILE.y + dy };
      this.tweens.add({ targets: banana, y: banana.home.y, duration: 750, delay: i * 80, ease: 'Bounce.easeOut' });
      return banana;
    });
    this.time.delayedCall(750 + PILE_SIZE * 80, () => {
      this.accepting = true;
      this.showHint();
    });
  }

  checkAnswer() {
    if (!this.accepting || this.held) return;
    this.accepting = false;
    this.hideHint();
    this.bubble.destroy();
    this.done.setVisible(false);

    const correct = isCorrect(this.fed, this.target);
    this.progress = recordAttempt(this.progress, this.target, correct);
    this.save(correct);
    if (correct) this.celebrate();
    else this.retry();
  }

  celebrate() {
    this.pose('cheer');
    playCheer(this);
    this.voice.say('yummy', 'go');
    this.showStars();
    this.tweens.add({ targets: this.starLabel, scale: 1.4, duration: 200, yoyo: true, repeat: 1 });
    this.tweens.add({ targets: this.pandu, y: PANDU.y - 50, duration: 220, yoyo: true, repeat: 3, ease: 'Quad.easeOut' });
    this.time.delayedCall(2000, () => this.walkOn());
  }

  walkOn() {
    this.setFed(0);
    this.request.setText('');
    this.walk();
    this.tweens.add({ targets: this.pile, x: `-=${WIDTH}`, duration: 1600, ease: 'Sine.easeInOut' });
    this.background.travel(2600, () => {
      this.stopWalking();
      this.startRound();
    });
  }

  // Pandu walks on the spot while the scenery scrolls past him.
  walk() {
    this.tweens.killTweensOf(this.pandu);
    this.pandu.setPosition(PANDU.x, PANDU.y).setAngle(0);
    let frame = 1;
    const step = () => {
      this.pose(`walk${frame}`);
      this.pandu.setScale(WALK_HEIGHT / this.pandu.height);
      frame = (frame % 4) + 1;
    };
    step();
    this.walkTimer = this.time.addEvent({ delay: WALK_STEP, loop: true, callback: step });
  }

  stopWalking() {
    this.walkTimer.remove();
    this.pose('idle');
    this.breathe();
  }

  retry() {
    this.pose('ask');
    const card = countCard(this, 300, 290, this.target, this.fed).setDepth(12);
    this.bubble = speechBubble(this, 1000, 220, "Let's count again!").setDepth(5);
    const seconds = this.voice.say(
      `wanted${this.target}`, `gave${this.fed}`, this.fed > this.target ? 'tooMany' : 'notEnough', 'again',
    );
    // The card stays until Pandu has finished explaining, then the count
    // starts again from nothing.
    this.time.delayedCall(seconds * 1000 + 400, () => {
      card.destroy();
      this.pose('idle');
      this.setFed(0);
      this.dropPile();
    });
  }

  async save(correct) {
    let failed = false;
    try {
      await this.store.saveAttempt(this.user, this.target, correct);
    } catch (error) {
      console.error('Progress was not saved', error);
      failed = true;
    }
    if (this.scene.isActive()) this.saveNote.setVisible(failed);
  }

  // ---- Dragging ----

  grab(pointer) {
    if (!this.accepting || this.held) return;
    const reach = new Phaser.Geom.Rectangle(PILE.x - 190, PILE.y - 140, 380, 240);
    const banana = this.pile.at(-1);
    if (!banana || !reach.contains(pointer.worldX, pointer.worldY)) return;
    this.pile.pop();
    this.held = banana;
    this.hideHint();
    playPop(this);
    this.tweens.killTweensOf(banana);
    banana.setPosition(pointer.worldX, pointer.worldY).setAngle(0).setDepth(15);
    this.pose('ask');
  }

  drag(pointer) {
    if (!this.held) return;
    // Checks the whole path since the last move, so a quick flick still counts.
    const path = new Phaser.Geom.Line(this.held.x, this.held.y, pointer.worldX, pointer.worldY);
    const mouth = new Phaser.Geom.Circle(this.mouth.x, this.mouth.y, MOUTH_REACH);
    this.held.setPosition(pointer.worldX, pointer.worldY);
    if (Phaser.Geom.Intersects.LineToCircle(path, mouth)) this.eat();
  }

  release() {
    const banana = this.held;
    if (!banana) return;
    this.held = null;
    this.pile.push(banana);
    banana.setDepth(6);
    this.tweens.add({ targets: banana, ...banana.home, duration: 350, ease: 'Back.easeOut' });
    this.pose('idle');
    this.showHintLater();
  }

  eat() {
    this.held.destroy();
    this.held = null;
    this.bubble.destroy();
    this.setFed(this.fed + 1);
    this.voice.say(`count${this.fed}`);
    playMunch(this);
    this.crumbs.explode(16, this.mouth.x, this.mouth.y + 14);
    this.tweens.add({ targets: this.fedLabel, scale: { from: 1.6, to: 1 }, duration: 300, ease: 'Back.easeOut' });

    this.pose('chew');
    this.chewTimer?.remove();
    this.chewTimer = this.time.delayedCall(650, () => {
      if (!this.held && this.accepting) this.pose('idle');
    });
    this.showHintLater();
  }

  // ---- Drag hint ----

  showHint() {
    this.hideHint();
    if (!this.accepting || this.held) return;
    if (this.fed > 0) {
      this.remindDone();
      return;
    }
    this.hint = this.add.image(PILE.x, PILE.y, 'hand').setOrigin(0.4, 0.05).setDepth(16);
    this.hint.setScale(110 / this.hint.height);
    this.tweens.add({
      targets: this.hint, x: this.mouth.x, y: this.mouth.y, duration: 1300, hold: 300, repeat: -1, repeatDelay: 500, ease: 'Sine.easeInOut',
    });
  }

  // Said after a pause at any count, so it never gives the answer away.
  remindDone() {
    this.voice.say('done');
    this.tweens.add({ targets: this.done, scale: 1.12, duration: 250, yoyo: true, repeat: 3, ease: 'Sine.easeInOut' });
  }

  hideHint() {
    this.hintTimer?.remove();
    if (!this.hint) return;
    // The hint's tween repeats forever, so it has to be stopped by hand.
    this.tweens.killTweensOf(this.hint);
    this.hint.destroy();
    this.hint = null;
  }

  showHintLater() {
    this.hintTimer?.remove();
    this.hintTimer = this.time.delayedCall(HINT_DELAY, () => this.showHint());
  }

  update(_time, delta) {
    this.background.update(delta);
  }
}
