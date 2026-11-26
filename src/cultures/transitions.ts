/**
 * How one world turns into the next. Each draws onto the visible canvas in device pixels,
 * from the outgoing picture `from` to the incoming picture `to`, at progress p (0 to 1).
 * At p = 1 the incoming picture covers the whole frame.
 */
import { PALETTE } from "@/lib/palette";
import { mulberry } from "@/lib/random";
import { clamp01, inOut, lerp, outCubic, polygon, radialPath, TAU } from "./kit";
import type { Surface } from "./studio";
import type { TransitionName } from "./types";

interface Shot {
  out: Surface;
  from: Surface | null;
  to: Surface;
  p: number;
  scratch: Surface;
}

/** Draws the incoming picture inside `path`, with coloured bands around its edge. */
function reveal({ out, to }: Shot, path: Path2D, bands: [string, number][]) {
  const { ctx } = out;
  ctx.save();
  ctx.lineJoin = "round";
  let width = bands.reduce((sum, [, w]) => sum + w, 0);
  for (const [color, w] of bands) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width * 2;
    ctx.stroke(path);
    width -= w;
  }
  ctx.clip(path);
  ctx.drawImage(to.canvas, 0, 0);
  ctx.restore();
}

/** The mouth of the tunnel widens into the first world. */
function iris(shot: Shot) {
  const { width: W, height: H } = shot.out.canvas;
  const reach = Math.hypot(W, H) / 2;
  const path = new Path2D();
  const r = inOut(shot.p) * reach * 1.04;
  radialPath(path, W / 2, H / 2, (a) => r * (1 + 0.05 * (1 - shot.p) * Math.sin(a * 6)));
  const band = reach * 0.035 * (1 - shot.p);
  reveal(shot, path, [
    [PALETTE.acid, band],
    [PALETTE.pink, band],
    [PALETTE.cream, band],
  ]);
}

/** Hard-edged geometry swells and softens into liquid psychedelic blobs. */
function morph(shot: Shot) {
  const { width: W, height: H } = shot.out.canvas;
  const { p } = shot;
  const reach = Math.hypot(W, H);
  const path = new Path2D();
  const seeds: [number, number, number, number][] = [
    [0.5, 0.52, 4, 0],
    [0.16, 0.24, 3, 0.05],
    [0.84, 0.2, 6, 0.1],
    [0.2, 0.82, 5, 0.14],
    [0.83, 0.8, 4, 0.08],
  ];
  for (const [x, y, sides, delay] of seeds) {
    const k = clamp01((p - delay) / (1 - delay));
    if (k <= 0) continue;
    const radius = k ** 1.7 * reach * (x === 0.5 ? 0.66 : 0.34);
    const slice = TAU / sides;
    radialPath(path, x * W, y * H, (a) => {
      const turned = a + p * 2.4;
      const local = (((turned % slice) + slice) % slice) - slice / 2;
      const hard = Math.cos(slice / 2) / Math.cos(local);
      const soft = 1 + 0.2 * Math.sin(a * 7 + p * 11);
      return radius * lerp(hard * 1.15, soft, Math.min(1, k * 1.6));
    });
  }
  const band = Math.min(W, H) * 0.025 * (1 - p);
  reveal(shot, path, [
    [PALETTE.acid, band],
    [PALETTE.purple, band],
    [PALETTE.pink, band],
  ]);
}

/** A flowing ribbon becomes a sound wave and opens until it fills the frame. */
function wave(shot: Shot) {
  const { width: W, height: H } = shot.out.canvas;
  const { p } = shot;
  const open = p ** 2.2 * H * 0.9;
  const spike = H * 0.11 * (1 - p);
  const edge = (x: number, dir: number) => {
    const u = x / W;
    const flow = Math.sin(u * 9 + p * 8) * spike;
    const audio =
      Math.abs(Math.sin(u * 73 + dir)) * Math.sin(u * Math.PI) * spike * 2.2 * clamp01(p * 2);
    const lead = clamp01(p * 3.2 - u * 1.4);
    return H / 2 + flow + dir * (open + audio + H * 0.012) * lead;
  };
  const path = new Path2D();
  const step = W / 160;
  for (let x = -step; x <= W + step; x += step) path.lineTo(x, edge(x, -1));
  for (let x = W + step; x >= -step; x -= step) path.lineTo(x, edge(x, 1));
  path.closePath();
  const band = H * 0.02 * (1 - p);
  reveal(shot, path, [
    ["#171033", band],
    ["#ff3d8f", band],
    [PALETTE.acid, band],
  ]);
}

/** The picture breaks into ever larger pixels, which flip to the next world from the centre. */
function pixel({ out, from, to, p, scratch }: Shot) {
  const { ctx } = out;
  const { width: W, height: H } = out.canvas;
  const cell = Math.ceil(Math.max(W, H) / 22);
  if (from) {
    const block = Math.max(1, cell * clamp01(p * 2.2));
    const sw = Math.max(1, Math.round(W / block));
    const sh = Math.max(1, Math.round(H / block));
    scratch.ctx.clearRect(0, 0, sw, sh);
    scratch.ctx.drawImage(from.canvas, 0, 0, sw, sh);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(scratch.canvas, 0, 0, sw, sh, 0, 0, W, H);
    ctx.imageSmoothingEnabled = true;
  }
  const rand = mulberry(71);
  const far = Math.hypot(W, H) / 2;
  const accents = [PALETTE.lime, PALETTE.pink, "#3dc9ff", PALETTE.acid];
  for (let y = 0; y < H; y += cell) {
    for (let x = 0; x < W; x += cell) {
      const distance = Math.hypot(x + cell / 2 - W / 2, y + cell / 2 - H / 2) / far;
      const due = 0.18 + distance * 0.5 + rand() * 0.22;
      const since = p - due;
      if (since < -0.07) continue;
      if (since < 0) {
        ctx.fillStyle = accents[Math.floor((x + y) / cell) % accents.length];
        ctx.fillRect(x, y, cell, cell);
      } else {
        const w = Math.min(cell, W - x);
        const h = Math.min(cell, H - y);
        ctx.drawImage(to.canvas, x, y, w, h, x, y, w, h);
      }
    }
  }
  if (p >= 0.985) ctx.drawImage(to.canvas, 0, 0);
}

/** The outgoing picture shatters into coloured shards that spin away. */
function shatter({ out, from, to, p }: Shot) {
  const { ctx } = out;
  const { width: W, height: H } = out.canvas;
  ctx.drawImage(to.canvas, 0, 0);
  if (!from) return;
  const columns = W > H ? 7 : 4;
  const rows = W > H ? 4 : 7;
  const cw = W / columns;
  const ch = H / rows;
  const rand = mulberry(23);
  const colors = [PALETTE.pink, PALETTE.acid, PALETTE.cobalt, PALETTE.orange, PALETTE.lime];
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const x = column * cw;
      const y = row * ch;
      const halves: [number, number][][] = [
        [
          [x, y],
          [x + cw, y],
          [x, y + ch],
        ],
        [
          [x + cw, y],
          [x + cw, y + ch],
          [x, y + ch],
        ],
      ];
      for (const shard of halves) {
        const cx = (shard[0][0] + shard[1][0] + shard[2][0]) / 3;
        const cy = (shard[0][1] + shard[1][1] + shard[2][1]) / 3;
        const delay = (Math.hypot(cx - W / 2, cy - H / 2) / Math.hypot(W, H)) * 0.35;
        const k = clamp01((p - delay) / (1 - delay));
        const fly = k ** 2;
        const spin = (rand() - 0.5) * 5;
        const tint = colors[Math.floor(rand() * colors.length)];
        if (k >= 1) continue;
        ctx.save();
        ctx.translate(cx + (cx - W / 2) * fly * 2.2, cy + (cy - H / 2) * fly * 2.2);
        ctx.rotate(spin * fly);
        ctx.scale(1 - fly * 0.75, 1 - fly * 0.75);
        ctx.translate(-cx, -cy);
        const path = new Path2D();
        shard.forEach(([sx, sy], i) => (i ? path.lineTo(sx, sy) : path.moveTo(sx, sy)));
        path.closePath();
        ctx.save();
        ctx.clip(path);
        ctx.drawImage(from.canvas, 0, 0);
        ctx.restore();
        ctx.globalAlpha = clamp01(k * 2.4);
        polygon(ctx, shard, tint);
        ctx.restore();
      }
    }
  }
}

/** Broad painted strokes sweep across and leave the next picture behind them. */
function brush({ out, to, p, scratch }: Shot) {
  const { ctx } = out;
  const { width: W, height: H } = out.canvas;
  if (scratch.canvas.width !== W || scratch.canvas.height !== H) {
    scratch.canvas.width = W;
    scratch.canvas.height = H;
  }
  const mask = scratch.ctx;
  const strokes = 5;
  const thick = (H / strokes) * 1.5;
  const paintStrokes = (c: CanvasRenderingContext2D, grow: number) => {
    const rand = mulberry(5);
    c.lineCap = "round";
    for (let i = 0; i < strokes; i++) {
      const k = outCubic(clamp01((p - i * 0.07) / 0.66));
      if (k <= 0) continue;
      const dir = i % 2 ? -1 : 1;
      const y = ((i + 0.5) / strokes) * H;
      // Bristles: parallel lines of uneven length make a dry, ragged end.
      for (let b = 0; b < 12; b++) {
        const off = (b / 11 - 0.5) * thick * 0.86;
        const end = Math.min(1, k * (1 + rand() * 0.35));
        const start = dir > 0 ? -thick : W + thick;
        const stop = start + dir * (W + thick * 2) * end;
        c.lineWidth = thick / 7 + grow;
        c.beginPath();
        c.moveTo(start, y + off + dir * H * 0.05);
        c.quadraticCurveTo(
          (start + stop) / 2,
          y + off - dir * H * 0.07,
          stop,
          y + off - dir * H * 0.02,
        );
        c.stroke();
      }
    }
  };

  ctx.save();
  ctx.strokeStyle = "#e8a11c";
  paintStrokes(ctx, thick * 0.12);
  ctx.restore();

  mask.save();
  mask.globalCompositeOperation = "source-over";
  mask.clearRect(0, 0, W, H);
  mask.strokeStyle = "#000";
  paintStrokes(mask, 0);
  mask.globalCompositeOperation = "source-in";
  mask.drawImage(to.canvas, 0, 0);
  mask.restore();
  ctx.drawImage(scratch.canvas, 0, 0);

  // Close any slivers left between bristles.
  const settle = clamp01((p - 0.78) / 0.22);
  if (settle > 0) {
    ctx.save();
    ctx.globalAlpha = settle;
    ctx.drawImage(to.canvas, 0, 0);
    ctx.restore();
  }
}

export const TRANSITIONS: Record<TransitionName, (shot: Shot) => void> = {
  iris,
  morph,
  wave,
  pixel,
  shatter,
  brush,
};
