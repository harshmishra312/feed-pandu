import Phaser from 'phaser';
import { playPop } from '../audio/sound.js';
import { RES, canvasTexture } from './screen.js';

export const FONT = '"Baloo 2", sans-serif';

// Runs onClick only when the press also started on this item, so a banana drag
// that ends over a button does not press it.
function onPress(item, onClick) {
  let pressed = false;
  item.on('pointerdown', () => { pressed = true; });
  item.on('pointerout', () => { pressed = false; });
  item.on('pointerup', () => {
    if (!pressed) return;
    pressed = false;
    onClick();
  });
  return item;
}

export function bubbleButton(scene, x, y, label, onClick, { width = 340, height = 100, fontSize = 46, tick = false } = {}) {
  const radius = height / 2;
  const art = scene.add.graphics();
  art.fillStyle(0x1f8f3a).fillRoundedRect(-width / 2, -height / 2 + 10, width, height, radius);
  art.fillStyle(0x43d15b).fillRoundedRect(-width / 2, -height / 2, width, height, radius);
  art.fillStyle(0xa4f5a0).fillRoundedRect(-width / 2 + radius * 0.6, -height / 2 + 10, width - radius * 1.2, height * 0.18, height * 0.09);
  if (tick) {
    const left = -width / 2 + 40;
    for (const [color, size] of [[0x1f8f3a, 24], [0xffffff, 14]]) {
      art.lineStyle(size, color).beginPath().moveTo(left, 4).lineTo(left + 20, 24).lineTo(left + 56, -20).strokePath();
      art.fillStyle(color).fillCircle(left, 4, size / 2).fillCircle(left + 20, 24, size / 2).fillCircle(left + 56, -20, size / 2);
    }
  }
  const text = scene.add.text(tick ? 38 : 0, 2, label, {
    fontFamily: FONT, resolution: RES, fontStyle: '800', fontSize: `${fontSize}px`, color: '#ffffff', stroke: '#1f8f3a', strokeThickness: 8,
  }).setOrigin(0.5);

  const button = scene.add.container(x, y, [art, text]).setSize(width, height + 10);
  button.setInteractive({ useHandCursor: true });
  button.on('pointerdown', () => scene.tweens.add({ targets: button, scale: 0.92, duration: 70 }));
  button.on('pointerout', () => scene.tweens.add({ targets: button, scale: 1, duration: 120 }));
  onPress(button, () => {
    playPop(scene);
    scene.tweens.add({ targets: button, scale: 1, duration: 260, ease: 'Back.easeOut' });
    onClick();
  });
  return button;
}

// Small text link, for choices a child should not be drawn to.
export function textLink(scene, x, y, label, onClick) {
  const link = scene.add.text(x, y, label, {
    fontFamily: FONT, resolution: RES, fontStyle: '700', fontSize: '28px', color: '#14532d',
    backgroundColor: '#ffffffcc', padding: { x: 18, y: 8 },
  }).setOrigin(0.5).setInteractive({ useHandCursor: true });
  return onPress(link, onClick);
}

const TITLE_COLORS = ['#ff5d5d', '#ff9f2e', '#ffd02e', '#4ccf5a'];

// "Feed Pandu" in big bouncing letters, each with blinking eyes.
export function bubblyTitle(scene, x, y, words = 'Feed Pandu') {
  const letters = [...words].map((char, i) => ({
    char,
    text: char === ' ' ? null : scene.add.text(0, 0, char, {
      fontFamily: FONT, resolution: RES, fontStyle: '800', fontSize: '170px', color: TITLE_COLORS[i % TITLE_COLORS.length],
      stroke: '#ffffff', strokeThickness: 26, padding: { x: 4, y: 10 },
    }).setOrigin(0.5),
  }));
  const advance = ({ text }) => (text ? text.width - 30 : 46);
  let cursor = x - letters.reduce((sum, letter) => sum + advance(letter), 0) / 2;

  letters.forEach((letter, i) => {
    const step = advance(letter);
    if (letter.text) {
      const eyes = [-17, 17].flatMap((dx) => [
        scene.add.circle(dx, -8, 16, 0xffffff).setStrokeStyle(4, 0x2b2b3a),
        scene.add.circle(dx + 2, -5, 7, 0x2b2b3a),
      ]);
      const face = scene.add.container(0, 0, eyes);
      const holder = scene.add.container(cursor + step / 2, y, [letter.text, face]);
      scene.tweens.add({
        targets: holder, y: y - 16, angle: i % 2 ? 3 : -3,
        duration: 900, delay: i * 90, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
      });
      scene.tweens.add({
        targets: face, scaleY: 0.1, duration: 80, yoyo: true, repeat: -1,
        delay: 900 + i * 260, repeatDelay: 2600,
      });
    }
    cursor += step;
  });
}

export function fallingLeaves(scene) {
  canvasTexture(scene, 'leaf', 44, 20, (ctx) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.quadraticCurveTo(22, -8, 44, 10);
    ctx.quadraticCurveTo(22, 28, 0, 10);
    ctx.fill();
  });
  return scene.add.particles(0, -30, 'leaf', {
    x: { min: 0, max: 1380 },
    lifespan: 9000,
    speedY: { min: 70, max: 120 },
    speedX: { min: -50, max: 10 },
    rotate: { start: 0, end: 420 },
    scale: { min: 0.6 / RES, max: 1.1 / RES },
    tint: [0x3fbf4a, 0x79c93a, 0xffd02e],
    frequency: 420,
    advance: 7000,
  });
}

// Speech bubble whose tail points down towards Pandu.
export function speechBubble(scene, x, y, message) {
  const text = scene.add.text(0, 0, message, {
    fontFamily: FONT, resolution: RES, fontStyle: '700', fontSize: '36px', color: '#2b2b3a', align: 'center',
  }).setOrigin(0.5);
  const w = text.width + 60;
  const h = text.height + 34;
  const art = scene.add.graphics();
  art.fillStyle(0xffffff).lineStyle(6, 0x2b2b3a);
  art.fillRoundedRect(-w / 2, -h / 2, w, h, 30).strokeRoundedRect(-w / 2, -h / 2, w, h, 30);
  art.fillTriangle(-w / 2 + 40, h / 2 - 4, -w / 2 + 90, h / 2 - 4, -w / 2 + 20, h / 2 + 40);
  art.lineBetween(-w / 2 + 40, h / 2, -w / 2 + 20, h / 2 + 40);
  art.lineBetween(-w / 2 + 20, h / 2 + 40, -w / 2 + 90, h / 2);
  const bubble = scene.add.container(x, y, [art, text]).setScale(0);
  scene.tweens.add({ targets: bubble, scale: 1, duration: 320, ease: 'Back.easeOut' });
  return bubble;
}

// Shows a wrong answer side by side: what Pandu wanted and what he was given.
// Extra bananas turn red and missing ones are faint.
export function countCard(scene, x, y, wanted, gave) {
  const write = (dx, dy, message, size, color) => scene.add.text(dx, dy, message, {
    fontFamily: FONT, resolution: RES, fontStyle: '800', fontSize: `${size}px`, color,
  }).setOrigin(0, 0.5);
  const art = scene.add.graphics();
  art.fillStyle(0xffffff).lineStyle(6, 0x2b2b3a);
  art.fillRoundedRect(-260, -165, 520, 330, 30).strokeRoundedRect(-260, -165, 520, 330, 30);
  const title = write(0, -125, gave > wanted ? 'Too many!' : 'Not enough!', 44, '#d9482b').setOrigin(0.5);

  const row = (top, label, total, slots) => [
    write(-230, top, label, 28, '#2b2b3a'),
    write(-230, top + 50, String(total), 60, '#1f8f3a'),
    ...Array.from({ length: slots }, (_, i) => {
      const banana = scene.add.image(-160 + i * 50, top + 48, 'banana');
      banana.setScale(50 / banana.width);
      if (i >= total) banana.setAlpha(0.22);
      else if (i >= wanted) banana.setTint(0xff6b5d);
      return banana;
    }),
  ];
  const card = scene.add.container(x, y, [
    art, title,
    ...row(-75, 'Pandu wanted', wanted, wanted),
    ...row(50, 'You gave', gave, Math.max(wanted, gave)),
  ]).setScale(0);
  scene.tweens.add({ targets: card, scale: 1, duration: 320, ease: 'Back.easeOut' });
  return card;
}
