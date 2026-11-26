import { expect, test } from "@playwright/test";
import { INTRO } from "../src/animations/animationConfig";

const SECTIONS = ["top", "about", "cultures", "events", "schedule", "gallery", "venue", "register"];

/** Saves each landing page section as a still for visual review. */
test("captures the landing page", async ({ page }, info) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") problems.push(message.text());
  });
  await page.addInitScript((key) => sessionStorage.setItem(key, "1"), INTRO.sessionKey);
  await page.goto("/");

  // Walk down the page so everything revealed on scroll has appeared.
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y <= height; y += 300) {
    await page.evaluate((to) => window.scrollTo({ top: to, behavior: "instant" }), y);
    await page.waitForTimeout(90);
  }

  for (const id of SECTIONS) {
    const section = page.locator(`#${id}`);
    await section.evaluate((el) => el.scrollIntoView({ behavior: "instant", block: "center" }));
    await page.waitForTimeout(900);
    await section.screenshot({ path: `artifacts/${info.project.name}/section-${id}.png` });
  }
  const footer = page.locator("footer");
  await footer.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await footer.screenshot({ path: `artifacts/${info.project.name}/section-footer.png` });

  expect(problems).toEqual([]);
});
