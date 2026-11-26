/** Retro arcade pixel art, painted on a small canvas and scaled up with hard edges. */
import { mulberry } from "@/lib/random";
import { PALETTE } from "@/lib/palette";
import { type Ctx, outCubic, span } from "../kit";
import type { Frame, Scene } from "../types";

/** Design units per art pixel. */
const CELL = 7;

const NIGHT = "#1a0b3d";

/** 5 x 7 bitmap capitals, only the letters this scene spells. */
const GLYPHS: Record<string, string> = {
  A: "01110 10001 10001 11111 10001 10001 10001",
  C: "01111 10000 10000 10000 10000 10000 01111",
  E: "11111 10000 10000 11110 10000 10000 11111",
  G: "01111 10000 10000 10111 10001 10001 01111",
  L: "10000 10000 10000 10000 10000 10000 11111",
  M: "10001 11011 10101 10101 10001 10001 10001",
  P: "11110 10001 10001 11110 10000 10000 10000",
  R: "11110 10001 10001 11110 10100 10010 10001",
  S: "01111 10000 10000 01110 00001 00001 11110",
  T: "11111 00100 00100 00100 00100 00100 00100",
  Y: "10001 10001 01010 00100 00100 00100 00100",
  " ": "00000 00000 00000 00000 00000 00000 00000",
};

/** Character sprite. Letters index into a palette, dots are empty. */
const PLAYER = [
  "......HHHHHH......",
  "....HHHHHHHHHH....",
  "...PHHHHHHHHHHP...",
  "..PPHHHHHHHHHHPP..",
  "..PPHSSSSSSSSHPP..",
  "..PPSSSSSSSSSSPP..",
  "..PPSKKSSSSKKSPP..",
  "...PSKWSSSSKWSP...",
  "....SSSSSSSSSS....",
  "....SSSKKKKSSS....",
  ".....SSSSSSSS.....",
  ".......SSSS.......",
  "....TTTTTTTTTT....",
  "..TTTTTTTTTTTTTT..",
  ".TTTTTAAAAAATTTTT.",
  ".TT.TTAAAAAATT.TT.",
  "STT.TTTTTTTTTT.TTS",
  "SS..CCCCCCCCCC..SS",
  "SSCCCWCCCCCCKCCCSS",
  ".CCCWWWCCCCKCKCCC.",
  "..CCCWCCCCCCKCCC..",
  "....TTTTTTTTTT....",
  "....BBBBBBBBBB....",
  "....BBBB..BBBB....",
  "....BBBB..BBBB....",
  "....BBBB..BBBB....",
  "...OOOOO..OOOOO...",
  "...OOOOO..OOOOO...",
];

const INVADER = [
  "..X.....X..",
  "...X...X...",
  "..XXXXXXX..",
  ".XX.XXX.XX.",
  "XXXXXXXXXXX",
  "X.XXXXXXX.X",
  "X.X.....X.X",
  "...XX.XX...",
];

const HEART = [".XX.XX.", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."];

function bits(
  ctx: Ctx,
  rows: string[],
  x: number,
  y: number,
  scale: number,
  colors: Record<string, string>,
  assemble = 1,
  seed = 1,
) {
  const rand = mulberry(seed);
  rows.forEach((row, ry) => {
    for (let rx = 0; rx < row.length; rx++) {
      const color = colors[row[rx]];
      const dx = (rand() - 0.5) * 140;
      const dy = (rand() - 0.5) * 140;
      if (!color) continue;
      const away = 1 - assemble;
      ctx.fillStyle = color;
      ctx.fillRect(
        Math.round(x + rx * scale + dx * away),
        Math.round(y + ry * scale + dy * away),
        scale,
        scale,
      );
    }
  });
}

function word(
  ctx: Ctx,
  text: string,
  cx: number,
  y: number,
  scale: number,
  color: string,
  assemble = 1,
) {
  const width = (text.length * 6 - 1) * scale;
  [...text].forEach((letter, i) => {
    const rows = GLYPHS[letter].split(" ");
    bits(ctx, rows, cx - width / 2 + i * 6 * scale, y, scale, { "1": color }, assemble, 31 + i);
  });
}

function cabinet(ctx: Ctx, x: number, ground: number, body: string, trim: string, t: number) {
  const r = (dx: number, dy: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x + dx, ground + dy, w, h);
  };
  r(-17, -66, 34, 66, PALETTE.ink);
  r(-15, -64, 30, 62, body);
  r(-15, -64, 30, 9, trim);
  r(-11, -61, 22, 3, PALETTE.ink);
  r(-12, -52, 24, 20, PALETTE.ink);
  r(-10, -50, 20, 16, "#071f2b");
  const frame = Math.floor(t * 8) % 2;
  for (let i = 0; i < 3; i++) {
    r(-8 + i * 7 + frame, -48, 4, 3, PALETTE.lime);
    r(-8 + i * 7 - frame + 1, -43, 3, 2, PALETTE.pink);
  }
  r(-2 + Math.round(Math.sin(t * 11) * 6), -37, 5, 2, PALETTE.acid);
  r(-18, -29, 36, 6, trim);
  r(-10, -33, 2, 5, PALETTE.cream);
  r(-12, -35, 6, 3, PALETTE.pink);
  r(2, -28, 3, 3, PALETTE.acid);
  r(8, -28, 3, 3, PALETTE.cobalt);
  r(-8, -18, 16, 12, PALETTE.ink);
  r(-2, -14, 4, 4, PALETTE.orange);
}

function draw(frame: Frame) {
  const { ctx, w, h, t, portrait } = frame;
  const pw = Math.ceil(w / CELL);
  const ph = Math.ceil(h / CELL);
  const art = frame.scratch("pixels", pw, ph);
  art.save();
  art.translate(Math.floor(pw / 2), Math.floor(ph / 2));
  const left = -Math.ceil(pw / 2);
  const top = -Math.ceil(ph / 2);
  const horizon = portrait ? Math.round(ph * 0.1) : 14;
  const rect = (x: number, y: number, rw: number, rh: number, c: string) => {
    art.fillStyle = c;
    art.fillRect(Math.round(x), Math.round(y), Math.round(rw), Math.round(rh));
  };

  // Banded sky.
  ["#12062c", NIGHT, "#2c1263", "#4a1a86", "#7a2391"].forEach((c, i, all) => {
    const band = (horizon - top) / all.length;
    rect(left, top + i * band, pw, band + 1, c);
  });
  const stars = mulberry(4);
  for (let i = 0; i < 90; i++) {
    const x = left + stars() * pw;
    const y = top + stars() * (horizon - top);
    if ((i + Math.floor(t * 9)) % 7) rect(x, y, 1, 1, i % 5 ? PALETTE.cream : PALETTE.acid);
  }

  // Striped setting sun.
  const radius = portrait ? 34 : 42;
  for (let y = -radius; y < 0; y++) {
    const half = Math.sqrt(radius * radius - y * y);
    if (y > -radius * 0.55 && (y + Math.floor(t * 12)) % 5 === 0) continue;
    const c = y < -radius * 0.6 ? PALETTE.acid : y < -radius * 0.28 ? "#ffb21a" : PALETTE.pink;
    rect(-half, horizon + y, half * 2, 1, c);
  }

  // Perspective floor grid rushing toward the viewer.
  rect(left, horizon, pw, ph, "#0d0524");
  rect(left, horizon, pw, 1, PALETTE.lime);
  for (let i = 0; i < 14; i++) {
    const k = ((i + t * 5) % 14) / 14;
    rect(left, horizon + k * k * (ph / 2 - horizon), pw, 1, "#3dc9ff");
  }
  for (let i = -14; i <= 14; i++) {
    const steps = ph / 2 - horizon;
    for (let y = 0; y < steps; y += 1) {
      rect(i * 5 + i * 22 * (y / steps), horizon + y, 1, 1, "#3dc9ff");
    }
  }

  const assemble = outCubic(span(t, 0.03, 0.34));
  const ground = portrait ? Math.round(ph * 0.27) : 52;
  if (portrait) {
    cabinet(art, -30, horizon + 22, PALETTE.cobalt, PALETTE.pink, t);
    cabinet(art, 30, horizon + 22, PALETTE.purple, PALETTE.lime, t + 0.4);
  } else {
    cabinet(art, -80, ground - 6, PALETTE.cobalt, PALETTE.pink, t);
    cabinet(art, 80, ground - 6, PALETTE.purple, PALETTE.lime, t + 0.4);
    cabinet(art, -118, ground + 4, PALETTE.pink, PALETTE.acid, t + 0.2);
    cabinet(art, 118, ground + 4, PALETTE.orange, PALETTE.cobalt, t + 0.6);
  }

  const skin = { S: "#f0a878", K: PALETTE.ink, W: "#ffffff", B: "#233a9c", O: PALETTE.cream };
  const hop = (phase: number) => -Math.round(Math.abs(Math.sin(t * 7 + phase)) * 3);
  const size = 2;
  const players = [
    {
      x: portrait ? -39 : -48,
      colors: {
        H: "#3a1530",
        P: PALETTE.lime,
        T: PALETTE.orange,
        A: PALETTE.acid,
        C: PALETTE.cream,
      },
    },
    {
      x: portrait ? 3 : 12,
      colors: { H: PALETTE.pink, P: PALETTE.acid, T: "#12a8a0", A: PALETTE.cream, C: "#2b2145" },
    },
  ];
  players.forEach((player, i) => {
    const y = ground + (portrait ? 26 : 6) - PLAYER.length * size + hop(i * 1.6);
    bits(art, PLAYER, player.x, y, size, { ...skin, ...player.colors }, assemble, 11 + i);
  });

  // Floating invaders and hearts.
  const spots = portrait
    ? [
        [-40, -34],
        [30, -26],
        [-8, -12],
      ]
    : [
        [-92, -22],
        [74, -30],
        [-44, -6],
        [98, -2],
      ];
  spots.forEach(([x, y], i) => {
    const bob = Math.round(Math.sin(t * 6 + i * 2) * 3);
    bits(
      art,
      i % 2 ? HEART : INVADER,
      x,
      y + bob,
      1 + (i % 2),
      {
        X: [PALETTE.lime, PALETTE.pink, PALETTE.acid, "#3dc9ff"][i % 4],
      },
      assemble,
      50 + i,
    );
  });

  const titleScale = portrait ? 2 : 4;
  const titleY = top + (portrait ? 20 : 8);
  const build = outCubic(span(t, 0.06, 0.32));
  word(art, "GAMERS", 2, titleY + 2, titleScale, PALETTE.pink, build);
  word(art, "GAMERS", 0, titleY, titleScale, PALETTE.acid, build);
  if (Math.floor(t * 5) % 3 !== 2) {
    const promptY = titleY + 7 * titleScale + 6;
    art.fillStyle = "#12062c";
    art.fillRect(-34, promptY - 3, 68, 13);
    word(art, "PRESS PLAY", 0, promptY, 1, PALETTE.cream);
  }
  art.restore();

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  const dw = pw * CELL;
  const dh = ph * CELL;
  ctx.drawImage(art.canvas, -dw / 2, -dh / 2, dw, dh);
  // Glitch: a few bands jump sideways on certain beats.
  const beat = Math.floor(t * 14);
  const glitch = mulberry(beat * 97 + 3);
  if (beat % 4 === 0) {
    for (let i = 0; i < 5; i++) {
      const sy = Math.floor(glitch() * (ph - 8));
      const sh = 2 + Math.floor(glitch() * 6);
      const shift = (glitch() - 0.5) * 120;
      ctx.drawImage(art.canvas, 0, sy, pw, sh, -dw / 2 + shift, -dh / 2 + sy * CELL, dw, sh * CELL);
    }
  }
  ctx.restore();

  frame.layer("scanlines", (c) => {
    c.fillStyle = "rgba(0,0,0,0.14)";
    for (let y = -h / 2; y < h / 2; y += CELL) c.fillRect(-w / 2, y, w, 2.5);
  });
}

export const gamers: Scene = { enter: "pixel", poster: 0.9, draw };
