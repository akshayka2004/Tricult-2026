/** Contemporary editorial illustration: a city studio where geometry snaps into place. */
import { mulberry } from "@/lib/random";
import { PALETTE } from "@/lib/palette";
import { drawFigure, type Look, standing } from "../figure";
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

const DEEP = "#112b93";
const SKY = "#7f9bff";

function city(ctx: Ctx, w: number, h: number, floor: number) {
  ctx.fillStyle = PALETTE.cobalt;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  const rand = mulberry(9);
  let x = -w / 2 - 30;
  let i = 0;
  while (x < w / 2) {
    const width = 130 + rand() * 120;
    const height = 180 + rand() * 330;
    const fill = [DEEP, DEEP, SKY, PALETTE.cream][i % 4];
    ctx.fillStyle = fill;
    if (i % 3 === 0) {
      ctx.beginPath();
      ctx.roundRect(x, floor - height, width, height, [width / 2, width / 2, 0, 0]);
      ctx.fill();
    } else {
      ctx.fillRect(x, floor - height, width, height);
    }
    const window = fill === DEEP ? PALETTE.cobalt : DEEP;
    for (let wy = floor - height + (i % 3 === 0 ? width / 2 : 28); wy < floor - 60; wy += 66) {
      for (let wx = x + 24; wx < x + width - 44; wx += 52) {
        ctx.fillStyle = rand() > 0.86 ? PALETTE.acid : window;
        ctx.beginPath();
        ctx.roundRect(wx, wy, 26, 40, [13, 13, 0, 0]);
        ctx.fill();
      }
    }
    x += width + 8;
    i++;
  }
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(-w / 2, floor, w, h / 2 - floor);
  for (let k = -12; k <= 12; k++) {
    line(
      ctx,
      [
        [k * 90, floor],
        [k * 230, h / 2],
      ],
      "rgba(29,67,216,0.22)",
      4,
    );
  }
  line(
    ctx,
    [
      [-w / 2, floor],
      [w / 2, floor],
    ],
    PALETTE.ink,
    8,
  );
}

function plant(ctx: Ctx, t: number) {
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.38 + Math.sin(t * 5 + i) * 0.05;
    ellipse(
      ctx,
      Math.cos(a) * 62,
      -70 + Math.sin(a) * 78,
      52,
      19,
      i % 2 ? "#0f7a52" : PALETTE.lime,
      a,
    );
  }
  polygon(
    ctx,
    [
      [-40, -70],
      [40, -70],
      [28, 0],
      [-28, 0],
    ],
    PALETTE.orange,
  );
}

function designer(ctx: Ctx, t: number) {
  const bob = Math.sin(t * 9) * 3;
  // Stool.
  line(
    ctx,
    [
      [-40, 40],
      [-70, 235],
    ],
    PALETTE.ink,
    12,
  );
  line(
    ctx,
    [
      [10, 40],
      [40, 235],
    ],
    PALETTE.ink,
    12,
  );
  ellipse(ctx, -15, 36, 78, 16, PALETTE.pink);
  const look: Look = {
    skin: "#a8613f",
    top: PALETTE.orange,
    bottom: PALETTE.ink,
    shoes: PALETTE.cream,
    hair: "#1c0f14",
    hairStyle: "bun",
    sleeves: "long",
    legs: "slim",
    facing: 1,
    face: "#1c0f14",
    outline: PALETTE.ink,
    outlineWidth: 3,
  };
  drawFigure(
    ctx,
    standing({
      head: [30, -200 + bob],
      neck: [16, -150 + bob],
      hip: [-10, 4],
      shoulderL: [-14, -128 + bob],
      elbowL: [26, -50],
      handL: [128, -52 + Math.sin(t * 34) * 5],
      shoulderR: [48, -122 + bob],
      elbowR: [62, -36],
      handR: [150, -46 + Math.sin(t * 34 + 2) * 5],
      kneeL: [88, 40],
      footL: [78, 220],
      kneeR: [128, 52],
      footR: [132, 226],
    }),
    look,
  );
  // Desk, laptop and mug in front.
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(86, -30, 270, 20);
  line(
    ctx,
    [
      [322, -12],
      [340, 235],
    ],
    PALETTE.ink,
    14,
  );
  polygon(
    ctx,
    [
      [190, -34],
      [226, -158],
      [330, -158],
      [298, -34],
    ],
    PALETTE.ink,
  );
  polygon(
    ctx,
    [
      [203, -44],
      [233, -146],
      [316, -146],
      [288, -44],
    ],
    PALETTE.cream,
  );
  circle(ctx, 262, -96, 17, PALETTE.pink);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(128, -42, 140, 12);
  ctx.fillStyle = PALETTE.acid;
  ctx.beginPath();
  ctx.roundRect(316, -86, 42, 56, [4, 4, 14, 14]);
  ctx.fill();
}

function developer(ctx: Ctx, t: number) {
  const bob = Math.sin(t * 9 + 2) * 4;
  const look: Look = {
    skin: "#e2a074",
    top: PALETTE.pink,
    bottom: "#101a52",
    shoes: PALETTE.acid,
    hair: "#2a1420",
    hairStyle: "cap",
    sleeves: "long",
    legs: "slim",
    facing: -1,
    face: "#1c0f14",
    outline: PALETTE.ink,
    outlineWidth: 3,
  };
  drawFigure(
    ctx,
    standing({
      head: [-12, -218 + bob],
      neck: [0, -166 + bob],
      shoulderL: [44, -142 + bob],
      elbowL: [96, -92],
      handL: [76, -176 + Math.sin(t * 8) * 8],
      shoulderR: [-44, -140 + bob],
      elbowR: [-76, -46],
      handR: [4, -52],
      kneeL: [34, 118],
      footL: [58, 236],
      kneeR: [-30, 112],
      footR: [-52, 236],
    }),
    look,
  );
  // Jacket opening and the laptop held against the hip.
  line(
    ctx,
    [
      [-6, -132 + bob],
      [2, -10],
    ],
    PALETTE.ink,
    5,
  );
  ctx.save();
  ctx.translate(-8, -66);
  ctx.rotate(-0.12);
  ctx.fillStyle = PALETTE.cream;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.roundRect(-82, -34, 150, 96, 12);
  ctx.fill();
  ctx.stroke();
  circle(ctx, -7, 14, 15, PALETTE.cobalt);
  ctx.restore();
  circle(ctx, 8, -50, 14, "#e2a074");
}

/** A floating editor window with code typing itself in. */
function codeCard(ctx: Ctx, t: number) {
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.roundRect(-130, -92, 260, 184, 16);
  ctx.fill();
  [PALETTE.pink, PALETTE.acid, PALETTE.lime].forEach((c, i) =>
    circle(ctx, -104 + i * 26, -68, 8, c),
  );
  const rows = [
    [0, 130, PALETTE.pink],
    [28, 170, PALETTE.cream],
    [28, 110, PALETTE.acid],
    [56, 120, SKY],
    [0, 80, PALETTE.orange],
  ] as const;
  rows.forEach(([indent, width, color], i) => {
    ctx.fillStyle = color;
    ctx.fillRect(-106 + indent, -36 + i * 24, width * span(t, 0.18 + i * 0.07, 0.12), 11);
  });
}

function artboard(ctx: Ctx, t: number) {
  ctx.fillStyle = PALETTE.cream;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.rect(-100, -80, 200, 160);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-70, 40);
  ctx.bezierCurveTo(-30, -90, 30, 100, 70, -34);
  ctx.strokeStyle = PALETTE.pink;
  ctx.lineWidth = 12;
  ctx.setLineDash([320, 320]);
  ctx.lineDashOffset = 320 * (1 - span(t, 0.15, 0.45));
  ctx.stroke();
  ctx.setLineDash([]);
  line(
    ctx,
    [
      [-96, -22],
      [-44, 102],
    ],
    PALETTE.cobalt,
    3,
  );
  for (const [x, y] of [
    [-70, 40],
    [70, -34],
    [-96, -22],
    [-44, 102],
  ]) {
    ctx.fillStyle = PALETTE.cream;
    ctx.strokeStyle = PALETTE.cobalt;
    ctx.lineWidth = 4;
    ctx.fillRect(x - 8, y - 8, 16, 16);
    ctx.strokeRect(x - 8, y - 8, 16, 16);
  }
}

type Shape = "quarter" | "triangle" | "stripes" | "ring" | "dots" | "half" | "code" | "board";

function shape(ctx: Ctx, kind: Shape, color: string, t: number) {
  if (kind === "code") return codeCard(ctx, t);
  if (kind === "board") return artboard(ctx, t);
  ctx.fillStyle = color;
  if (kind === "quarter") {
    ctx.beginPath();
    ctx.moveTo(-60, 60);
    ctx.arc(-60, 60, 120, -Math.PI / 2, 0);
    ctx.fill();
  } else if (kind === "triangle") {
    polygon(
      ctx,
      [
        [0, -70],
        [68, 52],
        [-68, 52],
      ],
      color,
    );
  } else if (kind === "stripes") {
    for (let i = 0; i < 5; i++) ctx.fillRect(-65, -62 + i * 28, 130, 13);
  } else if (kind === "ring") {
    ctx.beginPath();
    ctx.arc(0, 0, 58, 0, TAU);
    ctx.strokeStyle = color;
    ctx.lineWidth = 26;
    ctx.stroke();
  } else if (kind === "dots") {
    for (let y = 0; y < 5; y++)
      for (let x = 0; x < 5; x++) circle(ctx, -60 + x * 30, -60 + y * 30, 7, color);
  } else {
    ctx.beginPath();
    ctx.arc(0, 0, 80, Math.PI, TAU);
    ctx.fill();
  }
}

function draw(frame: Frame) {
  const { ctx, w, h, portrait, t, fonts } = frame;
  const floor = portrait ? h * 0.2 : 250;

  frame.layer("city", (c) => city(c, w, h, floor));

  // The sun rises behind the people.
  const rise = outCubic(span(t, 0, 0.5));
  const sun = portrait ? { x: 90, y: -90, r: 230 } : { x: 80, y: 0, r: 270 };
  ctx.save();
  ctx.beginPath();
  ctx.rect(-w / 2, -h / 2, w, floor + h / 2);
  ctx.clip();
  ctx.globalCompositeOperation = "screen";
  circle(ctx, sun.x, sun.y + (1 - rise) * 260, sun.r, "rgba(255,90,20,0.92)");
  ctx.restore();

  const shapes: [Shape, string, number, number, number, number][] = portrait
    ? [
        ["quarter", PALETTE.acid, -230, -250, 0.9, 0],
        ["board", "", -170, -60, 0.95, 0.04],
        ["code", "", 180, floor + 150, 0.85, 0.08],
        ["ring", PALETTE.pink, 240, -260, 0.75, 0.1],
        ["dots", PALETTE.cream, -210, 90, 0.9, 0.14],
        ["triangle", PALETTE.lime, 252, 30, 0.7, 0.18],
        ["half", PALETTE.orange, -200, floor + 330, 1.3, 0.12],
      ]
    : [
        ["code", "", -520, -70, 1, 0.04],
        ["board", "", 540, -90, 1.05, 0.08],
        ["quarter", PALETTE.acid, -330, -150, 0.9, 0],
        ["ring", PALETTE.pink, 330, -190, 0.85, 0.1],
        ["dots", PALETTE.cream, 80, -130, 1, 0.14],
        ["triangle", PALETTE.lime, 600, 130, 0.8, 0.18],
        ["stripes", PALETTE.acid, -600, 140, 0.9, 0.12],
        ["half", PALETTE.orange, -20, 330, 1.4, 0.16],
      ];

  for (const [kind, color, x, y, size, delay] of shapes) {
    const k = outBack(span(t, delay, 0.36));
    if (k <= 0) continue;
    ctx.save();
    // Each piece flies in from further out along its own direction.
    ctx.translate(x * (1 + (1 - k) * 1.4), y * (1 + (1 - k) * 1.4) + Math.sin(t * 4 + x) * 6);
    ctx.rotate((1 - k) * (x > 0 ? 2.2 : -2.2));
    ctx.scale(size * (0.4 + 0.6 * k), size * (0.4 + 0.6 * k));
    shape(ctx, kind, color, t);
    ctx.restore();
  }

  const enter = outBack(span(t, 0.03, 0.34));
  const place = (x: number, ground: number, scale: number, paint: () => void) => {
    ctx.save();
    ctx.translate(x, ground - 245 * scale + (1 - enter) * 380);
    ctx.scale(scale, scale);
    ellipse(ctx, 0, 250, 190, 20, "rgba(20,12,24,0.18)");
    paint();
    ctx.restore();
  };
  if (portrait) {
    place(130, floor + 40, 1.05, () => developer(ctx, t));
    place(-130, floor + 330, 1, () => designer(ctx, t));
  } else {
    place(300, floor + 120, 1.18, () => developer(ctx, t));
    place(-270, floor + 130, 1.15, () => designer(ctx, t));
    place(560, floor + 150, 1.1, () => plant(ctx, t));
  }

  const top = -h / 2 + (portrait ? 232 : 130);
  ctx.save();
  ctx.textAlign = "left";
  const word = "MAKERS";
  const size = fitFont(
    ctx,
    word,
    fonts.display,
    400,
    portrait ? w - 60 : 900,
    portrait ? 250 : 220,
  );
  let x = -ctx.measureText(word).width / 2;
  const baseline = capBaseline(ctx, word, top);
  [...word].forEach((letter, i) => {
    const k = outBack(span(t, 0.05 + i * 0.03, 0.26));
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(letter, x + 9, baseline - (1 - k) * size * 1.6 + 9);
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText(letter, x, baseline - (1 - k) * size * 1.6);
    x += ctx.measureText(letter).width;
  });
  ctx.restore();
  tag(ctx, "PROFESSIONALS", fonts.body, 0, top + size * 0.68, PALETTE.acid, PALETTE.ink);
}

export const professionals: Scene = { enter: "iris", poster: 0.95, draw };
