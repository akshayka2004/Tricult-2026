import { expect, type Page, test } from "@playwright/test";

const intro = (page: Page) => page.locator("[data-intro]");
const heading = (page: Page) => page.getByRole("heading", { level: 1 });
const playing = (page: Page) => page.locator('[data-intro="playing"]');

/** The page the reveal hands over to: intro gone, nothing left mid-animation, posters painted. */
async function expectSettledHero(page: Page) {
  await expect(page.locator('[data-testid="culture-canvas"]')).toHaveCount(0);
  await expect
    .poll(() =>
      page.evaluate(() => {
        const animated = [
          ...document.querySelectorAll<HTMLElement>("[data-hero], [data-culture-slot]"),
        ];
        const painted = [
          ...document.querySelectorAll<HTMLCanvasElement>("[data-culture-slot] canvas"),
        ].filter(
          (c) => c.getContext("2d")?.getImageData(c.width / 2, c.height / 2, 1, 1).data[3],
        ).length;
        const leftovers = animated.filter((el) => el.style.opacity || el.style.transform).length;
        return `${painted} painted, ${leftovers} leftover`;
      }),
    )
    .toBe("6 painted, 0 leftover");
}

test("plays through, reveals the website and does not restart", async ({ page }) => {
  const failures: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("intro unavailable")) failures.push(message.text());
  });
  await page.goto("/");
  await expect(playing(page)).toBeVisible({ timeout: 20_000 });

  // Frame rate over the real playback.
  const stats = await page.evaluate(
    () =>
      new Promise<{ fps: number; worstMs: number }>((resolve) => {
        const gaps: number[] = [];
        let last = performance.now();
        const start = last;
        requestAnimationFrame(function tick(now) {
          gaps.push(now - last);
          last = now;
          if (now - start < 9500) requestAnimationFrame(tick);
          else resolve({ fps: (gaps.length * 1000) / (now - start), worstMs: Math.max(...gaps) });
        });
      }),
  );
  console.log(
    `playback: ${stats.fps.toFixed(1)} fps, longest frame ${stats.worstMs.toFixed(0)} ms`,
  );

  await expect(intro(page)).toHaveCount(0, { timeout: 10_000 });
  await expect(heading(page)).toHaveText("TRICULT");
  await expectSettledHero(page);
  await page.waitForTimeout(900);
  expect(failures).toEqual([]);

  await page.reload();
  await expect(intro(page)).toHaveCount(0);
});

test("skip reveals the website at once and replay restarts the intro", async ({ page }, info) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Skip intro" }).click();
  await expect(intro(page)).toHaveCount(0, { timeout: 500 });
  await page.screenshot({ path: `artifacts/${info.project.name}/site.png` });
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);

  await page.getByRole("button", { name: "Replay intro" }).click();
  await expect(playing(page)).toBeVisible({ timeout: 20_000 });
  await page.keyboard.press("Escape");
  await expect(intro(page)).toHaveCount(0, { timeout: 500 });

  // Replaying straight away must survive the previous canvas being torn down.
  await page.getByRole("button", { name: "Replay intro" }).click();
  await expect(playing(page)).toBeVisible({ timeout: 20_000 });
  await page.waitForTimeout(1500);
  await expect(playing(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(intro(page)).toHaveCount(0, { timeout: 500 });
});

test("skip control is reachable by keyboard", async ({ page }) => {
  await page.goto("/");
  await expect(playing(page)).toBeVisible({ timeout: 20_000 });
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Skip intro" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(intro(page)).toHaveCount(0);
});

test("reduced motion shows the still poster without WebGL", async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator('[data-intro="static"]')).toBeVisible();
  await expect(page.locator("[data-intro] canvas")).toHaveCount(0);
  await page.screenshot({ path: `artifacts/${info.project.name}/static.png` });
  await page.getByRole("button", { name: "Enter the site" }).click();
  await expect(heading(page)).toBeVisible();
  await expect(intro(page)).toHaveCount(0);
});

test("no WebGL falls back to the poster", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...rest: unknown[]
    ) {
      if (type.startsWith("webgl")) return null;
      return original.call(this, type as "2d", ...(rest as []));
    } as typeof original;
  });
  await page.goto("/");
  await expect(page.locator('[data-intro="static"]')).toBeVisible();
});

test("an asset that never arrives does not trap the visitor", async ({ page }) => {
  // Fonts are painted into the bag, so a hanging font request stalls the intro.
  await page.route("**/*.woff2", () => {});
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(intro(page)).toHaveCount(0, { timeout: 20_000 });
  await expect(heading(page)).toBeAttached();
});

test("design system page renders", async ({ page }, info) => {
  await page.goto("/design");
  await expect(heading(page)).toHaveText("TRICULT");
  await page.screenshot({ path: `artifacts/${info.project.name}/design.png`, fullPage: true });
});

test("skipping during the final reveal leaves the page complete", async ({ page }) => {
  await page.goto("/");
  await expect(playing(page)).toBeVisible({ timeout: 20_000 });
  await page.waitForFunction(
    () => document.querySelector<HTMLElement>('[data-hero="wordmark"]')?.style.opacity !== "",
    undefined,
    { timeout: 20_000, polling: "raf" },
  );
  await page.keyboard.press("Escape");
  await expectSettledHero(page);
});

test("failing culture artwork does not trap the visitor", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...rest: unknown[]
    ) {
      if (this.dataset.testid === "culture-canvas") return null;
      return original.call(this, type as "2d", ...(rest as []));
    } as typeof original;
  });
  await page.goto("/");
  await expect(intro(page)).toHaveCount(0, { timeout: 15_000 });
  await expect(heading(page)).toBeVisible();
});

const SCREENS = [
  [360, 640],
  [390, 844],
  [844, 390],
  [768, 1024],
  [1280, 720],
  [1920, 1080],
] as const;

test("hero parts never overlap or overflow sideways", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "sizes are set explicitly");
  await page.goto("/");
  await page.getByRole("button", { name: "Skip intro" }).click();
  for (const [width, height] of SCREENS) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(250);
    const problems = await page.evaluate(() => {
      const boxes = [
        ...document.querySelectorAll(
          'header, [data-culture-slot], h1 span, [data-hero="rest"]:not(header)',
        ),
      ].map((el) => ({
        name: el.getAttribute("data-culture-slot") ?? el.tagName + el.textContent?.slice(0, 12),
        r: el.getBoundingClientRect(),
      }));
      const found: string[] = [];
      boxes.forEach((a, i) =>
        boxes.slice(i + 1).forEach((b) => {
          const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
          const y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
          if (x > 2 && y > 2)
            found.push(`${a.name} over ${b.name} by ${Math.round(Math.min(x, y))}`);
        }),
      );
      for (const box of boxes) {
        if (box.r.left < -1 || box.r.right > window.innerWidth + 1)
          found.push(`${box.name} off screen`);
      }
      return found;
    });
    await page.screenshot({
      path: `artifacts/desktop/hero-${width}x${height}.png`,
      fullPage: true,
    });
    expect.soft(problems, `${width}x${height}`).toEqual([]);
    const bottom = await page.evaluate(
      () => document.getElementById("top")!.getBoundingClientRect().bottom,
    );
    expect.soft(bottom, `${width}x${height} hero fits one screen`).toBeLessThanOrEqual(height + 1);
  }
});
