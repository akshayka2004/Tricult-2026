"use client";

import type { gsap } from "gsap";
import { useEffect, useState } from "react";

/** Review tool, shown with `/?studio`: scrub the master timeline frame by frame. */
export function StudioControls({ timeline }: { timeline: gsap.core.Timeline }) {
  const [time, setTime] = useState(() => timeline.time());
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    let frame = requestAnimationFrame(function tick() {
      setTime(timeline.time());
      setPlaying(timeline.isActive());
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [timeline]);

  return (
    <div
      data-studio
      className="absolute inset-x-3 bottom-3 z-30 flex items-center gap-3 bg-ink px-3 py-2 text-sm text-cream"
    >
      <button
        type="button"
        className="w-16 font-display tracking-wide uppercase"
        onClick={() => {
          if (playing) timeline.pause();
          else if (timeline.progress() === 1) timeline.restart();
          else timeline.play();
        }}
      >
        {playing ? "Pause" : "Play"}
      </button>
      <input
        aria-label="Timeline position"
        className="flex-1 accent-pink"
        type="range"
        min={0}
        max={timeline.duration()}
        step={0.01}
        value={time}
        onChange={(event) => timeline.pause().seek(Number(event.target.value), false)}
      />
      <output className="w-14 text-right tabular-nums">{time.toFixed(2)}s</output>
    </div>
  );
}
