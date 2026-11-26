import { CAMERA } from "./animationConfig";

/**
 * The whole introduction as numbers. GSAP writes it, the 3D scene and the DOM overlay read it.
 * It is deliberately outside React state so playback never re-renders components.
 */
export interface IntroState {
  /** Timeline position in seconds. Drives all looping motion so scrubbing is deterministic. */
  time: number;
  /** 0 to 1: bag entrance. */
  enter: number;
  /** 0 to 1: zipper slider travel. */
  zip: number;
  /** 0 to 1: how far the opened mouth is pulled apart. */
  spread: number;
  /** 0 to 1: light and artwork coming from inside the bag. */
  glow: number;
  camX: number;
  camY: number;
  camZ: number;
  lookX: number;
  lookY: number;
  lookZ: number;
  /** Camera roll in radians. */
  roll: number;
  /** 1 applies portrait pull-back, 0 ignores it (inside the bag). */
  framing: number;
  /** 0 bag world, 1 tunnel world. */
  inTunnel: number;
  /** 0 to 1: flight along the tunnel. */
  tunnel: number;
  /** 0 to 1: short flash that hides the cut into the tunnel. */
  cut: number;
  /** 0 to 1: the worlds converge into the website. */
  reveal: number;
}

export function createIntroState(): IntroState {
  const [camX, camY, camZ] = CAMERA.far.position;
  const [lookX, lookY, lookZ] = CAMERA.far.target;
  return {
    time: 0,
    enter: 0,
    zip: 0,
    spread: 0,
    glow: 0,
    camX,
    camY,
    camZ,
    lookX,
    lookY,
    lookZ,
    roll: 0,
    framing: 1,
    inTunnel: 0,
    tunnel: 0,
    cut: 0,
    reveal: 0,
  };
}
