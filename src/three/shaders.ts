import { Color } from "three";
import { PALETTE } from "@/lib/palette";

/** Shared by the portal inside the bag and the tunnel, so the cut between them matches. */
export const brandUniforms = () => ({
  uTime: { value: 0 },
  uPurple: { value: new Color(PALETTE.purple) },
  uPink: { value: new Color(PALETTE.pink) },
  uOrange: { value: new Color(PALETTE.orange) },
  uAcid: { value: new Color(PALETTE.acid) },
  uCobalt: { value: new Color(PALETTE.cobalt) },
  uInk: { value: new Color(PALETTE.ink) },
});

export const BRAND_GLSL = /* glsl */ `
  uniform float uTime;
  uniform vec3 uPurple, uPink, uOrange, uAcid, uCobalt, uInk;
  vec3 brandBand(float i) {
    float k = mod(floor(i), 6.0);
    if (k < 1.0) return uPurple;
    if (k < 2.0) return uPink;
    if (k < 3.0) return uOrange;
    if (k < 4.0) return uAcid;
    if (k < 5.0) return uCobalt;
    return uInk;
  }
  float halftone(vec2 p, float amount) {
    vec2 cell = fract(mat2(0.866, -0.5, 0.5, 0.866) * p) - 0.5;
    return smoothstep(amount, amount - 0.08, length(cell));
  }
`;

export const BASIC_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vPosition;
  void main() {
    vUv = uv;
    vPosition = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
