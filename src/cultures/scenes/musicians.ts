/** Two-ink screen print: a three-piece band, misregistered plates and halftone. */
import { mulberry } from "@/lib/random";
import { PALETTE } from "@/lib/palette";
import { drawFigure, type Look, type Pose, standing } from "../figure";
import {
  capBaseline,
  circle,
  type Ctx,
  ellipse,
  fitFont,
  halftone,
  line,
  outBack,
  outCubic,
  span,
  tag,
  TAU,
} from "../kit";
import type { Frame, Scene } from "../types";

const INK = "#171033";
const BLUE = "#2438c9";
const PINK = "#ff3d8f";
const PAPER = "#f2e6cd";

/** Beats per second shared by everything that moves. */
const TEMPO = 2.7;
const hit = (t: number, offset = 0) => Math.exp(-(((t * TEMPO + offset) % 1) * 5));

function paper(ctx: Ctx, w: number, h: number, floor: number) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = halftone(ctx, "rgba(255,61,143,0.55)", 13, 4);
  ctx.fillRect(-w / 2, -h / 2, w, h * 0.42);
  ctx.fillStyle = BLUE;
  ctx.fillRect(-w / 2, floor, w, h / 2 - floor);
  ctx.fillStyle = halftone(ctx, "rgba(23,16,51,0.7)", 11, 4);
  ctx.fillRect(-w / 2, floor + 60, w, h / 2 - floor);
  const rand = mulberry(61);
  for (let i = 0; i < 900; i++) {
    circle(
      ctx,
      (rand() - 0.5) * w,
      (rand() - 0.5) * h,
      rand() * 2.4,
      rand() > 0.5 ? "rgba(23,16,51,0.35)" : "rgba(255,255,255,0.7)",
    );
  }
}

function speaker(ctx: Ctx, t: number) {
  const pulse = hit(t);
  ctx.fillStyle = INK;
  ctx.fillRect(-95, -310, 190, 310);
  for (const [y, r] of [
    [-225, 55],
    [-85, 72],
  ]) {
    circle(ctx, 0, y, r + pulse * 8, PINK);
    circle(ctx, 0, y, r * 0.72, INK);
    circle(ctx, 0, y, r * 0.34 + pulse * 12, PAPER);
  }
}

/** Draws the figure as two printing plates: a pink one knocked out of register, then colour. */
function printed(ctx: Ctx, pose: Pose, look: Look, wind = 0) {
  ctx.save();
  ctx.translate(11, 8);
  ctx.globalAlpha = 0.85;
  drawFigure(
    ctx,
    pose,
    { ...look, skin: PINK, top: PINK, bottom: PINK, shoes: PINK, hair: PINK, face: undefined },
    wind,
  );
  ctx.restore();
  drawFigure(ctx, pose, look, wind);
}

function guitarist(ctx: Ctx, t: number) {
  const strum = Math.sin(t * TEMPO * TAU * 2);
  const lean = hit(t) * 12;
  const look: Look = {
    skin: "#f7a98b",
    top: INK,
    bottom: BLUE,
    shoes: INK,
    hair: INK,
    hairStyle: "long",
    sleeves: "short",
    legs: "slim",
    facing: 1,
    face: INK,
  };
  const pose = standing({
    head: [-26 + lean, -206 + lean],
    neck: [-14 + lean * 0.5, -158 + lean * 0.6],
    shoulderL: [-50, -134 + lean],
    elbowL: [-112, -62],
    handL: [-34, -26 + strum * 24],
    shoulderR: [34, -136 + lean],
    elbowR: [108, -78],
    handR: [150, -136],
    kneeL: [-70, 104],
    footL: [-118, 230],
    kneeR: [60, 108],
    footR: [92, 232],
  });
  printed(ctx, pose, look, t * 12);
  ctx.save();
  ctx.translate(-8, -26);
  ctx.rotate(-0.6);
  ctx.fillStyle = INK;
  ctx.fillRect(40, -13, 190, 26);
  ctx.fillRect(220, -24, 50, 40);
  const body = new Path2D(
    "M -96 0 C -104 -62 -40 -78 -6 -48 C 10 -34 22 -34 38 -44 C 76 -62 92 -26 70 -4 C 96 22 66 62 32 46 C 12 36 0 42 -18 58 C -56 88 -102 54 -96 0 Z",
  );
  ctx.fillStyle = PINK;
  ctx.fill(body);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 8;
  ctx.stroke(body);
  circle(ctx, -12, 4, 24, INK);
  ctx.fillStyle = PAPER;
  ctx.fillRect(-72, -18, 15, 36);
  for (const y of [-6, 0, 6])
    line(
      ctx,
      [
        [-68, y],
        [244, y],
      ],
      PAPER,
      2,
    );
  ctx.restore();
  circle(ctx, pose.handL[0], pose.handL[1], 16, look.skin);
  circle(ctx, pose.handR[0], pose.handR[1], 15, look.skin);
}

function singer(ctx: Ctx, t: number) {
  const belt = hit(t, 0.5);
  const look: Look = {
    skin: "#b96a55",
    top: PINK,
    bottom: INK,
    shoes: PINK,
    hair: INK,
    hairStyle: "afro",
    sleeves: "short",
    legs: "skirt",
    facing: -1,
    face: INK,
  };
  const pose = standing({
    head: [-6, -222 - belt * 14],
    neck: [4, -170 - belt * 8],
    elbowL: [112, -176],
    handL: [118, -272 - belt * 30],
    elbowR: [-86, -82],
    handR: [-82, -150],
    kneeL: [30, 114],
    footL: [50, 234],
    kneeR: [-30, 110],
    footR: [-58, 232],
  });
  printed(ctx, pose, look, t * 9);
  ellipse(ctx, -17, -197 - belt * 12, 9, 7 + belt * 12, INK);
  line(
    ctx,
    [
      [-96, -150],
      [-96, 240],
    ],
    INK,
    9,
  );
  line(
    ctx,
    [
      [-136, 242],
      [-56, 242],
    ],
    INK,
    10,
  );
  line(
    ctx,
    [
      [-96, -150],
      [-50, -184],
    ],
    INK,
    9,
  );
  circle(ctx, -44, -190, 21, INK);
  circle(ctx, -48, -194, 8, PAPER);
  circle(ctx, pose.handR[0] - 12, pose.handR[1], 15, look.skin);
}

function drummer(ctx: Ctx, t: number) {
  const left = hit(t, 0.25);
  const right = hit(t, 0.75);
  const look: Look = {
    skin: "#f2c09a",
    top: BLUE,
    bottom: INK,
    shoes: INK,
    hair: PINK,
    hairStyle: "short",
    sleeves: "short",
    legs: "slim",
    facing: 1,
    face: INK,
  };
  const pose = standing({
    head: [0, -196 + left * 10],
    neck: [0, -148],
    elbowL: [-100, -96 - left * 30],
    handL: [-142, -126 - left * 90],
    elbowR: [100, -96 - right * 30],
    handR: [142, -126 - right * 90],
  });
  printed(ctx, pose, look);
  for (const [hand, dir] of [
    [pose.handL, -1],
    [pose.handR, 1],
  ] as const) {
    line(ctx, [hand, [hand[0] + dir * 58, hand[1] - 52]], INK, 9);
  }
  // Cymbals, toms and the bass drum.
  for (const [dir, power] of [
    [-1, left],
    [1, right],
  ] as const) {
    line(
      ctx,
      [
        [dir * 222, -92],
        [dir * 200, 200],
      ],
      INK,
      8,
    );
    ellipse(ctx, dir * 222, -96, 88, 16, "#f5b823", dir * (0.12 + power * 0.2));
  }
  for (const [x, y] of [
    [-96, -8],
    [96, -8],
  ]) {
    ctx.fillStyle = PINK;
    ctx.fillRect(x - 62, y, 124, 70);
    ellipse(ctx, x, y, 62, 20, PAPER);
    ellipse(ctx, x, y + 70, 62, 20, PINK);
  }
  const boom = 1 + hit(t) * 0.07;
  circle(ctx, 0, 126, 128 * boom, INK);
  circle(ctx, 0, 126, 112 * boom, PAPER);
  circle(ctx, 0, 126, 82 * boom, PINK);
  circle(ctx, 0, 126, 38 * boom, BLUE);
}

function draw(frame: Frame) {
  const { ctx, w, h, t, portrait, fonts } = frame;
  const floor = portrait ? h * 0.22 : 220;
  frame.layer("paper", (c) => paper(c, w, h, floor));

  // Spotlight disc and rings of sound.
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  circle(ctx, 0, -30, (portrait ? 300 : 360) * outBack(span(t, 0, 0.34)), PINK);
  ctx.strokeStyle = BLUE;
  for (let i = 0; i < 4; i++) {
    const phase = (t * TEMPO * 0.5 + i / 4) % 1;
    ctx.lineWidth = 16 * (1 - phase);
    ctx.beginPath();
    ctx.arc(0, -30, 360 + phase * 420, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();

  const place = (x: number, y: number, scale: number, delay: number, paint: () => void) => {
    const k = outBack(span(t, delay, 0.32));
    ctx.save();
    ctx.translate(x, y + (1 - k) * 420 - hit(t) * 9);
    ctx.scale(scale, scale);
    paint();
    ctx.restore();
  };

  if (portrait) {
    place(0, floor - 150, 0.92, 0.02, () => drummer(ctx, t));
    place(-140, floor + 160, 0.98, 0.07, () => guitarist(ctx, t));
    place(180, floor + 190, 0.95, 0.11, () => singer(ctx, t));
  } else {
    for (const side of [-1, 1]) {
      place(side * (w / 2 - 110), floor + 60, 1, 0, () => speaker(ctx, t));
    }
    place(0, floor - 70, 0.95, 0.02, () => drummer(ctx, t));
    place(-370, floor - 80, 1.12, 0.07, () => guitarist(ctx, t));
    place(390, floor - 80, 1.08, 0.11, () => singer(ctx, t));
  }

  const top = -h / 2 + (portrait ? 232 : 134);
  const slide = (1 - outCubic(span(t, 0.04, 0.3))) * w;
  ctx.save();
  ctx.textAlign = "center";
  const size = fitFont(ctx, "MUSIC", fonts.display, 400, portrait ? w - 60 : 1000, 250);
  const baseline = capBaseline(ctx, "MUSIC", top);
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = PINK;
  ctx.fillText("MUSIC", -slide + 14, baseline + 10);
  ctx.fillStyle = BLUE;
  ctx.fillText("MUSIC", slide - hit(t) * 8, baseline);
  ctx.restore();
  tag(ctx, "MUSICIANS", fonts.body, 0, top + size * 0.68, INK, PALETTE.cream);
}

export const musicians: Scene = { enter: "wave", poster: 0.9, draw };
