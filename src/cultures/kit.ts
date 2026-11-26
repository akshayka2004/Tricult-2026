/** Small drawing helpers shared by the culture scenes and transitions. */
import { mulberry } from "@/lib/random";

export type Ctx = CanvasRenderingContext2D;
export type P = [number, number];

export const TAU = Math.PI * 2;
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Progress of `t` through the window that starts at `from` and lasts `duration`. */
export const span = (t: number, from: number, duration: number) => clamp01((t - from) / duration);
export const outCubic = (t: number) => 1 - (1 - t) ** 3;
export const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const outBack = (t: number) => {
  const c = 1.9;
  return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2;
};

export function circle(ctx: Ctx, x: number, y: number, r: number, fill: string) {
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0, r), 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function ellipse(
  ctx: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string,
  rotation = 0,
) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rotation, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function polygon(ctx: Ctx, points: P[], fill: string) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function line(ctx: Ctx, points: P[], color: string, width: number) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
}

export function starPath(
  x: number,
  y: number,
  outer: number,
  inner: number,
  points: number,
  turn = 0,
) {
  const path = new Path2D();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / (points * 2)) * TAU + turn;
    path.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  path.closePath();
  return path;
}

/** Closed outline whose radius is a function of angle. */
export function radialPath(
  path: Path2D,
  x: number,
  y: number,
  radius: (angle: number) => number,
  steps = 90,
) {
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * TAU;
    const r = radius(a);
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) path.moveTo(px, py);
    else path.lineTo(px, py);
  }
  path.closePath();
}

const patterns = new Map<string, HTMLCanvasElement>();

/** Screen-print dots as a repeating fill. */
export function halftone(ctx: Ctx, color: string, spacing: number, radius: number) {
  const key = `${color}|${spacing}|${radius}`;
  let tile = patterns.get(key);
  if (!tile) {
    tile = document.createElement("canvas");
    tile.width = tile.height = spacing * 2;
    const t = tile.getContext("2d") as Ctx;
    for (const [x, y] of [
      [0, 0],
      [2, 0],
      [0, 2],
      [2, 2],
      [1, 1],
    ])
      circle(t, x * spacing, y * spacing, radius, color);
    patterns.set(key, tile);
  }
  return ctx.createPattern(tile, "repeat") as CanvasPattern;
}

/** A jagged hand-torn edge between two points. */
export function tornPath(points: P[], roughness: number, seed: number) {
  const rand = mulberry(seed);
  const path = new Path2D();
  points.forEach((from, i) => {
    const to = points[(i + 1) % points.length];
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const steps = Math.max(2, Math.round(length / 22));
    const nx = -(to[1] - from[1]) / (length || 1);
    const ny = (to[0] - from[0]) / (length || 1);
    for (let s = 0; s < steps; s++) {
      const k = s / steps;
      const jitter = s === 0 ? 0 : (rand() - 0.5) * roughness;
      const x = lerp(from[0], to[0], k) + nx * jitter;
      const y = lerp(from[1], to[1], k) + ny * jitter;
      if (i === 0 && s === 0) path.moveTo(x, y);
      else path.lineTo(x, y);
    }
  });
  path.closePath();
  return path;
}

/** Sets the largest font that fits `width`, capped at `maxSize`, and returns the size. */
export function fitFont(
  ctx: Ctx,
  text: string,
  family: string,
  weight: number,
  width: number,
  maxSize: number,
) {
  ctx.font = `${weight} 100px ${family}`;
  const size = Math.min(maxSize, (100 * width) / ctx.measureText(text).width);
  ctx.font = `${weight} ${size}px ${family}`;
  return size;
}

/**
 * Baseline that centres the capitals of `text` on y. Canvas "middle" centres the em box,
 * which sits tall display faces too high.
 */
export function capBaseline(ctx: Ctx, text: string, y: number) {
  ctx.textBaseline = "alphabetic";
  return y + ctx.measureText(text).actualBoundingBoxAscent / 2;
}

/** Small category label on a solid tab. */
export function tag(
  ctx: Ctx,
  text: string,
  family: string,
  x: number,
  y: number,
  fill: string,
  color: string,
) {
  ctx.save();
  ctx.font = `800 30px ${family}`;
  ctx.letterSpacing = "6px";
  const width = ctx.measureText(text).width + 40;
  ctx.fillStyle = fill;
  ctx.fillRect(x - width / 2, y - 28, width, 56);
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + 3, y + 2);
  ctx.restore();
}
