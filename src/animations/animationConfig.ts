import { CULTURES } from "@/data/cultures";

/** Every timing of the introduction, in seconds. Change beats here, not in the timeline. */
export const BEATS = {
  enter: { at: 0, duration: 0.9 },
  hold: { at: 0.9, duration: 0.5 },
  zip: { at: 1.4, duration: 1.15 },
  approach: { at: 1.2, duration: 1.35 },
  glow: { at: 1.6, duration: 1.3 },
  spread: { at: 2.4, duration: 0.65 },
  overhead: { at: 2.4, duration: 0.6 },
  dive: { at: 3.0, duration: 0.64 },
  tunnel: { at: 3.65, duration: 0.5 },
} as const;

/** The cultural journey: when it starts, how long each world lasts and how they change. */
export const CULTURE_TIMING = {
  start: 4.0,
  slot: 0.75,
  /** Length of each transition, centred on the boundary between two worlds. */
  transition: 0.32,
  /** Final convergence into the website. */
  reveal: 1.4,
} as const;

export const CULTURE_AT = (index: number) => CULTURE_TIMING.start + index * CULTURE_TIMING.slot;
export const REVEAL_AT = CULTURE_AT(CULTURES.length);

/** Border, in CSS pixels, of the culture posters on the website. Matches Hero.tsx. */
export const TILE_BORDER = 4;

export const INTRO = {
  /** Give up on the 3D intro and show the site if assets are not ready in time. */
  readyTimeoutMs: 12000,
  /** Cross-fade from the final burst to the website. */
  leaveMs: 550,
  sessionKey: "tricult:intro-seen",
} as const;

interface CameraPose {
  position: [number, number, number];
  target: [number, number, number];
}

/** Camera keyframes for a landscape frame. Portrait screens are pulled back automatically. */
export const CAMERA: Record<"far" | "hero" | "drift" | "zip" | "overhead" | "inside", CameraPose> =
  {
    far: { position: [4.4, 2.5, 8.3], target: [0.05, 0.2, 0] },
    hero: { position: [3.05, 1.85, 6.45], target: [0.05, 0.2, 0] },
    drift: { position: [2.75, 1.95, 6.2], target: [0.03, 0.24, 0] },
    zip: { position: [1.65, 3.7, 4.35], target: [0.05, 0.45, 0] },
    overhead: { position: [0.18, 3.75, 1.75], target: [0, 0.25, 0] },
    inside: { position: [0, 0.2, 0.1], target: [0, -0.6, 0] },
  };

export const CAMERA_FOV = 32;
