// Three-layer parallax backdrop: clouds, tall mountains, bamboo forest.
// Everything is drawn in code with flat colours, so a new look only needs a
// different palette and a new mountain order, not new image files.

import Phaser from 'phaser';

export const WIDTH = 1280;
export const HEIGHT = 720;
export const GROUND_Y = 585;

const SKY = '#8fe3ff';

const MOUNTAIN_PALETTES = [
  { rock: '#5cc7b2', top: '#35a88f' },
  { rock: '#7fb8ea', top: '#5596d6' },
  { rock: '#c7a98b', top: '#8fbf6a' },
  { rock: '#a9a5ea', top: '#8481d6' },
];

const FOREST_PALETTES = [
  { far: '#86dd6b', farNode: '#5fc24b', stalk: '#3fbf4a', node: '#259a37', leaf: '#23a544', ground: '#a5ec62', edge: '#6fce3c' },
  { far: '#a3e26a', farNode: '#7ec747', stalk: '#79c93a', node: '#52a324', leaf: '#4fae2e', ground: '#c9f06c', edge: '#97d441' },
  { far: '#c3d96a', farNode: '#9cbb48', stalk: '#b5a645', node: '#8d8230', leaf: '#5fae35', ground: '#d3e673', edge: '#a9cc4c' },
  { far: '#74dcab', farNode: '#4cc08a', stalk: '#22b285', node: '#118a66', leaf: '#159a6c', ground: '#8deaa0', edge: '#55cc7c' },
];

// Width, height and lean of the four mountains.
const MOUNTAINS = [
  { w: 210, h: 430, lean: 12 },
  { w: 270, h: 340, lean: -14 },
  { w: 180, h: 480, lean: -8 },
  { w: 300, h: 390, lean: 16 },
];

function canvasTexture(scene, key, w, h, draw) {
  if (scene.textures.exists(key)) return key;
  const texture = scene.textures.createCanvas(key, w, h);
  draw(texture.getContext());
  texture.refresh();
  return key;
}

function cloudTexture(scene) {
  return canvasTexture(scene, 'cloud', 260, 120, (ctx) => {
    ctx.fillStyle = '#ffffff';
    for (const [x, y, r] of [[60, 78, 38], [110, 52, 48], [165, 62, 44], [208, 82, 32]]) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.roundRect(28, 76, 208, 40, 20);
    ctx.fill();
  });
}

function mountainTexture(scene, shape, palette) {
  const { w, h, lean } = MOUNTAINS[shape];
  return canvasTexture(scene, `mountain-${shape}-${palette}`, w, h, (ctx) => {
    const { rock, top } = MOUNTAIN_PALETTES[palette];
    const mid = w / 2 + lean;
    const outline = new Path2D();
    outline.moveTo(0, h);
    outline.bezierCurveTo(w * 0.16, h * 0.75, w * 0.1, h * 0.3, mid - w * 0.22, h * 0.1);
    outline.bezierCurveTo(mid - w * 0.12, -4, mid + w * 0.12, -4, mid + w * 0.22, h * 0.12);
    outline.bezierCurveTo(w * 0.9, h * 0.34, w * 0.82, h * 0.76, w, h);
    outline.closePath();
    ctx.fillStyle = rock;
    ctx.fill(outline);

    // Leafy cap with a scalloped lower edge.
    ctx.save();
    ctx.clip(outline);
    ctx.fillStyle = top;
    ctx.fillRect(0, 0, w, h * 0.17);
    for (let x = 0; x <= w; x += 34) {
      ctx.beginPath();
      ctx.arc(x, h * 0.17, 22, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  });
}

function drawLeaf(ctx, x, y, length, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length / 2, -length * 0.24, length, 0);
  ctx.quadraticCurveTo(length / 2, length * 0.24, 0, 0);
  ctx.fill();
  ctx.restore();
}

function drawStalk(ctx, random, { x, width, top, bottom, stalk, node, leaf, leafSize }) {
  ctx.fillStyle = stalk;
  ctx.beginPath();
  ctx.roundRect(x - width / 2, top, width, bottom - top, width / 3);
  ctx.fill();
  const gap = width * 3.4;
  let side = random.frac() < 0.5 ? -1 : 1;
  for (let y = top + gap; y < bottom - gap / 2; y += gap) {
    ctx.fillStyle = node;
    ctx.beginPath();
    ctx.roundRect(x - width * 0.62, y - width * 0.1, width * 1.24, width * 0.2, width * 0.1);
    ctx.fill();
    if (random.frac() < 0.62) {
      ctx.fillStyle = leaf;
      for (const spread of [-0.5, 0, 0.5]) {
        const angle = side > 0 ? spread : Math.PI + spread;
        drawLeaf(ctx, x + side * width * 0.4, y, leafSize, angle);
      }
      side = -side;
    }
  }
}

function farForestTexture(scene, palette) {
  return canvasTexture(scene, `forest-far-${palette}`, WIDTH, HEIGHT, (ctx) => {
    const p = FOREST_PALETTES[palette];
    const random = new Phaser.Math.RandomDataGenerator([`far-${palette}`]);
    for (let x = 24; x < WIDTH; x += 62) {
      drawStalk(ctx, random, {
        x: x + random.between(-14, 14),
        width: 15,
        top: random.between(170, 330),
        bottom: GROUND_Y + 20,
        stalk: p.far,
        node: p.farNode,
        leaf: p.farNode,
        leafSize: 40,
      });
    }
  });
}

function nearForestTexture(scene, palette) {
  return canvasTexture(scene, `forest-near-${palette}`, WIDTH, HEIGHT, (ctx) => {
    const p = FOREST_PALETTES[palette];
    const random = new Phaser.Math.RandomDataGenerator([`near-${palette}`]);
    ctx.fillStyle = p.edge;
    ctx.fillRect(0, GROUND_Y - 14, WIDTH, HEIGHT);
    for (let x = 0; x < WIDTH; x += 32) {
      ctx.beginPath();
      ctx.arc(x + 16, GROUND_Y - 12, 18, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = p.ground;
    ctx.fillRect(0, GROUND_Y + 8, WIDTH, HEIGHT);
    // Thick stalks frame the sides and leave the play area clear.
    for (const x of [14, 78, 1204, 1268]) {
      drawStalk(ctx, random, {
        x, width: 38, top: -60, bottom: GROUND_Y + 26,
        stalk: p.stalk, node: p.node, leaf: p.leaf, leafSize: 78,
      });
    }
  });
}

export class Background {
  // The menu passes a fixed look; the game leaves it out and gets a random one.
  constructor(scene, look = null) {
    this.scene = scene;
    this.look = null;
    scene.add.rectangle(0, 0, WIDTH, HEIGHT, Phaser.Display.Color.HexStringToColor(SKY).color)
      .setOrigin(0).setDepth(-50);
    this.clouds = [[120, 110, 0.9], [520, 70, 0.7], [860, 150, 1], [1220, 90, 0.8]].map(([x, y, scale]) =>
      scene.add.image(x, y, cloudTexture(scene)).setScale(scale).setDepth(-40));
    this.layers = this.buildLayers(0, look);
  }

  // Picks a palette pair and mountain order that differ from the current look.
  buildLayers(offsetX, fixedLook = null) {
    const pick = (total, current) =>
      Phaser.Utils.Array.GetRandom([...Array(total).keys()].filter((i) => i !== current));
    const look = fixedLook ?? {
      mountain: pick(MOUNTAIN_PALETTES.length, this.look?.mountain),
      forest: pick(FOREST_PALETTES.length, this.look?.forest),
      order: Phaser.Utils.Array.Shuffle([0, 1, 2, 3]),
    };
    this.look = look;

    const { scene } = this;
    const mountains = scene.add.container(offsetX, 0).setDepth(-30);
    look.order.forEach((shape, slot) => {
      const x = 170 + slot * 315 + Phaser.Math.Between(-30, 30);
      mountains.add(scene.add.image(x, GROUND_Y + 10, mountainTexture(scene, shape, look.mountain)).setOrigin(0.5, 1));
    });
    const far = scene.add.container(offsetX, 0, [
      scene.add.image(0, 0, farForestTexture(scene, look.forest)).setOrigin(0),
    ]).setDepth(-20);
    const near = scene.add.container(offsetX, 0, [
      scene.add.image(0, 0, nearForestTexture(scene, look.forest)).setOrigin(0),
    ]).setDepth(-10);
    return { mountains, far, near };
  }

  // Scrolls to a new look. Nearer layers move faster, which gives the depth.
  travel(duration, onComplete) {
    const old = this.layers;
    this.layers = this.buildLayers(WIDTH);
    const speeds = { near: 0.7, far: 0.85, mountains: 1 };
    for (const [name, share] of Object.entries(speeds)) {
      this.scene.tweens.add({
        targets: [old[name], this.layers[name]],
        x: `-=${WIDTH}`,
        duration: duration * share,
        ease: 'Sine.easeInOut',
        onComplete: () => {
          old[name].destroy();
          if (share === 1) onComplete();
        },
      });
    }
  }

  update(delta) {
    for (const cloud of this.clouds) {
      cloud.x += delta * 0.012;
      if (cloud.x > WIDTH + 150) cloud.x = -150;
    }
  }
}
