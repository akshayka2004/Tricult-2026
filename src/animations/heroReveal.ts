/**
 * Brings the real website hero in during the final reveal, so the introduction ends on the
 * page itself instead of cutting to it. Progress p runs from 0 to 1.
 */
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const outCubic = (t: number) => 1 - (1 - t) ** 3;
const outBack = (t: number) => 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2;

const parts = (selector: string) => document.querySelectorAll<HTMLElement>(selector);

export function applyHeroReveal(p: number) {
  parts('[data-hero="wordmark"]').forEach((el) => {
    const k = clamp01((p - 0.28) / 0.36);
    el.style.opacity = String(clamp01(k * 2.5));
    el.style.transform = `scale(${1.7 - 0.7 * outBack(k)})`;
  });
  parts('[data-hero="rest"]').forEach((el, i) => {
    const k = outCubic(clamp01((p - 0.5 - Math.min(i, 3) * 0.05) / 0.3));
    el.style.opacity = String(k);
    el.style.transform = `translateY(${(1 - k) * 28}px)`;
  });
  // The posters on the page stay hidden until the flying copies have landed on them.
  parts("[data-culture-slot]").forEach((el) => {
    el.style.opacity = p >= 1 ? "" : "0";
  });
}

export function resetHeroReveal() {
  parts("[data-hero], [data-culture-slot]").forEach((el) => {
    el.style.opacity = "";
    el.style.transform = "";
  });
}
