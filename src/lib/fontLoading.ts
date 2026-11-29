/**
 * Waits for web fonts before text is drawn onto a canvas.
 *
 * Only the first family of each list is requested. next/font appends a "Fallback" face defined
 * as `local(Arial)`; Android has no Arial, and `document.fonts.load` rejects the whole request
 * if any face in the list cannot load. A font that still fails is not fatal: the canvas draws
 * with a fallback, which is better than losing the artwork and the introduction.
 */
export async function loadCanvasFonts(fonts: [weight: number, families: string][]) {
  await Promise.all(
    fonts.map(([weight, families]) =>
      document.fonts
        .load(`${weight} 100px ${families.split(",")[0].trim()}`)
        .catch((error: unknown) => console.warn(`Font ${families} did not load.`, error)),
    ),
  );
}
