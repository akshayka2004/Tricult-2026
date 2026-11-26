/**
 * Sound preference and playback. Sound is off until the visitor switches it on, and the audio
 * context is only ever created or resumed from their own click or key press.
 */
import type { Cue } from "./score";
import { createMaster, scheduleSound } from "./synth";

const KEY = "tricult:sound";
const listeners = new Set<() => void>();

let enabled: boolean | null = null;
let context: AudioContext | null = null;
let master: AudioNode | null = null;
/** Everything currently sounding goes through this, so it can be cut off at once. */
let bus: GainNode | null = null;

function freshBus() {
  if (!context || !master) return;
  bus = context.createGain();
  bus.connect(master);
}

/** Must be called from a user gesture. */
function unlock(): Promise<void> {
  if (!context) {
    context = new AudioContext();
    master = createMaster(context);
    freshBus();
    document.addEventListener("visibilitychange", () => {
      if (!context) return;
      if (document.hidden) void context.suspend();
      else if (enabled) void context.resume();
    });
  }
  return context.resume();
}

/** With a saved "on" preference, the first gesture on the page wakes the audio. */
function unlockOnFirstGesture() {
  const events = ["pointerdown", "keydown"] as const;
  const wake = () => {
    events.forEach((name) => window.removeEventListener(name, wake, true));
    if (enabled) void unlock();
  };
  events.forEach((name) => window.addEventListener(name, wake, true));
}

export function isSoundOn(): boolean {
  if (enabled === null) {
    try {
      enabled = sessionStorage.getItem(KEY) === "on";
    } catch {
      enabled = false;
    }
    if (enabled) unlockOnFirstGesture();
  }
  return enabled;
}

export function subscribeSound(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function playCue(cue: Cue) {
  if (!isSoundOn() || !context || !bus || context.state !== "running") return;
  scheduleSound(context, bus, cue, context.currentTime + 0.01);
}

export function stopSound() {
  if (!context || !bus) return;
  const old = bus;
  old.gain.setTargetAtTime(0, context.currentTime, 0.03);
  window.setTimeout(() => old.disconnect(), 250);
  freshBus();
}

export function setSound(on: boolean) {
  enabled = on;
  try {
    sessionStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // The choice then lasts until the page is closed.
  }
  listeners.forEach((listener) => listener());
  if (!on) {
    stopSound();
    return;
  }
  // A short zip confirms the switch did something.
  unlock()
    .then(() => playCue({ at: 0, sound: "zipper", duration: 0.35 }))
    .catch((error: unknown) => console.warn("Sound is unavailable.", error));
}
