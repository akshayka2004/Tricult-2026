"use client";

import { useSyncExternalStore } from "react";
import { isMotionPaused, setMotionPaused, subscribeMotion } from "@/lib/motion";

export function MotionToggle({ className = "" }: { className?: string }) {
  const paused = useSyncExternalStore(subscribeMotion, isMotionPaused, () => false);
  return (
    // Visitors who ask for reduced motion see nothing moving, so there is nothing to pause.
    <button
      type="button"
      onClick={() => setMotionPaused(!paused)}
      className={`btn motion-reduce:hidden ${className}`}
    >
      {paused ? "Play motion" : "Pause motion"}
    </button>
  );
}
