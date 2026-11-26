/**
 * One switch that stops everything on the page that moves by itself (the ticker and playing
 * artwork), as visitors must be able to. Remembered for the browsing session.
 */
const KEY = "tricult:motion";
const listeners = new Set<() => void>();
let paused: boolean | null = null;

function apply() {
  document.documentElement.toggleAttribute("data-motion-paused", paused === true);
}

export function isMotionPaused(): boolean {
  if (paused === null) {
    try {
      paused = sessionStorage.getItem(KEY) === "paused";
    } catch {
      paused = false;
    }
    apply();
  }
  return paused;
}

export function setMotionPaused(value: boolean) {
  paused = value;
  try {
    sessionStorage.setItem(KEY, value ? "paused" : "playing");
  } catch {
    // The choice then lasts until the page is closed.
  }
  apply();
  listeners.forEach((listener) => listener());
}

export function subscribeMotion(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
