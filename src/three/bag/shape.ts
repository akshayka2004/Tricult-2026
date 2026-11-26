/**
 * Pure maths for the duffel: a superellipse cross-section swept along X, split along the top
 * into a front and a back half. Every part of the bag (fabric, tape, teeth, slider, handle
 * anchors) samples `surfacePoint`, so they stay attached while the zipper opens.
 */
import type { Vector3 } from "three";

export const BAG = {
  halfLength: 1.75,
  halfDepth: 0.82,
  top: 0.92,
  bottom: 0.78,
  /** Zipper runs from -zipHalf to +zipHalf. */
  zipHalf: 1.52,
  /** Surface distance from the zipper over which fabric is dragged open. */
  lipReach: 1.35,
  gapZip: 0.34,
  gapSpread: 0.3,
} as const;

/** 1 is the front (+Z), -1 the back. */
export type Side = 1 | -1;

export interface Opening {
  zip: number;
  spread: number;
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const SAMPLES = 720;
const table = (() => {
  const z = new Float32Array(SAMPLES + 1);
  const y = new Float32Array(SAMPLES + 1);
  const arc = new Float32Array(SAMPLES + 1);
  for (let i = 0; i <= SAMPLES; i++) {
    const theta = (i / SAMPLES) * Math.PI;
    const s = Math.sin(theta);
    const c = Math.cos(theta);
    // Rounder shoulder on top, squarer base underneath.
    const n = 4.6 + (2.5 - 4.6) * smoothstep(-0.45, 0.45, c);
    z[i] = BAG.halfDepth * Math.pow(Math.max(0, s), 2 / n);
    y[i] = (c >= 0 ? BAG.top : BAG.bottom) * Math.sign(c) * Math.pow(Math.abs(c), 2 / n);
    if (i > 0) arc[i] = arc[i - 1] + Math.hypot(z[i] - z[i - 1], y[i] - y[i - 1]);
  }
  return { z, y, arc };
})();

/** Surface distance from the zipper line down to the middle of the base. */
export const HALF_ARC: number = table.arc[SAMPLES];

function sectionAt(d: number): [number, number] {
  const target = Math.min(HALF_ARC, Math.max(0, d));
  let lo = 0;
  let hi = SAMPLES;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (table.arc[mid] <= target) lo = mid;
    else hi = mid;
  }
  const span = table.arc[hi] - table.arc[lo];
  const t = span > 0 ? (target - table.arc[lo]) / span : 0;
  return [
    table.z[lo] + (table.z[hi] - table.z[lo]) * t,
    table.y[lo] + (table.y[hi] - table.y[lo]) * t,
  ];
}

export const sliderX = (zip: number) => -BAG.zipHalf + 2 * BAG.zipHalf * zip;

/** Half-width of the open mouth at position x. Zero ahead of the slider. */
export function gapAt(x: number, { zip, spread }: Opening): number {
  if (zip <= 0.0005) return 0;
  const end = sliderX(zip);
  if (x <= -BAG.zipHalf || x >= end) return 0;
  const span = end + BAG.zipHalf;
  const p = (x + BAG.zipHalf) / span;
  const shape = Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(p, 0.85))), 0.7);
  const growth = Math.pow(Math.min(1, span / (2 * BAG.zipHalf)), 0.6);
  return (BAG.gapZip + BAG.gapSpread * spread) * growth * shape;
}

/** Soft canvas slouch. A function of 3D position, so the two halves meet exactly. */
function wrinkle(x: number, y: number, z: number): number {
  const q = Math.abs(x) / BAG.halfLength;
  const broad = Math.sin(x * 4.1 + y * 3.3 + z * 1.7) * Math.sin(y * 5.2 - x * 1.9 + z * 3.1);
  const folds = Math.sin(y * 13 + Math.abs(x) * 9 + Math.abs(z) * 4) * smoothstep(0.62, 0.86, q);
  const creases = Math.sin(x * 11 + y * 2) * smoothstep(-0.2, -0.65, y);
  return broad * 0.014 + folds * 0.011 + creases * 0.006;
}

/** Position on the fabric at length x, surface distance d from the zipper, on one half. */
export function surfacePoint(
  x: number,
  side: Side,
  d: number,
  opening: Opening,
  out: Vector3,
): Vector3 {
  const [z0, y0] = sectionAt(d);
  const q = Math.min(1, Math.abs(x) / BAG.halfLength);
  const taper = 1 - 0.05 * q * q - 0.15 * Math.pow(smoothstep(0.82, 1, q), 1.5);

  let y =
    y0 >= 0 ? y0 * taper - 0.07 * (1 - q * q) * (y0 / BAG.top) ** 2 : y0 * (1 - (1 - taper) * 0.35);
  let z = z0 * taper * (1 - 0.07 * Math.max(0, y0 / BAG.top));

  const w = wrinkle(x, y, side * z) * smoothstep(0.1, 0.5, d);
  z *= 1 + w;
  y *= 1 + w * 0.6;
  z *= side;

  const gap = gapAt(x, opening);
  if (gap > 0) {
    const pull = Math.max(0, 1 - d / BAG.lipReach) ** 2;
    z += side * gap * pull;
    y += -gap * pull * 0.3 + gap * 0.12 * Math.exp(-((d / 0.14) ** 2));
  }
  return out.set(x, y, z);
}
