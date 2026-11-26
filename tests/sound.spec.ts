import { expect, type Page, test } from "@playwright/test";
import { CULTURE_AT, REVEAL_AT } from "../src/animations/animationConfig";
import { createConductor, type Cue, SCORE } from "../src/audio/score";

declare global {
  interface Window {
    audioLog: { contexts: number; starts: number };
  }
}

/** Counts audio contexts and started sounds without changing how they behave. */
async function listen(page: Page) {
  await page.addInitScript(() => {
    window.audioLog = { contexts: 0, starts: 0 };
    const Original = window.AudioContext;
    window.AudioContext = class extends Original {
      constructor() {
        super();
        window.audioLog.contexts++;
      }
    };
    for (const kind of [OscillatorNode, AudioBufferSourceNode]) {
      const start = kind.prototype.start;
      kind.prototype.start = function (this: AudioScheduledSourceNode, ...args: number[]) {
        window.audioLog.starts++;
        return (start as (...a: number[]) => void).apply(this, args);
      } as typeof start;
    }
  });
}

const log = (page: Page) => page.evaluate(() => window.audioLog);
/** The introduction and the website header each carry the switch; only one is usable at a time. */
const introToggle = (page: Page) =>
  page.getByRole("dialog", { name: "TRICULT introduction" }).getByRole("button", { name: "Sound" });
const toggle = (page: Page) => page.getByRole("banner").getByRole("button", { name: "Sound" });
const playing = (page: Page) => page.locator('[data-intro="playing"]');

test("no sound or audio context before the visitor asks", async ({ page }) => {
  await listen(page);
  await page.goto("/");
  await expect(playing(page)).toBeVisible({ timeout: 20_000 });
  await expect(introToggle(page)).toHaveAttribute("aria-pressed", "false");
  await page.waitForTimeout(2500);
  expect(await log(page)).toEqual({ contexts: 0, starts: 0 });
});

test("switching sound on plays the score, and the choice is kept", async ({ page }) => {
  await listen(page);
  await page.goto("/");
  await expect(playing(page)).toBeVisible({ timeout: 20_000 });
  await introToggle(page).click();
  await expect(introToggle(page)).toHaveAttribute("aria-pressed", "true");
  // The zipper alone starts dozens of clicks.
  await expect.poll(async () => (await log(page)).starts, { timeout: 8000 }).toBeGreaterThan(60);

  // Still available, and still on, once the website is showing.
  await page.getByRole("button", { name: "Skip intro" }).click();
  await expect(toggle(page)).toBeVisible();
  await expect(toggle(page)).toHaveAttribute("aria-pressed", "true");
  await page.waitForTimeout(400);
  const afterSkip = (await log(page)).starts;
  await page.waitForTimeout(2000);
  expect((await log(page)).starts).toBe(afterSkip);

  // Replaying plays it again.
  await page.getByRole("button", { name: "Replay intro" }).click();
  await expect
    .poll(async () => (await log(page)).starts, { timeout: 15_000 })
    .toBeGreaterThan(afterSkip + 60);

  await page.reload();
  await expect(toggle(page)).toHaveAttribute("aria-pressed", "true");
  expect((await log(page)).contexts).toBe(0);
});

test("switching sound off silences everything", async ({ page }) => {
  await listen(page);
  await page.goto("/");
  await expect(playing(page)).toBeVisible({ timeout: 20_000 });
  await introToggle(page).click();
  await introToggle(page).click();
  await page.waitForTimeout(400);
  const quiet = (await log(page)).starts;
  await page.waitForTimeout(3000);
  expect((await log(page)).starts).toBe(quiet);
});

test("every cue is audible and the mix never clips", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "the mix is the same on every device");
  await page.goto("/?t=0");
  await page.waitForFunction(() => window.__tricult !== undefined, undefined, { timeout: 30_000 });
  const mix = await page.evaluate(() => window.__tricult!.measureSound());
  console.log(
    `peak ${mix.peak.toFixed(2)}; ` +
      mix.cues.map((cue) => `${cue.sound} ${cue.rms.toFixed(3)}`).join(", "),
  );
  expect(mix.peak).toBeLessThan(1);
  expect(mix.cues.filter((cue) => cue.rms < 0.008)).toEqual([]);
});

test.describe("score", () => {
  test.beforeEach(({}, info) => {
    test.skip(info.project.name !== "desktop", "logic only needs to run once");
  });

  test("follows the animation timings", () => {
    expect(SCORE).toHaveLength(10);
    expect(SCORE.find((cue) => cue.sound === "professionals")!.at).toBeLessThan(CULTURE_AT(0));
    expect(SCORE.at(-1)!.at).toBeGreaterThan(REVEAL_AT);
  });

  test("each cue plays once in playback and not when scrubbing", () => {
    const heard: string[] = [];
    const conduct = createConductor((cue: Cue) => heard.push(cue.sound));
    for (let t = 0; t < 10; t += 1 / 60) conduct(t, true);
    expect(heard).toEqual(SCORE.map((cue) => cue.sound));

    heard.length = 0;
    conduct(0, false);
    conduct(8, false);
    conduct(2, true);
    expect(heard).toEqual([]);
  });
});
