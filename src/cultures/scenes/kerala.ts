/**
 * Kerala: a contemporary study of a Theyyam performer's towering headdress, painted in the
 * ochre, red, green, white and black of Kerala mural painting, between two nilavilakku lamps.
 * Theyyam is a living ritual art, so the figure is treated with dignity and kept free of gags.
 */
import {
  capBaseline,
  circle,
  type Ctx,
  ellipse,
  fitFont,
  line,
  outBack,
  outCubic,
  polygon,
  span,
  tag,
  TAU,
} from "../kit";
import type { Frame, Scene } from "../types";

const RED = "#8e1b12";
const VERMILION = "#d9361c";
const OCHRE = "#e8a11c";
const GOLD = "#f6c644";
const GREEN = "#1f6b43";
const LEAF = "#b9c73a";
const BLACK = "#160b09";
const WHITE = "#fbf3df";

/** A ring of pointed petals, outlined like mural line work. */
function petals(
  ctx: Ctx,
  radius: number,
  length: number,
  count: number,
  fill: string,
  turn: number,
) {
  ctx.save();
  ctx.rotate(turn);
  const half = (Math.PI * radius) / count;
  for (let i = 0; i < count; i++) {
    ctx.rotate(TAU / count);
    ctx.beginPath();
    ctx.moveTo(-half, -radius);
    ctx.quadraticCurveTo(-half * 0.9, -radius - length * 0.65, 0, -radius - length);
    ctx.quadraticCurveTo(half * 0.9, -radius - length * 0.65, half, -radius);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = BLACK;
    ctx.lineWidth = 5;
    ctx.stroke();
    circle(ctx, 0, -radius - length * 0.36, Math.min(half, length) * 0.2, WHITE);
  }
  ctx.restore();
}

function beads(ctx: Ctx, radius: number, count: number, size: number, fill: string, turn = 0) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * TAU + turn;
    circle(ctx, Math.cos(a) * radius, Math.sin(a) * radius, size, fill);
  }
}

function disc(ctx: Ctx, x: number, y: number, r: number, fill: string) {
  circle(ctx, x, y, r + 5, BLACK);
  circle(ctx, x, y, r, fill);
}

/** The painted field behind the figure; rings bloom outward one after another. */
function mandala(ctx: Ctx, cy: number, reach: number, t: number) {
  ctx.save();
  ctx.translate(0, cy);
  const fills = [OCHRE, GREEN, VERMILION, GOLD, GREEN, OCHRE, VERMILION];
  for (let i = fills.length - 1; i >= 0; i--) {
    const k = outCubic(span(t, i * 0.04, 0.34));
    if (k <= 0) continue;
    const radius = ((i + 1) / fills.length) * reach * k;
    const turn = t * (i % 2 ? 0.35 : -0.35) + i * 0.2;
    petals(ctx, radius, reach * 0.11 * k, 14 + i * 4, fills[i], turn);
    circle(ctx, 0, 0, radius + 2, i % 2 ? RED : "#a92414");
    beads(ctx, radius - 16, 30 + i * 10, 5, i % 2 ? GOLD : WHITE, -turn);
  }
  ctx.restore();
}

function border(ctx: Ctx, w: number, y: number, dir: number, offset: number) {
  ctx.fillStyle = BLACK;
  ctx.fillRect(-w / 2, y - 38, w, 76);
  ctx.fillStyle = GOLD;
  ctx.fillRect(-w / 2, y - 38, w, 7);
  ctx.fillRect(-w / 2, y + 31, w, 7);
  const step = 66;
  for (let x = -w / 2 - step + (offset % step); x < w / 2 + step; x += step) {
    polygon(
      ctx,
      [
        [x, y + 24 * dir],
        [x + step / 2, y - 24 * dir],
        [x + step, y + 24 * dir],
      ],
      VERMILION,
    );
    circle(ctx, x + step / 2, y + 6 * dir, 8, WHITE);
    circle(ctx, x, y - 12 * dir, 6, LEAF);
  }
}

function lamp(ctx: Ctx, t: number, phase: number) {
  const flame = 1 + Math.sin(t * 21 + phase) * 0.14;
  const glow = ctx.createRadialGradient(0, -330, 6, 0, -330, 130);
  glow.addColorStop(0, "rgba(255,214,90,0.85)");
  glow.addColorStop(1, "rgba(255,150,30,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(-130, -460, 260, 260);

  const brass = "#e3a82c";
  ellipse(ctx, 0, 0, 92, 24, BLACK);
  ellipse(ctx, 0, -6, 84, 19, brass);
  polygon(
    ctx,
    [
      [-62, -10],
      [-16, -70],
      [16, -70],
      [62, -10],
    ],
    brass,
  );
  ctx.fillStyle = brass;
  ctx.fillRect(-12, -250, 24, 190);
  for (const [y, r] of [
    [-84, 30],
    [-128, 20],
    [-176, 26],
    [-224, 18],
  ]) {
    ellipse(ctx, 0, y, r + 5, 15, BLACK);
    ellipse(ctx, 0, y, r, 10, GOLD);
  }
  ellipse(ctx, 0, -262, 80, 24, BLACK);
  ellipse(ctx, 0, -266, 72, 17, brass);
  ellipse(ctx, 0, -270, 52, 9, RED);
  ctx.save();
  ctx.translate(0, -278);
  ctx.scale(flame, flame * 1.05);
  for (const [scale, color] of [
    [1, VERMILION],
    [0.72, GOLD],
    [0.4, WHITE],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(0, -92 * scale);
    ctx.bezierCurveTo(30 * scale, -44 * scale, 34 * scale, 0, 0, 4);
    ctx.bezierCurveTo(-34 * scale, 0, -30 * scale, -44 * scale, 0, -92 * scale);
    ctx.fillStyle = color;
    ctx.fill();
  }
  ctx.restore();
}

function palm(ctx: Ctx, dir: number, t: number) {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-dir * 40, -230, dir * 30, -440);
  ctx.strokeStyle = BLACK;
  ctx.lineWidth = 30;
  ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.62 + Math.sin(t * 3 + i) * 0.05;
    const ex = dir * 30 + Math.cos(a) * 210;
    const ey = -440 + Math.sin(a) * 150 + Math.abs(i - 3) * 26;
    ctx.beginPath();
    ctx.moveTo(dir * 30, -440);
    ctx.quadraticCurveTo((dir * 30 + ex) / 2, ey - 90, ex, ey);
    ctx.quadraticCurveTo((dir * 30 + ex) / 2, ey - 24, dir * 30, -440);
    ctx.fillStyle = GREEN;
    ctx.fill();
    ctx.strokeStyle = BLACK;
    ctx.lineWidth = 5;
    ctx.stroke();
  }
}

/** Tender palm leaf fringe, in tapered strips. */
function fringe(ctx: Ctx, y: number, half: number, length: number, count: number, t: number) {
  for (let i = 0; i <= count; i++) {
    const k = i / count - 0.5;
    const x = k * half * 2;
    const sway = Math.sin(t * 8 + i * 0.7) * 10 + k * length * 0.7;
    polygon(
      ctx,
      [
        [x - 11, y],
        [x + 11, y],
        [x + sway, y + length],
      ],
      i % 2 ? LEAF : GOLD,
    );
    line(
      ctx,
      [
        [x, y],
        [x + sway, y + length],
      ],
      GREEN,
      3,
    );
  }
}

function face(ctx: Ctx, t: number) {
  ellipse(ctx, 0, 0, 88, 104, BLACK);
  ellipse(ctx, 0, 0, 80, 96, "#ee5a1d");
  // White and black painted fields around the eyes.
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    const mask = new Path2D("M 6 -22 C 30 -62 82 -52 94 -34 C 76 -2 40 16 8 -2 Z");
    ctx.fillStyle = BLACK;
    ctx.fill(mask);
    ctx.strokeStyle = WHITE;
    ctx.lineWidth = 4;
    ctx.stroke(mask);
    const eye = new Path2D("M 16 -18 C 30 -38 58 -36 70 -24 C 54 -4 30 -4 16 -18 Z");
    ctx.fillStyle = WHITE;
    ctx.fill(eye);
    circle(ctx, 42 + Math.sin(t * 5) * 4, -21, 9, BLACK);
    line(
      ctx,
      [
        [10, -48],
        [34, -64],
        [70, -58],
      ],
      BLACK,
      9,
    );
    // Curling motifs on the cheeks.
    ctx.strokeStyle = BLACK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(46, 34, 20, -0.4, Math.PI * 1.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(46, 34, 9, 0.6, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 5; i++) circle(ctx, 16 + i * 13, 64 - i * i * 1.6, 4, WHITE);
    ctx.restore();
  }
  polygon(
    ctx,
    [
      [0, -92],
      [11, -58],
      [0, -30],
      [-11, -58],
    ],
    GOLD,
  );
  circle(ctx, 0, -60, 6, BLACK);
  line(
    ctx,
    [
      [-9, -14],
      [-14, 22],
      [0, 30],
      [14, 22],
      [9, -14],
    ],
    BLACK,
    5,
  );
  const mouth = new Path2D(
    "M -34 54 C -14 40 -6 52 0 50 C 6 52 14 40 34 54 C 18 78 -18 78 -34 54 Z",
  );
  ctx.fillStyle = RED;
  ctx.fill(mouth);
  ctx.strokeStyle = WHITE;
  ctx.lineWidth = 4;
  ctx.stroke(mouth);
}

/** The performer. Origin is the middle of the face. */
function performer(ctx: Ctx, t: number, bloom: number) {
  // Headdress: a great painted disc rising behind the head.
  ctx.save();
  ctx.translate(0, -62);
  ctx.scale(bloom, bloom);
  petals(ctx, 268, 62, 30, WHITE, t * 0.4);
  petals(ctx, 252, 44, 30, VERMILION, t * 0.4 + 0.1);
  disc(ctx, 0, 0, 258, BLACK);
  disc(ctx, 0, 0, 240, VERMILION);
  petals(ctx, 188, 40, 24, GOLD, -t * 0.5);
  disc(ctx, 0, 0, 192, GREEN);
  beads(ctx, 214, 40, 8, WHITE, -t * 0.5);
  disc(ctx, 0, 0, 160, GOLD);
  beads(ctx, 176, 16, 11, "#dfe7ea", t * 0.6);
  petals(ctx, 108, 34, 18, VERMILION, t * 0.6);
  disc(ctx, 0, 0, 114, RED);
  beads(ctx, 138, 30, 6, BLACK);
  ctx.restore();

  // Arms with bangles, holding bunches of leaves.
  for (const side of [-1, 1]) {
    const lift = Math.sin(t * 7 + side) * 16;
    const elbow: [number, number] = [side * 210, 190 - lift * 0.4];
    const hand: [number, number] = [side * 300, 96 - lift];
    line(ctx, [[side * 90, 140], elbow, hand], BLACK, 52);
    line(ctx, [[side * 90, 140], elbow, hand], "#c8641f", 38);
    for (const k of [0.45, 0.62, 0.79]) {
      const x = elbow[0] + (hand[0] - elbow[0]) * k;
      const y = elbow[1] + (hand[1] - elbow[1]) * k;
      disc(ctx, x, y, 17, k === 0.62 ? WHITE : GOLD);
    }
    for (let i = -2; i <= 2; i++) {
      const a = -Math.PI / 2 + i * 0.4 + side * 0.5;
      polygon(
        ctx,
        [
          [hand[0] - 9, hand[1]],
          [hand[0] + 9, hand[1]],
          [hand[0] + Math.cos(a) * 112, hand[1] + Math.sin(a) * 112],
        ],
        i % 2 ? GOLD : LEAF,
      );
    }
    disc(ctx, hand[0], hand[1], 20, "#c8641f");
  }

  // Body, layered ornaments and the great skirt.
  polygon(
    ctx,
    [
      [-118, 96],
      [118, 96],
      [92, 250],
      [-92, 250],
    ],
    BLACK,
  );
  polygon(
    ctx,
    [
      [-106, 104],
      [106, 104],
      [84, 244],
      [-84, 244],
    ],
    VERMILION,
  );
  for (let row = 0; row < 3; row++) {
    const n = 7 + row * 2;
    for (let i = 0; i < n; i++) {
      const a = 0.2 + (i / (n - 1)) * (Math.PI - 0.4);
      const r = 56 + row * 36;
      disc(ctx, Math.cos(a) * r * 1.18, 74 + Math.sin(a) * r, 10 - row, row === 1 ? WHITE : GOLD);
    }
  }
  for (const side of [-1, 1]) {
    line(
      ctx,
      [
        [side * 80, 420],
        [side * 96, 520],
      ],
      BLACK,
      52,
    );
    line(
      ctx,
      [
        [side * 80, 420],
        [side * 96, 520],
      ],
      "#c8641f",
      36,
    );
    for (let i = 0; i < 3; i++)
      disc(ctx, side * 96 + (i - 1) * 24, 506, 13, i === 1 ? WHITE : GOLD);
    ellipse(ctx, side * 112, 540, 44, 17, BLACK);
  }

  const skirt = new Path2D(
    "M -96 244 C -150 280 -300 330 -318 400 L 318 400 C 300 330 150 280 96 244 Z",
  );
  ctx.fillStyle = RED;
  ctx.fill(skirt);
  ctx.strokeStyle = BLACK;
  ctx.lineWidth = 8;
  ctx.stroke(skirt);
  for (let i = -5; i <= 5; i++) {
    line(
      ctx,
      [
        [i * 16, 262],
        [i * 56, 394],
      ],
      i % 2 ? WHITE : GOLD,
      9,
    );
  }
  ctx.fillStyle = BLACK;
  ctx.fillRect(-112, 232, 224, 34);
  for (let x = -92; x <= 92; x += 31) disc(ctx, x, 249, 9, GOLD);
  fringe(ctx, 266, 150, 80, 12, t);
  fringe(ctx, 398, 312, 86, 24, t + 0.3);

  // Ear ornaments and the face last, over the collar.
  for (const side of [-1, 1]) {
    disc(ctx, side * 118, 26, 38, GOLD);
    disc(ctx, side * 118, 26, 22, VERMILION);
    circle(ctx, side * 118, 26, 9, WHITE);
    fringe(ctx, 62, 0.1, 62, 1, t);
  }
  face(ctx, t);
  // Brow band joining face and headdress.
  ctx.fillStyle = BLACK;
  ctx.beginPath();
  ctx.roundRect(-112, -128, 224, 40, 18);
  ctx.fill();
  for (let x = -88; x <= 88; x += 29) disc(ctx, x, -108, 9, x % 2 ? WHITE : GOLD);
}

function draw(frame: Frame) {
  const { ctx, w, h, t, portrait, fonts } = frame;
  ctx.fillStyle = RED;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  mandala(ctx, portrait ? -h * 0.08 : -40, Math.hypot(w, h) * 0.56, t);

  const rise = outBack(span(t, 0.06, 0.38));
  if (portrait) {
    const scale = Math.min(0.9, (h - 380) / 1150);
    ctx.save();
    ctx.translate(0, -h * 0.07 + (1 - rise) * 300);
    ctx.scale(scale, scale);
    performer(ctx, t, rise);
    ctx.restore();
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * (w / 2 - 92), h / 2 - 150 + (1 - rise) * 240);
      ctx.scale(0.72, 0.72);
      lamp(ctx, t, side);
      ctx.restore();
    }
  } else {
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * (w / 2 - 90), h / 2 - 20);
      palm(ctx, -side, t);
      ctx.restore();
      ctx.save();
      ctx.translate(side * 470, h / 2 - 110 + (1 - rise) * 240);
      ctx.scale(1.06, 1.06);
      lamp(ctx, t, side);
      ctx.restore();
    }
    ctx.save();
    ctx.translate(0, -62 + (1 - rise) * 300);
    ctx.scale(0.76, 0.76);
    performer(ctx, t, rise);
    ctx.restore();
  }

  border(ctx, w, -h / 2 + 38, 1, t * 90);
  border(ctx, w, h / 2 - 38, -1, -t * 90);

  const slide = (1 - outCubic(span(t, 0.14, 0.3))) * 500;
  const place = portrait
    ? { x: 0, y: h / 2 - 200 + slide, width: 300, size: 190 }
    : { x: -w / 2 + 250 - slide, y: -h / 2 + 200, width: 360, size: 190 };
  ctx.save();
  ctx.textAlign = "center";
  const size = fitFont(ctx, "ROOTS", fonts.display, 400, place.width, place.size);
  ctx.lineJoin = "round";
  const baseline = capBaseline(ctx, "ROOTS", place.y);
  ctx.strokeStyle = BLACK;
  ctx.lineWidth = 26;
  ctx.strokeText("ROOTS", place.x, baseline);
  ctx.fillStyle = VERMILION;
  ctx.fillText("ROOTS", place.x + 8, baseline + 8);
  ctx.fillStyle = GOLD;
  ctx.fillText("ROOTS", place.x, baseline);
  ctx.restore();
  tag(ctx, "KERALA", fonts.body, place.x, place.y + size * 0.7, WHITE, BLACK);
}

export const kerala: Scene = { enter: "brush", poster: 0.9, draw };
