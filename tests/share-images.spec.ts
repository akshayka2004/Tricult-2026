/**
 * Regenerates the link preview and touch icon from the real artwork. Skipped unless asked:
 *   SHARE_IMAGES=1 pnpm exec playwright test tests/share-images.spec.ts --project=desktop
 */
import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { INTRO } from "../src/animations/animationConfig";

test.skip(!process.env.SHARE_IMAGES, "only when regenerating images");
test.use({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });

test("link preview image", async ({ page }) => {
  await page.addInitScript((key) => sessionStorage.setItem(key, "1"), INTRO.sessionKey);
  await page.goto("/");
  // Only brand and artwork belong on a share card: no controls or placeholder facts.
  await page.addStyleTag({
    content: `header, #top dl, #top .btn { display: none !important }
      #top { min-height: 100svh !important }
      #top h1 span { font-size: 250px !important }
      [data-culture-slot] { height: 175px !important; width: 140px !important }`,
  });
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          [...document.querySelectorAll<HTMLCanvasElement>("[data-culture-slot] canvas")].filter(
            (c) => c.width !== 300,
          ).length,
      ),
    )
    .toBe(6);
  await page.waitForTimeout(600);
  await page.screenshot({ path: "src/app/opengraph-image.png" });
});

test("touch icon", async ({ page }) => {
  const svg = readFileSync("src/app/icon.svg", "utf8");
  await page.setViewportSize({ width: 180, height: 180 });
  await page.setContent(
    `<style>body{margin:0}svg{display:block;width:180px;height:180px}</style>${svg}`,
  );
  await page.screenshot({ path: "src/app/apple-icon.png" });
});
