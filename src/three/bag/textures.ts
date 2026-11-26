/** Canvas-painted artwork for the bag: fabric, stitching, screen print and lining. */
import {
  CanvasTexture,
  ClampToEdgeWrapping,
  NoColorSpace,
  RepeatWrapping,
  SRGBColorSpace,
} from "three";
import { BRAND } from "@/data/brand";
import { PALETTE } from "@/lib/palette";
import { mulberry } from "@/lib/random";
import { BAG, HALF_ARC } from "./shape";

export interface BagFonts {
  display: string;
  body: string;
}

function canvas(width: number, height: number) {
  const el = document.createElement("canvas");
  el.width = Math.round(width);
  el.height = Math.round(height);
  const ctx = el.getContext("2d");
  if (!ctx) throw new Error("2D canvas is unavailable");
  return { el, ctx };
}

function toTexture(el: HTMLCanvasElement, { repeat = false, data = false } = {}) {
  const texture = new CanvasTexture(el);
  texture.colorSpace = data ? NoColorSpace : SRGBColorSpace;
  texture.wrapS = texture.wrapT = repeat ? RepeatWrapping : ClampToEdgeWrapping;
  texture.anisotropy = 8;
  return texture;
}

/** Woven threads plus speckle, as a translucent overlay that works on any base colour. */
function weaveOverlay(ctx: CanvasRenderingContext2D, strength: number, seed: number) {
  const size = 192;
  const tile = canvas(size, size);
  const rand = mulberry(seed);
  const cell = 6;
  for (let y = 0; y < size; y += cell) {
    for (let x = 0; x < size; x += cell) {
      const warp = (x / cell + y / cell) % 2 === 0;
      tile.ctx.fillStyle = `rgba(255,255,255,${(0.08 + rand() * 0.12) * strength})`;
      if (warp) tile.ctx.fillRect(x, y + 1, cell, 2);
      else tile.ctx.fillRect(x + 1, y, 2, cell);
      tile.ctx.fillStyle = `rgba(20,6,10,${(0.1 + rand() * 0.16) * strength})`;
      if (warp) tile.ctx.fillRect(x, y + 4, cell, 1.5);
      else tile.ctx.fillRect(x + 4, y, 1.5, cell);
    }
  }
  for (let i = 0; i < 1400; i++) {
    tile.ctx.fillStyle =
      rand() > 0.5 ? `rgba(255,244,225,${0.3 * strength})` : `rgba(30,8,16,${0.32 * strength})`;
    tile.ctx.fillRect(rand() * size, rand() * size, 1.6, 1.6);
  }
  const pattern = ctx.createPattern(tile.el, "repeat");
  if (!pattern) return;
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
}

/** A row of raised thread along the current path. */
function stitch(ctx: CanvasRenderingContext2D, path: Path2D, unit: number, thread: string) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.setLineDash([unit * 0.036, unit * 0.026]);
  ctx.lineWidth = unit * 0.012;
  ctx.translate(0, unit * 0.005);
  ctx.strokeStyle = "rgba(20,6,10,0.55)";
  ctx.stroke(path);
  ctx.translate(0, -unit * 0.007);
  ctx.strokeStyle = thread;
  ctx.stroke(path);
  ctx.restore();
}

function roundedRect(x: number, y: number, w: number, h: number, r: number) {
  const path = new Path2D();
  path.roundRect(x, y, w, h, r);
  return path;
}

function burst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outer: number,
  inner: number,
  points: number,
  color: string,
) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / (points * 2)) * Math.PI * 2;
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

/** Largest font size at which `text` fits inside the box. */
function fitFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  family: string,
  weight: number,
  maxWidth: number,
  maxCap: number,
) {
  ctx.font = `${weight} 100px ${family}`;
  const m = ctx.measureText(text);
  const size = Math.min((100 * maxWidth) / m.width, (100 * maxCap) / m.actualBoundingBoxAscent);
  ctx.font = `${weight} ${size}px ${family}`;
  return ctx.measureText(text);
}

/**
 * Two-pass screen print: a hot pink plate slightly out of register under the ink plate,
 * then pinholes knocked out of both so the weave shows through.
 */
function screenPrint(
  target: CanvasRenderingContext2D,
  fonts: BagFonts,
  cx: number,
  cy: number,
  width: number,
  height: number,
  unit: number,
) {
  const layer = canvas(target.canvas.width, target.canvas.height);
  const { ctx } = layer;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  const m = fitFont(ctx, BRAND.name, fonts.display, 400, width, height);
  const baseline = cy + m.actualBoundingBoxAscent / 2;

  ctx.fillStyle = PALETTE.pink;
  ctx.fillText(BRAND.name, cx + unit * 0.034, baseline + unit * 0.03);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(BRAND.name, cx, baseline);

  ctx.globalCompositeOperation = "destination-out";
  const rand = mulberry(41);
  const left = cx - width / 2 - unit * 0.1;
  const top = cy - height / 2 - unit * 0.1;
  for (let i = 0; i < 1700; i++) {
    ctx.fillStyle = `rgba(0,0,0,${0.2 + rand() * 0.45})`;
    ctx.beginPath();
    ctx.arc(
      left + rand() * (width + unit * 0.2),
      top + rand() * (height + unit * 0.2),
      unit * (0.001 + rand() ** 3 * 0.0048),
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  target.drawImage(layer.el, 0, 0);
}

export function paintFront(fonts: BagFonts, pxPerUnit: number) {
  const L = BAG.halfLength;
  const u = pxPerUnit;
  const { el, ctx } = canvas(2 * L * u, HALF_ARC * u);
  const X = (x: number) => (x + L) * u;
  const Y = (d: number) => d * u;
  const W = el.width;
  const H = el.height;

  ctx.fillStyle = PALETTE.orange;
  ctx.fillRect(0, 0, W, H);

  // Shade under the zipper and toward the floor, baked for an illustrated look.
  const shade = ctx.createLinearGradient(0, 0, 0, H);
  shade.addColorStop(0, "rgba(120,20,10,0.34)");
  shade.addColorStop(0.09, "rgba(120,20,10,0)");
  shade.addColorStop(0.35, "rgba(255,190,60,0.16)");
  shade.addColorStop(0.62, "rgba(255,190,60,0)");
  shade.addColorStop(1, "rgba(91,10,70,0.55)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, W, H);

  // Purple base panel.
  ctx.fillStyle = PALETTE.purple;
  ctx.fillRect(0, Y(2.3), W, H - Y(2.3));
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(0, Y(2.3), W, u * 0.025);
  for (const d of [2.355, 2.41]) {
    const line = new Path2D();
    line.moveTo(0, Y(d));
    line.lineTo(W, Y(d));
    stitch(ctx, line, u, PALETTE.acid);
  }

  // End bands.
  for (const x of [-1.62, 1.5]) {
    ctx.fillStyle = "rgba(20,6,10,0.28)";
    ctx.fillRect(X(x) + u * 0.02, 0, u * 0.12, H);
    ctx.fillStyle = PALETTE.purple;
    ctx.fillRect(X(x), 0, u * 0.12, H);
    for (const offset of [0.022, 0.098]) {
      const line = new Path2D();
      line.moveTo(X(x + offset), 0);
      line.lineTo(X(x + offset), H);
      stitch(ctx, line, u, PALETTE.cream);
    }
  }

  // Seam beside the zipper.
  const seam = new Path2D();
  seam.moveTo(0, Y(0.17));
  seam.lineTo(W, Y(0.17));
  stitch(ctx, seam, u, PALETTE.acid);

  // Handle anchor patches.
  for (const x of [-0.7, 0.7]) {
    const px = X(x) - u * 0.13;
    const py = Y(0.36);
    ctx.fillStyle = "rgba(20,6,10,0.35)";
    ctx.fill(roundedRect(px + u * 0.012, py + u * 0.02, u * 0.26, u * 0.32, u * 0.035));
    ctx.fillStyle = PALETTE.cobalt;
    ctx.fill(roundedRect(px, py, u * 0.26, u * 0.32, u * 0.035));
    const box = roundedRect(px + u * 0.03, py + u * 0.03, u * 0.2, u * 0.26, u * 0.02);
    box.moveTo(px + u * 0.03, py + u * 0.03);
    box.lineTo(px + u * 0.23, py + u * 0.29);
    box.moveTo(px + u * 0.23, py + u * 0.03);
    box.lineTo(px + u * 0.03, py + u * 0.29);
    stitch(ctx, box, u, PALETTE.cream);
  }

  // Front panel.
  const panel = { x: X(-1.38), y: Y(0.76), w: u * 2.76, h: u * 1.38, r: u * 0.2 };
  ctx.fillStyle = "rgba(60,6,20,0.38)";
  ctx.fill(roundedRect(panel.x + u * 0.02, panel.y + u * 0.045, panel.w, panel.h, panel.r));
  const face = roundedRect(panel.x, panel.y, panel.w, panel.h, panel.r);
  ctx.fillStyle = PALETTE.cream;
  ctx.fill(face);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = u * 0.04;
  ctx.stroke(face);
  stitch(
    ctx,
    roundedRect(
      panel.x + u * 0.06,
      panel.y + u * 0.06,
      panel.w - u * 0.12,
      panel.h - u * 0.12,
      panel.r - u * 0.05,
    ),
    u,
    PALETTE.purple,
  );

  // Eyebrow line.
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.letterSpacing = `${u * 0.022}px`;
  fitFont(ctx, BRAND.printTop, fonts.body, 800, u * 2.05, u * 0.105);
  ctx.fillStyle = PALETTE.purple;
  ctx.fillText(BRAND.printTop, X(0), Y(0.98));
  ctx.letterSpacing = "0px";

  screenPrint(ctx, fonts, X(0), Y(1.38), u * 2.42, u * 0.6, u);

  // Printed colour bars with the closing line.
  const bars = [PALETTE.pink, PALETTE.orange, PALETTE.cobalt, PALETTE.purple];
  bars.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect(X(-1.2) + i * u * 0.012, Y(1.76 + i * 0.045), u * (2.4 - i * 0.024), u * 0.03);
  });
  ctx.letterSpacing = `${u * 0.045}px`;
  const m = fitFont(ctx, BRAND.printBottom, fonts.body, 800, u * 1.5, u * 0.085);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(BRAND.printBottom, X(0), Y(2.04));
  ctx.letterSpacing = "0px";
  for (const dir of [-1, 1]) {
    burst(
      ctx,
      X(0) + dir * (m.width / 2 + u * 0.17),
      Y(2.0),
      u * 0.075,
      u * 0.032,
      8,
      PALETTE.pink,
    );
  }

  weaveOverlay(ctx, 0.72, 7);
  return toTexture(el);
}

export function paintBack(pxPerUnit: number) {
  const L = BAG.halfLength;
  const u = pxPerUnit;
  const { el, ctx } = canvas(2 * L * u, HALF_ARC * u);
  ctx.fillStyle = PALETTE.orange;
  ctx.fillRect(0, 0, el.width, el.height);
  ctx.save();
  ctx.translate(el.width / 2, u * 1.45);
  for (let i = 6; i > 0; i--) {
    ctx.beginPath();
    ctx.arc(0, 0, u * i * 0.13, 0, Math.PI * 2);
    ctx.fillStyle = [PALETTE.cream, PALETTE.pink, PALETTE.purple][i % 3];
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = PALETTE.purple;
  ctx.fillRect(0, u * 2.3, el.width, el.height);
  const seam = new Path2D();
  seam.moveTo(0, u * 0.17);
  seam.lineTo(el.width, u * 0.17);
  stitch(ctx, seam, u, PALETTE.acid);
  weaveOverlay(ctx, 0.72, 11);
  return toTexture(el);
}

export function paintCap(size: number) {
  const { el, ctx } = canvas(size, size);
  const c = size / 2;
  const u = size / 1.7;
  ctx.fillStyle = PALETTE.purple;
  ctx.fillRect(0, 0, size, size);

  const ring = (r: number) => {
    const p = new Path2D();
    p.ellipse(c, c, r * size, r * size, 0, 0, Math.PI * 2);
    return p;
  };
  stitch(ctx, ring(0.43), u, PALETTE.acid);

  ctx.fillStyle = "rgba(20,6,10,0.3)";
  ctx.fill(ring(0.315));
  ctx.fillStyle = PALETTE.acid;
  ctx.fill(ring(0.3));
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = u * 0.035;
  ctx.stroke(ring(0.3));
  stitch(ctx, ring(0.265), u, PALETTE.ink);
  burst(ctx, c, c, size * 0.21, size * 0.095, 12, PALETTE.pink);
  ctx.beginPath();
  ctx.arc(c, c, size * 0.07, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.ink;
  ctx.fill();

  weaveOverlay(ctx, 0.7, 19);
  return toTexture(el);
}

/** The inside of the bag: a loud printed lining. */
export function paintLining(width: number) {
  const { el, ctx } = canvas(width, width * 0.85);
  ctx.fillStyle = PALETTE.acid;
  ctx.fillRect(0, 0, el.width, el.height);
  const colors = [PALETTE.pink, PALETTE.purple, PALETTE.orange, PALETTE.cobalt];
  const step = el.height / 9;
  for (let i = -1; i < 11; i++) {
    ctx.beginPath();
    for (let x = 0; x <= el.width; x += 8) {
      const y = i * step + Math.sin((x / el.width) * Math.PI * 10 + i * 1.3) * step * 0.42;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = colors[(i + 4) % colors.length];
    ctx.lineWidth = step * 0.34;
    ctx.stroke();
  }
  const rand = mulberry(5);
  for (let i = 0; i < 70; i++) {
    burst(
      ctx,
      rand() * el.width,
      rand() * el.height,
      step * 0.28,
      step * 0.11,
      6,
      rand() > 0.5 ? PALETTE.cream : PALETTE.ink,
    );
  }
  weaveOverlay(ctx, 0.5, 23);
  return toTexture(el);
}

export function paintWebbing() {
  const { el, ctx } = canvas(512, 64);
  ctx.fillStyle = PALETTE.cobalt;
  ctx.fillRect(0, 0, 512, 64);
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(0, 23, 512, 6);
  ctx.fillRect(0, 35, 512, 6);
  ctx.fillStyle = "rgba(10,6,30,0.35)";
  for (let x = 0; x < 512; x += 8) ctx.fillRect(x, 0, 3, 64);
  const rows = new Path2D();
  for (const y of [8, 56]) {
    rows.moveTo(0, y);
    rows.lineTo(512, y);
  }
  stitch(ctx, rows, 260, PALETTE.acid);
  const texture = toTexture(el, { repeat: true });
  texture.repeat.set(3, 1);
  return texture;
}

export function paintTag(fonts: BagFonts) {
  const { el, ctx } = canvas(256, 400);
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(0, 0, 256, 400);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 12;
  ctx.strokeRect(6, 6, 244, 388);
  ctx.beginPath();
  ctx.arc(128, 52, 20, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.ink;
  ctx.fill();
  burst(ctx, 128, 170, 70, 30, 10, PALETTE.pink);
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = "center";
  fitFont(ctx, "ALL", fonts.display, 400, 190, 66);
  ctx.fillText("ALL", 128, 312);
  fitFont(ctx, "ABOARD", fonts.display, 400, 200, 52);
  ctx.fillText("ABOARD", 128, 374);
  return toTexture(el);
}

/** Soft elliptical contact shadow. */
export function paintShadow() {
  const { el, ctx } = canvas(256, 256);
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, "rgba(38,10,48,0.75)");
  g.addColorStop(0.55, "rgba(38,10,48,0.4)");
  g.addColorStop(1, "rgba(38,10,48,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return toTexture(el);
}

/** Tileable canvas-weave normal map. */
export function weaveNormalMap() {
  const size = 256;
  const threads = 32;
  const { el, ctx } = canvas(size, size);
  const rand = mulberry(3);
  const noise = Float32Array.from({ length: size * size }, () => rand());
  const height = (x: number, y: number) => {
    const px = (x + size) % size;
    const py = (y + size) % size;
    const cellX = (px / size) * threads;
    const cellY = (py / size) * threads;
    const warp = (Math.floor(cellX) + Math.floor(cellY)) % 2 === 0;
    const across = warp ? cellY % 1 : cellX % 1;
    return Math.sin(across * Math.PI) * 0.85 + noise[py * size + px] * 0.35;
  };
  const image = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (height(x + 1, y) - height(x - 1, y)) * 1.1;
      const dy = (height(x, y + 1) - height(x, y - 1)) * 1.1;
      const len = Math.hypot(dx, dy, 1);
      const i = (y * size + x) * 4;
      image.data[i] = ((-dx / len) * 0.5 + 0.5) * 255;
      image.data[i + 1] = ((dy / len) * 0.5 + 0.5) * 255;
      image.data[i + 2] = ((1 / len) * 0.5 + 0.5) * 255;
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return toTexture(el, { repeat: true, data: true });
}
