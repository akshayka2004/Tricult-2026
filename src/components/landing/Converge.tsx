"use client";

/** Six scattered posters pull together into one hand of cards as the page is scrolled. */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import { CultureArt } from "@/components/shared/CultureArt";
import { CULTURES } from "@/data/cultures";

gsap.registerPlugin(ScrollTrigger);

/** Where each poster starts, as a percentage of its own size, with a spin in degrees. */
const SCATTER = [
  { xPercent: -70, yPercent: -75, rotation: -40 },
  { xPercent: -20, yPercent: 80, rotation: 30 },
  { xPercent: -15, yPercent: -90, rotation: -18 },
  { xPercent: 20, yPercent: 85, rotation: 22 },
  { xPercent: 25, yPercent: -80, rotation: 36 },
  { xPercent: 70, yPercent: 65, rotation: -30 },
];

export function Converge() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      element.querySelectorAll("[data-card]").forEach((card, i) => {
        gsap.from(card, {
          ...SCATTER[i % SCATTER.length],
          ease: "power2.out",
          scrollTrigger: {
            trigger: element,
            start: "top bottom",
            end: "center 55%",
            scrub: 0.6,
          },
        });
      });
    });
    return () => media.revert();
  }, []);

  return (
    <div
      ref={ref}
      role="img"
      aria-label="Posters of all six cultures gathered into one fan"
      className="relative mx-auto aspect-[5/4] w-full max-w-2xl"
    >
      {CULTURES.map(({ id }, i) => {
        const step = i - (CULTURES.length - 1) / 2;
        return (
          <div
            key={id}
            data-card
            className="absolute w-[30%] border-4 border-ink bg-ink shadow-[6px_6px_0_var(--color-ink)]"
            style={{
              left: `${35 + step * 12.5}%`,
              top: `${18 + step * step * 2.3}%`,
              rotate: `${step * 8}deg`,
              aspectRatio: "4 / 5",
            }}
          >
            <CultureArt id={id} label="" />
          </div>
        );
      })}
    </div>
  );
}
