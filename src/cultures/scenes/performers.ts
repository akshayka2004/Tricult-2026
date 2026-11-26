/** Paper-cut collage: torn sheets, brush strokes and dancers crossing the stage. */
import { mulberry } from "@/lib/random";
import { PALETTE } from "@/lib/palette";
import { drawFigure, type Look, type Pose, standing } from "../figure";
import { type Ctx, fitFont, outBack, outCubic, span, tag, tornPath } from "../kit";
import type { Frame, Scene } from "../types";

const SHADOW = "rgba(40,6,30,0.3)";

/** A sheet of paper lying on the collage: shadow first, then the sheet. */
function sheet(ctx: Ctx, path: Path2D, fill: string, lift = 14) {
  ctx.save();
  ctx.translate(lift * 0.7, lift);
  ctx.fillStyle = SHADOW;
  ctx.fill(path);
  ctx.restore();
  ctx.fillStyle = fill;
  ctx.fill(path);
}

/** Dry brush: many thin bristles along one curve. */
function brush(
  ctx: Ctx,
  points: [number, number][],
  width: number,
  color: string,
  k: number,
  seed: number,
) {
  const rand = mulberry(seed);
  const [a, b, c, d] = points;
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const off = (i / 25 - 0.5) * width;
    const end = Math.max(0, Math.min(1, k * (0.85 + rand() * 0.4)));
    if (end <= 0.01) continue;
    ctx.lineWidth = width / 18 + rand() * (width / 14);
    ctx.beginPath();
    for (let s = 0; s <= 24; s++) {
      const u = (s / 24) * end;
      const v = 1 - u;
      const x = v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u * u * u * d[0];
      const y = v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u * u * u * d[1];
      const swell = Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.05));
      if (s === 0) ctx.moveTo(x, y + off * swell);
      else ctx.lineTo(x, y + off * swell);
    }
    ctx.stroke();
  }
}

/** A cut-paper silhouette: its shadow, a coloured underlay and the figure itself. */
function cutout(ctx: Ctx, pose: Pose, look: Look, wind: number, under: string) {
  const mono = (color: string): Look => ({
    ...look,
    skin: color,
    top: color,
    bottom: color,
    shoes: color,
    hair: color,
    face: undefined,
    outline: undefined,
  });
  ctx.save();
  ctx.translate(16, 22);
  drawFigure(ctx, pose, mono(SHADOW), wind);
  ctx.restore();
  drawFigure(ctx, pose, { ...look, outline: under, outlineWidth: 9 }, wind);
}

function ribbon(ctx: Ctx, from: [number, number], t: number, color: string, dir: number) {
  const path = new Path2D();
  const points: [number, number][] = [];
  for (let i = 0; i <= 24; i++) {
    const k = i / 24;
    points.push([from[0] - dir * k * 360, from[1] + Math.sin(k * 8 - t * 14) * 70 * k - k * 40]);
  }
  points.forEach(([x, y], i) => {
    const width = 3 + 22 * Math.sin((i / 24) * Math.PI);
    if (i === 0) path.moveTo(x, y - width);
    else path.lineTo(x, y - width);
  });
  for (let i = 24; i >= 0; i--) {
    const width = 3 + 22 * Math.sin((i / 24) * Math.PI);
    path.lineTo(points[i][0], points[i][1] + width);
  }
  path.closePath();
  sheet(ctx, path, color, 10);
}

function leaper(ctx: Ctx, t: number) {
  const look: Look = {
    skin: "#2a0f33",
    top: PALETTE.pink,
    bottom: "#2a0f33",
    shoes: PALETTE.acid,
    hair: "#2a0f33",
    hairStyle: "bun",
    sleeves: "short",
    legs: "slim",
    facing: 1,
  };
  const reach = Math.sin(t * 6) * 14;
  const pose = standing({
    head: [18, -222],
    neck: [4, -172],
    shoulderL: [-34, -146],
    elbowL: [-128, -150 + reach],
    handL: [-220, -118 + reach * 2],
    shoulderR: [42, -150],
    elbowR: [118, -212 - reach],
    handR: [178, -292 - reach],
    kneeL: [-126, 46],
    footL: [-262, 56 - reach],
    kneeR: [128, -4],
    footR: [252, 28 + reach],
  });
  ribbon(ctx, pose.handL, t, PALETTE.cobalt, 1);
  cutout(ctx, pose, look, t * 8, PALETTE.cream);
}

function spinner(ctx: Ctx, t: number) {
  const look: Look = {
    skin: "#7a2f22",
    top: PALETTE.orange,
    bottom: PALETTE.cobalt,
    shoes: "#2a0f33",
    hair: "#1b0820",
    hairStyle: "long",
    sleeves: "long",
    legs: "skirt",
    facing: -1,
  };
  const turn = Math.sin(t * 9);
  cutout(
    ctx,
    standing({
      head: [-14, -218],
      neck: [0, -168],
      elbowL: [96, -196],
      handL: [70, -300 + turn * 16],
      elbowR: [-112, -122],
      handR: [-196, -158 - turn * 20],
      kneeL: [14, 116],
      footL: [10, 238],
      kneeR: [-62, 92],
      footR: [-18, 168],
    }),
    look,
    t * 10,
    PALETTE.cream,
  );
}

function breaker(ctx: Ctx, t: number) {
  const look: Look = {
    skin: "#d98a5f",
    top: "#2a0f33",
    bottom: PALETTE.purple,
    shoes: PALETTE.cream,
    hair: PALETTE.pink,
    hairStyle: "cap",
    sleeves: "long",
    legs: "flare",
    facing: 1,
  };
  const kick = Math.sin(t * 8) * 26;
  // A one-handed freeze, drawn upside down.
  cutout(
    ctx,
    standing({
      head: [-34, 66],
      neck: [-16, 22],
      hip: [10, -116],
      shoulderL: [-48, 0],
      elbowL: [-108, 70],
      handL: [-96, 160],
      shoulderR: [30, -6],
      elbowR: [112, -2],
      handR: [150, -72],
      kneeL: [-96, -170 - kick],
      footL: [-120, -280 - kick],
      kneeR: [116, -178 + kick],
      footR: [210, -150 + kick],
    }),
    look,
    0,
    PALETTE.acid,
  );
}

function backdrop(ctx: Ctx, w: number, h: number) {
  ctx.fillStyle = PALETTE.acid;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  const rand = mulberry(88);
  ctx.fillStyle = "rgba(42,15,51,0.14)";
  // Faint columns of type, like a pasted newspaper.
  for (let x = -w / 2; x < w / 2; x += 210) {
    for (let y = -h / 2 + 20; y < h / 2; y += 17) {
      ctx.fillRect(x + 16, y, 100 + rand() * 76, 6);
    }
  }
  sheet(
    ctx,
    tornPath(
      [
        [-w / 2 - 40, h * 0.02],
        [w / 2 + 40, -h * 0.26],
        [w / 2 + 40, h * 0.2],
        [-w / 2 - 40, h * 0.42],
      ],
      26,
      2,
    ),
    PALETTE.pink,
  );
  const disc = new Path2D();
  disc.arc(-w * 0.18, -h * 0.02, Math.min(w, h) * 0.26, 0, Math.PI * 2);
  sheet(ctx, disc, PALETTE.cream);
  sheet(
    ctx,
    tornPath(
      [
        [-w / 2 - 40, h * 0.34],
        [w * 0.08, h * 0.28],
        [w / 2 + 40, h * 0.37],
        [w / 2 + 40, h / 2 + 40],
        [-w / 2 - 40, h / 2 + 40],
      ],
      30,
      5,
    ),
    "#2a0f33",
    -12,
  );
}

function draw(frame: Frame) {
  const { ctx, w, h, t, portrait, fonts } = frame;
  frame.layer("collage", (c) => backdrop(c, w, h));

  brush(
    ctx,
    [
      [-w / 2, -60],
      [-w * 0.2, -360],
      [w * 0.12, 260],
      [w / 2, -90],
    ],
    120,
    PALETTE.cobalt,
    outCubic(span(t, 0, 0.35)),
    3,
  );
  brush(
    ctx,
    [
      [w / 2, 200],
      [w * 0.2, 60],
      [-w * 0.18, 340],
      [-w / 2, 130],
    ],
    80,
    PALETTE.orange,
    outCubic(span(t, 0.08, 0.35)),
    7,
  );

  // Dancers sweep across the stage as the scene plays.
  const travel = Math.sin((t - 0.5) * 1.3) * 115;
  const place = (
    x: number,
    y: number,
    scale: number,
    from: number,
    spin: number,
    paint: () => void,
  ) => {
    const k = outBack(span(t, 0.02, 0.34));
    ctx.save();
    ctx.translate(x + from * (1 - k) * w + travel * from * -0.6, y);
    ctx.rotate(spin * (1 - k) + Math.sin(t * 5 + x) * 0.04);
    ctx.scale(scale, scale);
    paint();
    ctx.restore();
  };
  if (portrait) {
    place(30, -h * 0.07, 0.86, -1, -1.2, () => leaper(ctx, t));
    place(-150, h * 0.22, 0.86, -1, -0.8, () => spinner(ctx, t));
    place(150, h * 0.25, 0.82, 1, 1.4, () => breaker(ctx, t));
  } else {
    place(-20, -10, 1.02, -1, -1.2, () => leaper(ctx, t));
    place(-450, 130, 0.98, -1, -0.8, () => spinner(ctx, t));
    place(440, 150, 1, 1, 1.4, () => breaker(ctx, t));
  }

  // Ransom-note title: every letter cut from a different sheet.
  const word = "PERFORM";
  const fills = [
    "#2a0f33",
    PALETTE.cream,
    PALETTE.cobalt,
    PALETTE.pink,
    PALETTE.cream,
    PALETTE.orange,
    "#2a0f33",
  ];
  const slot = Math.min(portrait ? (w - 40) / word.length : 140, 150);
  const top = portrait ? -h / 2 + 225 : h / 2 - 215;
  const rand = mulberry(12);
  [...word].forEach((letter, i) => {
    const k = outBack(span(t, 0.06 + i * 0.035, 0.24));
    const tilt = (rand() - 0.5) * 0.28;
    if (k <= 0) return;
    ctx.save();
    ctx.translate((i - (word.length - 1) / 2) * slot, top + (rand() - 0.5) * 26);
    ctx.rotate(tilt + (1 - k) * 1.5);
    ctx.scale(k, k);
    const half = slot * 0.47;
    const tall = slot * 0.74;
    sheet(
      ctx,
      tornPath(
        [
          [-half, -tall],
          [half, -tall],
          [half, tall],
          [-half, tall],
        ],
        slot * 0.07,
        40 + i,
      ),
      fills[i],
      9,
    );
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    fitFont(ctx, letter, fonts.display, 400, slot * 0.74, slot * 1.12);
    ctx.fillStyle = fills[i] === PALETTE.cream ? "#2a0f33" : PALETTE.cream;
    ctx.fillText(letter, 0, slot * 0.04);
    ctx.restore();
  });
  tag(
    ctx,
    "DANCERS AND PERFORMERS",
    fonts.body,
    0,
    portrait ? top + slot * 1.15 : top + slot * 0.98,
    PALETTE.cream,
    "#2a0f33",
  );
}

export const performers: Scene = { enter: "shatter", poster: 0.8, draw };
