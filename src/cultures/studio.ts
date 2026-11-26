/** Paints any scene into any canvas, handling framing and per-size caches. */
import type { CultureId } from "@/data/cultures";
import { SCENES } from "./registry";
import type { CultureFonts, Frame } from "./types";

export function loadCultureFonts(fonts: CultureFonts) {
  return Promise.all([
    document.fonts.load(`400 100px ${fonts.display}`),
    document.fonts.load(`800 100px ${fonts.body}`),
    document.fonts.load(`400 100px ${fonts.groovy}`),
  ]);
}

export function createCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas is unavailable");
  return { canvas, ctx };
}

export type Surface = ReturnType<typeof createCanvas>;

/** Design-unit framing for a target of the given pixel size. */
function framing(width: number, height: number) {
  const portrait = width < height;
  const unit = portrait
    ? Math.min(width / 640, height / 1100)
    : Math.min(height / 900, width / 1300);
  return { portrait, unit, w: width / unit, h: height / unit };
}

export function createStudio(fonts: CultureFonts) {
  const layers = new Map<string, HTMLCanvasElement>();
  const scratches = new Map<string, Surface>();

  function paint(target: Surface, id: CultureId, t: number) {
    const { canvas, ctx } = target;
    const { width, height } = canvas;
    const { portrait, unit, w, h } = framing(width, height);
    const place = (c: CanvasRenderingContext2D) =>
      c.setTransform(unit, 0, 0, unit, width / 2, height / 2);

    const frame: Frame = {
      ctx,
      w,
      h,
      portrait,
      t: Math.max(0, t),
      fonts,
      layer(key, painter) {
        const full = `${id}|${key}|${width}x${height}`;
        let cached = layers.get(full);
        if (!cached) {
          const surface = createCanvas(width, height);
          place(surface.ctx);
          painter(surface.ctx);
          cached = surface.canvas;
          layers.set(full, cached);
        }
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(cached, 0, 0);
        ctx.restore();
      },
      scratch(key, sw, sh) {
        let surface = scratches.get(key);
        if (!surface || surface.canvas.width !== sw || surface.canvas.height !== sh) {
          surface = createCanvas(sw, sh);
          scratches.set(key, surface);
        }
        surface.ctx.setTransform(1, 0, 0, 1, 0, 0);
        surface.ctx.clearRect(0, 0, sw, sh);
        return surface.ctx;
      },
    };

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, width, height);
    place(ctx);
    SCENES[id].draw(frame);
    ctx.restore();
  }

  return {
    paint,
    /** Releases canvas memory. */
    dispose() {
      for (const canvas of layers.values()) canvas.width = canvas.height = 0;
      for (const { canvas } of scratches.values()) canvas.width = canvas.height = 0;
      layers.clear();
      scratches.clear();
    },
  };
}
