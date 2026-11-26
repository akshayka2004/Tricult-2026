import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { INTRO } from "../src/animations/animationConfig";

async function expectNoViolations(page: Page, state: string) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const found = violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" "))}`);
  expect.soft(found, state).toEqual([]);
}

async function openSite(page: Page) {
  await page.addInitScript((key) => sessionStorage.setItem(key, "1"), INTRO.sessionKey);
  await page.goto("/");
  await expect(page.locator("[data-intro]")).toHaveCount(0);
}

test("automated checks pass in the introduction and its poster", async ({ page }) => {
  await page.goto("/?t=1.1");
  await page.waitForFunction(() => window.__tricult !== undefined, undefined, { timeout: 30_000 });
  await expectNoViolations(page, "intro");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator('[data-intro="static"]')).toBeVisible();
  await expectNoViolations(page, "poster");
});

test("automated checks pass across the website", async ({ page }) => {
  // Reduced motion keeps revealed content at full opacity while it is analysed.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openSite(page);
  await expectNoViolations(page, "home");
  await page.getByRole("button", { name: "Enlarge: Musicians" }).click();
  await expectNoViolations(page, "gallery viewer");
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 390, height: 800 });
  await page.getByRole("button", { name: "Menu" }).click();
  await expectNoViolations(page, "menu");
  await page.goto("/design");
  await expectNoViolations(page, "design");
  await page.goto("/nothing-here");
  await expectNoViolations(page, "not found");
});

test("the first Tab offers to skip to the content", async ({ page }) => {
  await openSite(page);
  await page.keyboard.press("Tab");
  const link = page.getByRole("link", { name: "Skip to content" });
  await expect(link).toBeFocused();
  await expect(link).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
});

test("skipping by keyboard leaves focus on the content", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('[data-intro="playing"]')).toBeVisible({ timeout: 20_000 });
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
});

test("moving things can be paused", async ({ page }) => {
  await openSite(page);
  const ticker = page.locator(".ticker");
  const state = () => ticker.evaluate((el) => getComputedStyle(el).animationPlayState);
  expect(await state()).toBe("running");
  await page.getByRole("button", { name: "Pause motion" }).first().click();
  expect(await state()).toBe("paused");

  const art = page.getByRole("img", { name: "Animated artwork for Professionals" });
  await art.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  const frame = () => art.evaluate((el) => (el as HTMLCanvasElement).toDataURL());
  const still = await frame();
  await page.waitForTimeout(800);
  expect(await frame()).toBe(still);
  await page.getByRole("button", { name: "Play motion" }).first().click();
  // That button sits by the ticker; bring the artwork, which only plays on screen, back.
  await art.scrollIntoViewIfNeeded();
  await expect.poll(frame).not.toBe(still);
});
