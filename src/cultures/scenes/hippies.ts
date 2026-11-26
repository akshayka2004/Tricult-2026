/** 1960s and 70s psychedelic poster: turning rays, liquid hills, warped lettering. */
import { mulberry } from "@/lib/random";
import { PALETTE } from "@/lib/palette";
import { drawFigure, type Look, standing } from "../figure";
import { circle, type Ctx, fitFont, line, outBack, radialPath, span, TAU } from "../kit";
import type { Frame, Scene } from "../types";

const GOLD = "#ffc21a";
const PLUM = "#3a0f6b";

function flower(
  ctx: Ctx,
  x: number,
  y: number,
  r: number,
  turn: number,
  petal: string,
  heart: string,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  for (let i = 0; i < 8; i++) {
    ctx.rotate(TAU / 8);
    ctx.beginPath();
    ctx.ellipse(r * 0.62, 0, r * 0.52, r * 0.27, 0, 0, TAU);
    ctx.fillStyle = petal;
    ctx.fill();
    ctx.strokeStyle = PLUM;
    ctx.lineWidth = r * 0.07;
    ctx.stroke();
  }
  circle(ctx, 0, 0, r * 0.36, PLUM);
  circle(ctx, 0, 0, r * 0.25, heart);
  ctx.restore();
}

function backdrop({ ctx, w, h, t, portrait }: Frame) {
  const cy = portrait ? -h * 0.04 : 20;
  const reach = Math.hypot(w, h);
  ctx.fillStyle = PALETTE.orange;
  ctx.fillRect(-w / 2, -h / 2, w, h);

  // Rays that bend as they leave the centre.
  const rays = 20;
  ctx.fillStyle = PALETTE.pink;
  for (let i = 0; i < rays; i++) {
    const base = (i / rays) * TAU + t * 0.9;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    for (const edge of [0, 1]) {
      for (let s = 0; s <= 10; s++) {
        const k = edge === 0 ? s / 10 : 1 - s / 10;
        const a = base + edge * (TAU / rays / 2) + Math.sin(k * 5 - t * 5) * 0.16 * k;
        ctx.lineTo(Math.cos(a) * reach * k, cy + Math.sin(a) * reach * k);
      }
    }
    ctx.fill();
  }

  const rings = [PLUM, GOLD, PALETTE.orange, PALETTE.acid, PALETTE.pink];
  const base = portrait ? 330 : 400;
  rings.forEach((color, i) => {
    const grow = outBack(span(t, i * 0.045, 0.4));
    const path = new Path2D();
    radialPath(
      path,
      0,
      cy,
      (a) => (base - i * 52) * grow * (1 + 0.075 * Math.sin(a * 9 + t * (i % 2 ? 7 : -7))),
      120,
    );
    ctx.fillStyle = color;
    ctx.fill(path);
  });
}

function hills({ ctx, w, h, t }: Frame, floor: number) {
  [PLUM, PALETTE.pink, GOLD, PALETTE.purple].forEach((color, band) => {
    const base = floor + band * 62;
    ctx.beginPath();
    ctx.moveTo(-w / 2, h / 2);
    for (let x = -w / 2; x <= w / 2 + 20; x += 20) {
      ctx.lineTo(x, base + Math.sin(x * 0.011 + t * (3 + band) + band * 1.7) * 28);
    }
    ctx.lineTo(w / 2, h / 2);
    ctx.fillStyle = color;
    ctx.fill();
  });
}

function peaceSign(ctx: Ctx, x: number, y: number, r: number) {
  circle(ctx, x, y, r + 8, PLUM);
  circle(ctx, x, y, r, PALETTE.cream);
  line(
    ctx,
    [
      [x, y - r],
      [x, y + r],
    ],
    PLUM,
    r * 0.2,
  );
  line(
    ctx,
    [
      [x, y],
      [x - r * 0.7, y + r * 0.7],
    ],
    PLUM,
    r * 0.2,
  );
  line(
    ctx,
    [
      [x, y],
      [x + r * 0.7, y + r * 0.7],
    ],
    PLUM,
    r * 0.2,
  );
}

function dreamer(ctx: Ctx, t: number) {
  const sway = Math.sin(t * 7);
  const look: Look = {
    skin: "#c9784c",
    top: PALETTE.acid,
    bottom: PALETTE.cobalt,
    shoes: PALETTE.pink,
    hair: "#5a1a2e",
    hairStyle: "long",
    sleeves: "short",
    legs: "flare",
    facing: 1,
    face: PLUM,
    outline: PLUM,
    outlineWidth: 6,
  };
  const pose = standing({
    head: [sway * 14, -216],
    neck: [sway * 8, -166],
    hip: [-sway * 14, 0],
    shoulderL: [-42 + sway * 8, -140],
    elbowL: [-110, -112],
    handL: [-150, -190 - sway * 18],
    shoulderR: [42 + sway * 8, -140],
    elbowR: [112, -150],
    handR: [128, -246 + sway * 14],
    kneeL: [-40 - sway * 6, 115],
    footL: [-62, 232],
    kneeR: [34 - sway * 6, 112],
    footR: [52, 232],
  });
  drawFigure(ctx, pose, look, t * 8);
  // Peace fingers and a flower crown.
  const [hx, hy] = pose.handR;
  line(
    ctx,
    [
      [hx - 3, hy - 4],
      [hx - 16, hy - 40],
    ],
    PLUM,
    19,
  );
  line(
    ctx,
    [
      [hx + 3, hy - 4],
      [hx + 14, hy - 42],
    ],
    PLUM,
    19,
  );
  line(
    ctx,
    [
      [hx - 3, hy - 4],
      [hx - 16, hy - 40],
    ],
    look.skin,
    10,
  );
  line(
    ctx,
    [
      [hx + 3, hy - 4],
      [hx + 14, hy - 42],
    ],
    look.skin,
    10,
  );
  for (let i = -2; i <= 2; i++) {
    flower(
      ctx,
      pose.head[0] + i * 20,
      pose.head[1] - 36 + Math.abs(i) * 7,
      18,
      t * 3 + i,
      i % 2 ? PALETTE.pink : PALETTE.cream,
      GOLD,
    );
  }
  peaceSign(ctx, pose.neck[0] + 6, -96, 20);
}

function wanderer(ctx: Ctx, t: number) {
  const sway = Math.sin(t * 7 + 1.8);
  const look: Look = {
    skin: "#8d4f36",
    top: PALETTE.purple,
    bottom: PALETTE.pink,
    shoes: PALETTE.acid,
    hair: "#2b0d24",
    hairStyle: "afro",
    sleeves: "long",
    legs: "flare",
    facing: -1,
    face: "#1c0514",
    outline: PLUM,
    outlineWidth: 6,
  };
  const pose = standing({
    head: [sway * 12, -216],
    neck: [sway * 6, -166],
    hip: [-sway * 12, 0],
    elbowL: [96, -74],
    handL: [66, -4],
    elbowR: [-108, -92],
    handR: [-150, -150 + sway * 18],
    kneeL: [44, 112],
    footL: [76, 232],
    kneeR: [-30, 116],
    footR: [-40, 232],
  });
  drawFigure(ctx, pose, look);
  // Waistcoat, round glasses and a flower held out.
  for (const side of [-1, 1]) {
    line(
      ctx,
      [
        [pose.neck[0] + side * 30, -142],
        [pose.hip[0] + side * 24, -6],
      ],
      GOLD,
      22,
    );
  }
  const [hx, hy] = pose.head;
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 5;
  for (const dx of [-23, 5]) {
    ctx.beginPath();
    ctx.arc(hx + dx, hy - 3, 13, 0, TAU);
    ctx.stroke();
  }
  const [fx, fy] = pose.handR;
  line(
    ctx,
    [
      [fx, fy],
      [fx - 14, fy - 70],
    ],
    "#0f7a52",
    9,
  );
  flower(ctx, fx - 16, fy - 92, 44, -t * 2, PALETTE.cream, PALETTE.orange);
}

function lettering({ ctx, w, h, t, fonts, portrait }: Frame) {
  const lines = portrait ? ["Free", "Spirits"] : ["Free Spirits"];
  const top = -h / 2 + (portrait ? 215 : 135);
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  lines.forEach((text, row) => {
    const size = fitFont(
      ctx,
      text,
      fonts.groovy,
      400,
      portrait ? w * (row ? 0.82 : 0.6) : Math.min(1100, w - 120),
      portrait ? 190 : 175,
    );
    const total = ctx.measureText(text).width;
    let x = -total / 2;
    const y = top + row * size * 0.95;
    [...text].forEach((letter, i) => {
      const width = ctx.measureText(letter).width;
      const k = outBack(span(t, 0.06 + (i + row * 4) * 0.018, 0.26));
      const wave = Math.sin(i * 0.75 + t * 9);
      ctx.save();
      ctx.translate(x + width / 2, y + wave * 14);
      ctx.rotate(Math.cos(i * 0.75 + t * 9) * 0.09);
      ctx.scale(k, k * (1 + wave * 0.14));
      for (let depth = 4; depth >= 1; depth--) {
        ctx.fillStyle = depth % 2 ? PALETTE.pink : PLUM;
        ctx.fillText(letter, depth * 5, depth * 5);
      }
      ctx.strokeStyle = PLUM;
      ctx.lineWidth = size * 0.1;
      ctx.strokeText(letter, 0, 0);
      ctx.fillStyle = PALETTE.acid;
      ctx.fillText(letter, 0, 0);
      ctx.restore();
      x += width;
    });
  });
  ctx.restore();
}

function draw(frame: Frame) {
  const { ctx, w, h, t, portrait } = frame;
  backdrop(frame);

  const rand = mulberry(17);
  const blooms = portrait ? 8 : 12;
  for (let i = 0; i < blooms; i++) {
    const side = i % 2 ? 1 : -1;
    const x = side * (w / 2 - 30 - rand() * (portrait ? 90 : 240));
    const y = -h * 0.2 + rand() * h * 0.62;
    const grow = outBack(span(t, 0.08 + i * 0.025, 0.34));
    flower(
      ctx,
      x,
      y,
      (38 + rand() * 62) * grow,
      t * (side * 1.8) + i,
      [PALETTE.cream, GOLD, PALETTE.purple, PALETTE.acid][i % 4],
      i % 3 ? PALETTE.pink : PALETTE.orange,
    );
  }

  const floor = portrait ? h * 0.27 : 270;
  hills(frame, floor);

  const enter = outBack(span(t, 0.05, 0.36));
  const scale = portrait ? 1.02 : 1.12;
  const apart = portrait ? 140 : 290;
  const ground = portrait ? floor + 110 : floor + 90;
  for (const [side, person] of [
    [-1, dreamer],
    [1, wanderer],
  ] as const) {
    ctx.save();
    ctx.translate(side * (apart + (1 - enter) * 420), ground - 240 * scale);
    ctx.rotate(Math.sin(t * 7 + side) * 0.035);
    ctx.scale(scale, scale);
    person(ctx, t);
    ctx.restore();
  }

  lettering(frame);
}

export const hippies: Scene = { enter: "morph", poster: 0.9, draw };
