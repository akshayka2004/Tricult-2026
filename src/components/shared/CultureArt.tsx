"use client";

/**
 * Culture artwork on a canvas, painted by the same code as the introduction. Still by default;
 * `animate` plays the scene while it is on screen. Nothing loads until it is near the viewport.
 */
import { useEffect, useRef } from "react";
import type { CultureId } from "@/data/cultures";
import { canvasRatio, prefersReducedMotion } from "@/lib/device";
import { CANVAS_FONTS } from "@/lib/fonts";
import { isMotionPaused } from "@/lib/motion";
import { queuePaint } from "@/lib/paintQueue";

interface Props {
  id: CultureId;
  /** Accessible description. Pass an empty string for purely decorative copies. */
  label: string;
  /** Moment of the scene to show when still. Defaults to its poster moment. */
  time?: number;
  animate?: boolean;
}

/** Enough for smooth movement while leaving the main thread free. */
const FRAME_MS = 1000 / 40;

/** Loads the artwork code once and returns a function that paints the canvas at a time. */
async function createPainter(canvas: HTMLCanvasElement, id: CultureId) {
  const [{ createStudio, loadCultureFonts }, { SCENES }] = await Promise.all([
    import("@/cultures/studio"),
    import("@/cultures/registry"),
  ]);
  await loadCultureFonts(CANVAS_FONTS);
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const studio = createStudio(CANVAS_FONTS);

  return {
    poster: SCENES[id].poster,
    paint(at: number, keepCache: boolean) {
      const { clientWidth, clientHeight } = canvas;
      if (!clientWidth || !clientHeight) return;
      const ratio = canvasRatio(clientWidth, clientHeight);
      const width = Math.round(clientWidth * ratio);
      const height = Math.round(clientHeight * ratio);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        studio.dispose();
      }
      studio.paint({ canvas, ctx }, id, at);
      // A still picture needs no cached layers afterwards.
      if (!keepCache) studio.dispose();
    },
    dispose: studio.dispose,
  };
}

export function CultureArt({ id, label, time, animate = false }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const moving = animate && !prefersReducedMotion();
    let painter: Awaited<ReturnType<typeof createPainter>> = null;
    let cancelled = false;
    let loading = false;
    let visible = false;
    let frame = 0;
    /** Seconds of the scene played so far. */
    let elapsed = 0;
    let drawn = 0;
    let queued = false;

    const paintCurrent = () => {
      if (!painter || cancelled) return;
      painter.paint(moving ? elapsed : (time ?? painter.poster), moving);
    };
    /** Stills wait their turn; playing scenes repaint at once. */
    const repaint = () => {
      if (moving) return paintCurrent();
      if (queued) return;
      queued = true;
      queuePaint(() => {
        queued = false;
        paintCurrent();
      });
    };
    const tick = (now: number) => {
      const gap = now - drawn;
      if (gap >= FRAME_MS) {
        if (!isMotionPaused()) {
          if (drawn) elapsed += Math.min(gap, 100) / 1000;
          paintCurrent();
        }
        drawn = now;
      }
      frame = requestAnimationFrame(tick);
    };
    const play = () => {
      cancelAnimationFrame(frame);
      if (moving && visible && painter) frame = requestAnimationFrame(tick);
    };

    const resizer = new ResizeObserver(repaint);
    const watcher = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !loading) {
          loading = true;
          createPainter(canvas, id)
            .then((created) => {
              if (cancelled) return created?.dispose();
              painter = created;
              // Starting paused shows the finished composition rather than an empty entrance.
              if (painter && isMotionPaused()) elapsed = painter.poster;
              // Observing paints straight away and again on every resize.
              resizer.observe(canvas);
              play();
            })
            .catch((error: unknown) => console.warn(`Artwork "${id}" failed.`, error));
        }
        play();
      },
      { rootMargin: "200px" },
    );
    watcher.observe(canvas);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      resizer.disconnect();
      watcher.disconnect();
      painter?.dispose();
    };
  }, [id, time, animate]);

  return (
    <canvas
      ref={ref}
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className="block h-full w-full"
    />
  );
}
