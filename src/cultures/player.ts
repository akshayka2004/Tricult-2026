/**
 * Plays the cultural journey and the final reveal on one canvas. The picture is a pure
 * function of the master timeline, so playback, scrubbing and tests see identical frames.
 */
import { CULTURE_AT, CULTURE_TIMING, REVEAL_AT, TILE_BORDER } from "@/animations/animationConfig";
import type { IntroState } from "@/animations/introState";
import { CULTURES, type CultureId } from "@/data/cultures";
import { PALETTE } from "@/lib/palette";
import { canvasRatio } from "@/lib/device";
import { clamp01, inOut, lerp, outCubic } from "./kit";
import { SCENES } from "./registry";
import { createCanvas, createStudio, loadCultureFonts, type Surface } from "./studio";
import { TRANSITIONS } from "./transitions";
import type { CultureFonts } from "./types";

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Draws `source` into `box`, cropping rather than stretching. */
function cover(ctx: CanvasRenderingContext2D, source: HTMLCanvasElement, box: Box) {
  const scale = Math.max(box.w / source.width, box.h / source.height);
  const sw = box.w / scale;
  const sh = box.h / scale;
  ctx.drawImage(
    source,
    (source.width - sw) / 2,
    (source.height - sh) / 2,
    sw,
    sh,
    box.x,
    box.y,
    box.w,
    box.h,
  );
}

const mix = (a: Box, b: Box, k: number): Box => ({
  x: lerp(a.x, b.x, k),
  y: lerp(a.y, b.y, k),
  w: lerp(a.w, b.w, k),
  h: lerp(a.h, b.h, k),
});

export async function createPlayer(canvas: HTMLCanvasElement, fonts: CultureFonts) {
  await loadCultureFonts(fonts);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("2D canvas is unavailable");
  const main: Surface = { canvas, ctx: context };
  const studio = createStudio(fonts);
  const from = createCanvas(1, 1);
  const to = createCanvas(1, 1);
  const scratch = createCanvas(1, 1);
  const posters = new Map<string, HTMLCanvasElement>();
  let finale: HTMLCanvasElement | null = null;

  const startOf = (index: number) => CULTURE_AT(index) - CULTURE_TIMING.transition / 2;

  function resize() {
    const { clientWidth, clientHeight } = canvas;
    const ratio = canvasRatio(clientWidth, clientHeight);
    const width = Math.round(clientWidth * ratio);
    const height = Math.round(clientHeight * ratio);
    if (width < 1 || height < 1 || (canvas.width === width && canvas.height === height)) return;
    for (const target of [canvas, from.canvas, to.canvas, scratch.canvas]) {
      target.width = width;
      target.height = height;
    }
    studio.dispose();
    posters.clear();
    finale = null;
  }

  function poster(id: CultureId, width: number, height: number) {
    const key = `${id}|${width}x${height}`;
    let cached = posters.get(key);
    if (!cached) {
      const surface = createCanvas(width, height);
      // A throwaway studio keeps tile-sized layers out of the full-screen cache.
      const small = createStudio(fonts);
      small.paint(surface, id, SCENES[id].poster);
      small.dispose();
      cached = surface.canvas;
      posters.set(key, cached);
    }
    return cached;
  }

  function journey(time: number) {
    const last = CULTURES.length - 1;
    const index = Math.min(last, Math.floor((time - startOf(0)) / CULTURE_TIMING.slot));
    const local = time - startOf(index);
    const { id } = CULTURES[index];
    const p = local / CULTURE_TIMING.transition;
    if (p >= 1) {
      studio.paint(main, id, local);
      return;
    }
    studio.paint(to, id, local);
    main.ctx.clearRect(0, 0, canvas.width, canvas.height);
    let outgoing: Surface | null = null;
    if (index > 0) {
      studio.paint(from, CULTURES[index - 1].id, time - startOf(index - 1));
      outgoing = from;
      main.ctx.drawImage(from.canvas, 0, 0);
    }
    TRANSITIONS[SCENES[id].enter]({
      out: main,
      from: outgoing,
      to,
      p: clamp01(p),
      scratch,
    });
  }

  /** The camera pulls back: every world becomes a poster arranged around the wordmark. */
  function finalReveal(p: number) {
    const { ctx } = main;
    const bounds = canvas.getBoundingClientRect();
    const sx = canvas.width / (bounds.width || 1);
    const full: Box = { x: 0, y: 0, w: canvas.width, h: canvas.height };
    const lastIndex = CULTURES.length - 1;
    if (!finale) {
      const surface = createCanvas(canvas.width, canvas.height);
      studio.paint(surface, CULTURES[lastIndex].id, REVEAL_AT - startOf(lastIndex));
      finale = surface.canvas;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // The last world goes down first so the others land on top of it.
    const order = [lastIndex, ...CULTURES.slice(0, -1).map((_, i) => i)];
    let foundSlot = false;
    for (const i of order) {
      const { id } = CULTURES[i];
      const slot = document.querySelector(`[data-culture-slot="${id}"]`);
      if (!slot) continue;
      foundSlot = true;
      const r = slot.getBoundingClientRect();
      const target: Box = {
        x: (r.left - bounds.left) * sx,
        y: (r.top - bounds.top) * sx,
        w: r.width * sx,
        h: r.height * sx,
      };
      const ratio = canvasRatio(r.width, r.height);
      const art = poster(
        id,
        Math.round((r.width - TILE_BORDER * 2) * ratio),
        Math.round((r.height - TILE_BORDER * 2) * ratio),
      );

      let box: Box;
      if (i === lastIndex) {
        box = mix(full, target, inOut(clamp01(p / 0.5)));
      } else {
        const k = outCubic(clamp01((p - i * 0.035) / 0.5));
        if (k <= 0) continue;
        // Start far outside the frame, along the line from the centre through the slot.
        const outside: Box = {
          w: target.w * 2.4,
          h: target.h * 2.4,
          x: full.w / 2 + (target.x + target.w / 2 - full.w / 2) * 2.7 - target.w * 1.2,
          y: full.h / 2 + (target.y + target.h / 2 - full.h / 2) * 2.7 - target.h * 1.2,
        };
        box = mix(outside, target, k);
      }

      const settled = i === lastIndex ? clamp01(p / 0.5) : 1;
      const border = TILE_BORDER * sx * settled;
      ctx.fillStyle = PALETTE.ink;
      ctx.fillRect(box.x + border * 2, box.y + border * 2, box.w, box.h);
      ctx.fillRect(box.x, box.y, box.w, box.h);
      const inner: Box = {
        x: box.x + border,
        y: box.y + border,
        w: box.w - border * 2,
        h: box.h - border * 2,
      };
      if (i === lastIndex) {
        // A short dissolve, so the two compositions are barely seen on top of each other.
        const blend = clamp01((p - 0.24) / 0.14);
        if (blend < 1) cover(ctx, finale, inner);
        ctx.globalAlpha = blend;
        cover(ctx, art, inner);
        ctx.globalAlpha = 1;
      } else {
        cover(ctx, art, inner);
      }
    }
    // Without poster slots there is nothing to converge on, so simply fade away.
    if (!foundSlot) {
      ctx.globalAlpha = 1 - clamp01(p * 2);
      ctx.drawImage(finale, 0, 0);
      ctx.globalAlpha = 1;
    }
    // At the end the identical posters on the page take over.
    if (p >= 1 && foundSlot) ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  return {
    render(state: IntroState) {
      resize();
      const visible = state.time >= startOf(0);
      canvas.style.visibility = visible ? "visible" : "hidden";
      if (!visible) return;
      if (state.time >= REVEAL_AT) finalReveal(state.reveal);
      else journey(state.time);
    },
    dispose() {
      studio.dispose();
      for (const target of [from.canvas, to.canvas, scratch.canvas, ...posters.values()])
        target.width = target.height = 0;
      posters.clear();
      finale = null;
    },
  };
}

export type Player = Awaited<ReturnType<typeof createPlayer>>;
