import type { Quality } from "@/three/bag/createBag";

export function detectQuality(): Quality {
  const small = window.matchMedia("(max-width: 820px), (pointer: coarse)").matches;
  return small
    ? {
        pixelsPerUnit: 360,
        lengthSegments: 84,
        aroundSegments: 44,
        particles: 36,
        shadows: false,
        maxDpr: 1.6,
      }
    : {
        pixelsPerUnit: 600,
        lengthSegments: 140,
        aroundSegments: 68,
        particles: 90,
        shadows: true,
        maxDpr: 1.8,
      };
}

export function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return gl !== null;
  } catch {
    return false;
  }
}

/** Backing-store scale for the 2D art: sharp enough, without huge canvases. */
export function canvasRatio(width: number, height: number): number {
  return Math.min(window.devicePixelRatio || 1, 1.5, 1920 / Math.max(width, height, 1));
}

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
