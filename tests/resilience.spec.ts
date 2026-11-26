/**
 * Loading budgets, and what visitors get when something fails to arrive. Tests tagged @timing
 * measure speed, so they need an otherwise idle machine: `pnpm test:perf`.
 */
import { expect, type Page, test } from "@playwright/test";
import { INTRO } from "../src/animations/animationConfig";

const heading = (page: Page) => page.getByRole("heading", { level: 1 });

/** A mid-range phone: processor four times slower, 1.6 Mbit connection. */
async function throttle(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 150,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
  });
}

const vitals = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<{ lcp: number; cls: number; scriptKB: number }>((resolve) => {
        let lcp = 0;
        let cls = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) lcp = entry.startTime;
        }).observe({ type: "largest-contentful-paint", buffered: true });
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as unknown as { value: number }[])
            cls += entry.value;
        }).observe({ type: "layout-shift", buffered: true });
        setTimeout(() => {
          const scripts = (performance.getEntriesByType("resource") as PerformanceResourceTiming[])
            .filter((r) => r.name.endsWith(".js"))
            .reduce((sum, r) => sum + r.encodedBodySize, 0);
          resolve({ lcp, cls, scriptKB: Math.round(scripts / 1024) });
        }, 500);
      }),
  );

test("slow phone: the intro starts well before its timeout @timing", async ({ page }) => {
  await throttle(page);
  const start = Date.now();
  await page.goto("/");
  await expect(page.locator('[data-intro="playing"]')).toBeVisible({ timeout: 20_000 });
  const wait = Date.now() - start;
  const first = await vitals(page);
  console.log(`first visit: playing after ${wait} ms, scripts ${first.scriptKB} KB`);
  // Reaching "playing" proves the timeout did not fire. The wait also includes loading the page
  // itself, which happens before that timer starts, so allow for it.
  expect(wait).toBeLessThan(INTRO.readyTimeoutMs + 3000);
  expect(first.scriptKB).toBeLessThan(600);
});

test("slow phone: a returning visitor sees a steady page quickly @timing", async ({ page }) => {
  await page.addInitScript((key) => sessionStorage.setItem(key, "1"), INTRO.sessionKey);
  await throttle(page);
  await page.goto("/");
  await page.waitForTimeout(6000);
  const result = await vitals(page);
  console.log(
    `return visit: LCP ${result.lcp.toFixed(0)} ms, CLS ${result.cls.toFixed(3)}, scripts ${result.scriptKB} KB`,
  );
  expect(result.lcp).toBeLessThan(2500);
  expect(result.cls).toBeLessThan(0.1);
  // Three.js stays on the server unless the introduction runs.
  expect(result.scriptKB).toBeLessThan(320);
});

test("returning visitors never get the loading cover flashed at them", async ({ page }) => {
  await page.addInitScript((key) => sessionStorage.setItem(key, "1"), INTRO.sessionKey);
  // Hold back every script: only the server's HTML and the inline script can act.
  await page.route("**/*.js", () => {});
  await page.goto("/", { waitUntil: "commit" });
  await expect(heading(page)).toBeVisible();
  await expect(page.locator("[data-intro]")).toBeHidden();
});

test("a 3D bundle that fails to download shows the website", async ({ page }) => {
  let blocked = 0;
  await page.route("**/*.js", async (route) => {
    const response = await route.fetch();
    if ((await response.text()).includes("THREE.WebGLRenderer")) {
      blocked++;
      return route.abort();
    }
    return route.fulfill({ response });
  });
  await page.goto("/");
  await expect(page.locator("[data-intro]")).toHaveCount(0, { timeout: 20_000 });
  await expect(heading(page)).toBeVisible();
  expect(blocked).toBeGreaterThan(0);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the website is readable and its links work", async ({ page }) => {
    await page.goto("/");
    await expect(heading(page)).toBeVisible();
    await expect(page.locator("[data-intro]")).toBeHidden();
    await page.locator("#top").getByRole("link", { name: "Explore events" }).click();
    await expect(page.getByRole("heading", { name: "Events and contests" })).toBeInViewport();
    await expect(page.locator("#events").getByRole("article")).toHaveCount(6);
  });
});

test("the site sends its protective headers and share image", async ({ page, request }) => {
  const response = await request.get("/");
  expect(response.headers()["x-content-type-options"]).toBe("nosniff");
  expect(response.headers()["x-frame-options"]).toBe("SAMEORIGIN");
  expect(response.headers()["x-powered-by"]).toBeUndefined();
  await page.goto("/design");
  const image = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(image).toContain("opengraph-image");
  expect((await request.get(new URL(image!).pathname)).ok()).toBe(true);
  // Sample content must not be indexed.
  await page.goto("/?t=0");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});
