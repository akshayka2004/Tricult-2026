import { gsap } from "gsap";
import { BEATS, CAMERA, CULTURE_TIMING, REVEAL_AT } from "./animationConfig";
import type { IntroState } from "./introState";

type Pose = (typeof CAMERA)[keyof typeof CAMERA];

const pose = ({ position, target }: Pose) => ({
  camX: position[0],
  camY: position[1],
  camZ: position[2],
  lookX: target[0],
  lookY: target[1],
  lookZ: target[2],
});

/** Builds the paused master timeline for the whole introduction. */
export function buildIntroTimeline(state: IntroState, onUpdate: () => void): gsap.core.Timeline {
  const tl = gsap.timeline({ paused: true });
  const beat = (name: keyof typeof BEATS, ease: string) => ({
    duration: BEATS[name].duration,
    ease,
  });

  // Scene 01: reveal
  tl.to(state, { enter: 1, ...beat("enter", "power3.out") }, BEATS.enter.at);
  tl.to(state, { ...pose(CAMERA.hero), ...beat("enter", "power3.out") }, BEATS.enter.at);
  tl.to(state, { ...pose(CAMERA.drift), ...beat("hold", "sine.inOut") }, BEATS.hold.at);

  // Scene 02: zipper
  tl.to(state, { ...pose(CAMERA.zip), ...beat("approach", "power2.inOut") }, BEATS.hold.at + 0.5);
  tl.to(state, { zip: 1, ...beat("zip", "power1.inOut") }, BEATS.zip.at);
  tl.to(state, { glow: 1, ...beat("glow", "power2.in") }, BEATS.glow.at);
  tl.to(state, { spread: 1, ...beat("spread", "back.out(1.4)") }, BEATS.spread.at);
  tl.to(
    state,
    { ...pose(CAMERA.overhead), ...beat("overhead", "power2.inOut") },
    BEATS.overhead.at,
  );

  // Scene 03: dive
  tl.to(state, { ...pose(CAMERA.inside), ...beat("dive", "power2.in") }, BEATS.dive.at);
  tl.to(state, { framing: 0, ...beat("dive", "power2.inOut") }, BEATS.dive.at);
  tl.to(state, { roll: 0.55, ...beat("dive", "power2.in") }, BEATS.dive.at);

  tl.to(state, { cut: 1, duration: 0.12, ease: "power2.in" }, BEATS.tunnel.at - 0.12);
  tl.set(state, { inTunnel: 1 }, BEATS.tunnel.at);
  tl.to(state, { cut: 0, duration: 0.22, ease: "power2.out" }, BEATS.tunnel.at);
  tl.to(state, { tunnel: 1, ...beat("tunnel", "power1.in") }, BEATS.tunnel.at);

  // Scene 04 onward is drawn from the timeline position; the last tween sets the length.
  tl.to(state, { reveal: 1, duration: CULTURE_TIMING.reveal, ease: "none" }, REVEAL_AT);

  tl.eventCallback("onUpdate", () => {
    state.time = tl.time();
    onUpdate();
  });

  // Record every tween's start values in order, so arbitrary seeking is exact.
  tl.progress(1, true).progress(0, true);
  return tl;
}
