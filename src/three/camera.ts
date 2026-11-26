import { MathUtils, type PerspectiveCamera, Vector3 } from "three";
import { CAMERA_FOV } from "@/animations/animationConfig";
import type { IntroState } from "@/animations/introState";
import { TUNNEL } from "./tunnel";

/** Half-width of world that must stay on screen around the bag. */
const SAFE_HALF_WIDTH = 2.18;

const target = new Vector3();

export function applyCamera(camera: PerspectiveCamera, state: IntroState) {
  let fov: number = CAMERA_FOV;
  if (state.inTunnel > 0.5) {
    const z = TUNNEL.start - TUNNEL.travel * state.tunnel;
    const x = Math.sin(state.tunnel * Math.PI * 3) * 0.35;
    const y = Math.sin(state.tunnel * Math.PI * 2) * 0.25;
    camera.position.set(x, TUNNEL.y + y, z);
    camera.up.set(0, 1, 0);
    camera.lookAt(x * 0.3, TUNNEL.y, z - 6);
    camera.rotateZ(0.55 + state.tunnel * 1.7);
    // Widening the lens sells the acceleration.
    fov = 62 + state.tunnel * 30;
  } else {
    target.set(state.lookX, state.lookY, state.lookZ);
    camera.position.set(state.camX, state.camY, state.camZ).sub(target);
    // On portrait screens, pull back until the whole bag fits at every approach distance.
    const visible =
      camera.position.length() * Math.tan(MathUtils.degToRad(CAMERA_FOV / 2)) * camera.aspect;
    const pullBack = camera.aspect < 1 ? Math.max(1, SAFE_HALF_WIDTH / visible) : 1;
    camera.position.multiplyScalar(1 + (pullBack - 1) * state.framing);
    camera.position.add(target);
    camera.up.set(0, 1, 0);
    camera.lookAt(target);
    camera.rotateZ(state.roll);
    fov = CAMERA_FOV + (1 - state.framing) * 12;
  }
  if (Math.abs(camera.fov - fov) > 0.01) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
}
