"use client";

import { BRAND } from "@/data/brand";

/** Motion-free alternative for reduced-motion visitors and devices without WebGL. */
export function StaticPoster({ onEnter }: { onEnter: () => void }) {
  return (
    <div className="relative flex h-full flex-col items-center justify-center overflow-hidden bg-purple px-4 text-center text-cream">
      <svg
        aria-hidden="true"
        className="absolute bottom-0 left-1/2 w-[160vmax] -translate-x-1/2 translate-y-1/2"
        viewBox="0 0 200 200"
      >
        {["pink", "orange", "acid", "cobalt", "ink"].map((color, i) => (
          <circle key={color} cx="100" cy="100" r={96 - i * 14} fill={`var(--color-${color})`} />
        ))}
      </svg>
      <div className="relative border-4 border-ink bg-cream px-6 py-8 text-ink sm:px-12">
        <p className="text-sm font-extrabold tracking-[0.2em] text-purple uppercase">
          {BRAND.printTop}
        </p>
        <p className="font-display text-[clamp(4rem,18vw,12rem)] leading-[0.95] [text-shadow:0.04em_0.035em_0_var(--color-pink)]">
          {BRAND.name}
        </p>
        <p className="mt-2 text-lg font-semibold">{BRAND.tagline}</p>
        <button type="button" onClick={onEnter} className="btn btn-primary mt-6" autoFocus>
          Enter the site
        </button>
      </div>
    </div>
  );
}
