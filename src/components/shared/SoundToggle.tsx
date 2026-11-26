"use client";

import { type Ref, useSyncExternalStore } from "react";
import { isSoundOn, setSound, subscribeSound } from "@/audio/engine";

export function SoundToggle({
  className = "",
  ref,
}: {
  className?: string;
  ref?: Ref<HTMLButtonElement>;
}) {
  const on = useSyncExternalStore(subscribeSound, isSoundOn, () => false);
  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={on}
      onClick={() => setSound(!on)}
      className={`btn gap-2 ${className}`}
    >
      Sound
      {/* The state is announced through aria-pressed; this shows it. */}
      <span aria-hidden="true" className={`switch ${on ? "switch-on" : ""}`}>
        {on ? "on" : "off"}
      </span>
    </button>
  );
}
