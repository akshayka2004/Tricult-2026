/**
 * Android has no Arial. next/font declares a metric fallback face as `local(Arial)`, so on those
 * phones that face fails to load, and `document.fonts.load` rejects for the whole family list.
 */
import { expect, type Page, test } from "@playwright/test";
import { INTRO } from "../src/animations/animationConfig";

async function withoutArial(page: Page) {
  const patched = { faces: 0 };
  await page.route("**/*.css", async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(/local\((["']?)Arial\1\)/g, () => {
      patched.faces++;
      return "local(TricultMissingFont)";
    });
    await route.fulfill({ response, body });
  });
  return patched;
}

const paintedPosters = (page: Page) =>
  page.evaluate(
    () =>
      [...document.querySelectorAll<HTMLCanvasElement>("[data-culture-slot] canvas")].filter(
        (canvas) =>
          canvas.getContext("2d")?.getImageData(canvas.width / 2, canvas.height / 2, 1, 1).data[3],
      ).length,
  );

test("without Arial the intro still plays", async ({ page }) => {
  const patched = await withoutArial(page);
  await page.goto("/");
  await expect(page.locator('[data-intro="playing"]')).toBeVisible({ timeout: 20_000 });
  expect(patched.faces).toBeGreaterThan(0);
});

test("without Arial the artwork is still painted", async ({ page }) => {
  const patched = await withoutArial(page);
  await page.addInitScript((key) => sessionStorage.setItem(key, "1"), INTRO.sessionKey);
  await page.goto("/");
  await expect.poll(() => paintedPosters(page), { timeout: 15_000 }).toBe(6);
  expect(patched.faces).toBeGreaterThan(0);
});
