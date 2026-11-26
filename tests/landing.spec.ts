import { expect, type Page, test } from "@playwright/test";
import { INTRO } from "../src/animations/animationConfig";

/** Opens the site as a returning visitor, without the introduction. */
async function openSite(page: Page, path = "/") {
  await page.addInitScript((key) => sessionStorage.setItem(key, "1"), INTRO.sessionKey);
  await page.goto(path);
  await expect(page.locator("[data-intro]")).toHaveCount(0);
}

/** The section's top edge sits just under the sticky header. */
async function expectAtSection(page: Page, id: string) {
  await expect
    .poll(() =>
      page.evaluate((section) => {
        const top = document.getElementById(section)!.getBoundingClientRect().top;
        return Math.abs(top - 64) < 4;
      }, id),
    )
    .toBe(true);
}

test("navigation reaches every section", async ({ page }, info) => {
  await openSite(page);
  const mobile = info.project.name === "mobile";
  for (const label of ["About", "Cultures", "Events", "Schedule", "Gallery", "Venue"]) {
    if (mobile) await page.getByRole("button", { name: "Menu" }).click();
    const nav = page.getByRole("navigation", { name: mobile ? "Menu sections" : "Sections" });
    await nav.getByRole("link", { name: label }).click();
    if (mobile) await expect(page.getByRole("dialog", { name: "Menu" })).toBeHidden();
    await expectAtSection(page, label.toLowerCase());
  }
});

test("phone menu opens, closes with Escape and returns focus", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "the menu is for narrow screens");
  await openSite(page);
  const open = page.getByRole("button", { name: "Menu" });
  await open.click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  await expect(menu).toBeVisible();
  await page.screenshot({ path: "artifacts/mobile/menu.png" });
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(open).toBeFocused();
});

test("hero buttons lead to events and registration", async ({ page }) => {
  await openSite(page);
  const hero = page.locator("#top");
  await hero.getByRole("link", { name: "Explore events" }).click();
  await expectAtSection(page, "events");
  await openSite(page);
  await hero.getByRole("link", { name: "Register" }).click();
  await expectAtSection(page, "register");
});

test("a link to a section skips the introduction", async ({ page }) => {
  await page.goto("/#schedule");
  await expect(page.locator("[data-intro]")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "The programme" })).toBeInViewport();
});

test("culture explorer works by keyboard and filters the events", async ({ page }) => {
  await openSite(page, "/#cultures");
  const tabs = page.getByRole("tablist", { name: "Cultures" });
  await tabs.getByRole("tab", { name: "Professionals" }).focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  const musicians = tabs.getByRole("tab", { name: "Musicians" });
  await expect(musicians).toBeFocused();
  await expect(musicians).toHaveAttribute("aria-selected", "true");

  const art = page.getByRole("img", { name: "Animated artwork for Musicians" });
  await expect(art).toBeVisible();
  const frame = () => art.evaluate((el) => (el as HTMLCanvasElement).toDataURL());
  await page.waitForTimeout(1200);
  const first = await frame();
  await expect.poll(frame).not.toBe(first);

  await page.getByRole("link", { name: /See these events.*1 in Musicians/ }).click();
  const events = page.locator("#events");
  await expect(events.getByRole("article")).toHaveCount(1);
  await expect(events.getByRole("heading", { name: "Band night" })).toBeVisible();
});

test("a hero poster opens its culture", async ({ page }) => {
  await openSite(page);
  await page.getByRole("link", { name: "Explore Gamers" }).click();
  await expect(page.getByRole("tab", { name: "Gamers" })).toHaveAttribute("aria-selected", "true");
});

test("events filter and show participation details", async ({ page }) => {
  await openSite(page, "/#events");
  const events = page.locator("#events");
  await expect(events.getByRole("article")).toHaveCount(6);
  await events.getByRole("button", { name: "Gamers" }).click();
  await expect(events.getByRole("article")).toHaveCount(1);
  await expect(events.getByRole("status")).toHaveText("1 event shown");
  await expect(events.getByText("Who can join")).toBeHidden();
  await events.getByText("How to take part").click();
  await expect(events.getByText("Who can join")).toBeVisible();
  await events.getByRole("button", { name: "All events" }).click();
  await expect(events.getByRole("article")).toHaveCount(6);
});

test("gallery opens, steps through and closes", async ({ page }, info) => {
  await openSite(page, "/#gallery");
  const tile = page.getByRole("button", { name: "Enlarge: Musicians" });
  await tile.click();
  const viewer = page.getByRole("dialog", { name: "Gallery viewer" });
  await expect(viewer).toBeVisible();
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `artifacts/${info.project.name}/lightbox.png` });
  await page.keyboard.press("ArrowRight");
  await expect(viewer.getByText("Kerala traditions")).toBeVisible();
  await viewer.getByRole("button", { name: "Previous" }).click();
  await viewer.getByRole("button", { name: "Previous" }).click();
  await expect(viewer.getByText("Professionals", { exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(tile).toBeFocused();
});

test("registration is visibly closed and sends nothing", async ({ page }) => {
  const posts: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST") posts.push(request.url());
  });
  await openSite(page, "/#register");
  const section = page.locator("#register");
  await expect(section.getByText("Registration is not open yet.")).toBeVisible();
  await expect(section.getByLabel("Full name")).toBeDisabled();
  await expect(section.getByRole("button", { name: "Send registration" })).toBeDisabled();
  expect(posts).toEqual([]);
});

test.describe("connected registration form", () => {
  async function fill(page: Page) {
    await page.getByLabel("Full name").fill("Anu Thomas");
    await page.getByLabel("Email").fill("anu@example.com");
    await page.getByLabel("Phone").fill("+91 98470 12345");
    await page.getByLabel("Event").selectOption("band-night");
    await page.getByLabel("The organisers may contact me").check();
  }
  const send = (page: Page) => page.getByRole("button", { name: "Send registration" }).click();

  test("explains each mistake and focuses the first", async ({ page }) => {
    await page.goto("/design");
    await send(page);
    await expect(page.getByText("Enter your full name.")).toBeVisible();
    await expect(page.getByText("Choose an event.")).toBeVisible();
    await expect(page.getByLabel("Full name")).toBeFocused();
    await expect(page.getByLabel("Full name")).toHaveAttribute("aria-invalid", "true");
  });

  test("sends the details and confirms", async ({ page }) => {
    let body: unknown;
    await page.route("**/design/registration-test", async (route) => {
      body = route.request().postDataJSON();
      await route.fulfill({ status: 201, body: "{}" });
    });
    await page.goto("/design");
    await fill(page);
    await send(page);
    await expect(page.getByText("You are on the list")).toBeVisible();
    expect(body).toMatchObject({ name: "Anu Thomas", eventId: "band-night", consent: true });
  });

  test("reports a failure and keeps what was typed", async ({ page }) => {
    await page.route("**/design/registration-test", (route) => route.fulfill({ status: 500 }));
    await page.goto("/design");
    await fill(page);
    await send(page);
    await expect(page.getByRole("alert").filter({ hasText: "error 500" })).toBeVisible();
    await expect(page.getByLabel("Full name")).toHaveValue("Anu Thomas");
  });
});

test("no sideways scrolling at any width", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "sizes are set explicitly");
  await openSite(page);
  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    await page.waitForTimeout(200);
    const extra = await page.evaluate(() => {
      window.scrollTo({ left: 500, behavior: "instant" });
      return window.scrollX;
    });
    expect.soft(extra, `${width}px`).toBe(0);
    // Text clipped by the page edge would also be hidden by the overflow rule.
    const clipped = await page.evaluate(() =>
      [...document.querySelectorAll("h2, h3, .btn, .chip, .wordmark")]
        .filter((el) => !el.closest("dialog, [role=tablist]"))
        .filter((el) => {
          const box = el.getBoundingClientRect();
          return box.width > 0 && (box.right > window.innerWidth + 1 || box.left < -1);
        })
        .map((el) => el.textContent?.trim().slice(0, 30)),
    );
    expect.soft(clipped, `${width}px`).toEqual([]);
  }
});

test("reduced motion shows everything in place", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openSite(page);
  const hidden = await page.evaluate(
    () =>
      [...document.querySelectorAll<HTMLElement>("main div")].filter(
        (el) => getComputedStyle(el).opacity === "0",
      ).length,
  );
  expect(hidden).toBe(0);
});
