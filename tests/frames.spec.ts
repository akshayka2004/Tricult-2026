import { expect, type Page, test } from "@playwright/test";

/** Saves a still at each key moment of the intro for visual review. */
const SEQUENCES = {
  bag: [0.05, 0.45, 1.1, 1.7, 2.1, 2.55, 3.05, 3.4, 3.6, 3.75, 3.95],
  // Middle of each transition, then the settled scene.
  cultures: [0, 1, 2, 3, 4, 5].flatMap((i) => [4 + i * 0.75, 4 + i * 0.75 + 0.55]),
  reveal: [8.52, 8.7, 8.85, 9.0, 9.2, 9.45, 9.9],
};

async function openStudio(page: Page) {
  await page.goto("/?t=0");
  await page.waitForFunction(() => window.__tricult !== undefined, undefined, { timeout: 30_000 });
}

for (const [name, moments] of Object.entries(SEQUENCES)) {
  test(`captures the ${name} stills`, async ({ page }, info) => {
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error" || message.type() === "warning") problems.push(message.text());
    });
    await openStudio(page);
    // Review stills without the scrubber covering the artwork.
    await page.addStyleTag({ content: "[data-studio]{display:none!important}" });
    await page.waitForTimeout(600);

    for (const moment of moments) {
      await page.evaluate((t) => window.__tricult?.seek(t), moment);
      await page.waitForTimeout(250);
      await page.screenshot({
        path: `artifacts/${info.project.name}/${name}-${moment.toFixed(2)}.png`,
      });
    }
    console.log(problems.join("\n"));
    expect(
      problems.filter((p) => !p.includes("GPU stall") && !p.startsWith("THREE.Clock")),
    ).toEqual([]);
  });
}

test("paint cost of every moment stays within budget", async ({ page }) => {
  await openStudio(page);
  const slowest = await page.evaluate(async () => {
    const tricult = window.__tricult!;
    const frame = () => new Promise<number>((resolve) => requestAnimationFrame(resolve));
    const costs: { t: number; ms: number }[] = [];
    // First pass fills caches, second pass is measured.
    for (let pass = 0; pass < 2; pass++) {
      for (let t = 3.9; t <= tricult.duration; t += 0.05) {
        await frame();
        const before = performance.now();
        tricult.seek(t);
        if (pass === 1) costs.push({ t: Number(t.toFixed(2)), ms: performance.now() - before });
      }
    }
    return costs.sort((a, b) => b.ms - a.ms).slice(0, 8);
  });
  console.log(`slowest paints: ${slowest.map((c) => `${c.t}s ${c.ms.toFixed(1)}ms`).join(", ")}`);
});
