import { expect, test, type Page } from "@playwright/test";

const open = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).click();

/** Freezes the entrance of the page frame at a given time. */
const freeze = (page: Page, ms: number) =>
  page.evaluate((time) => {
    for (const animation of document.getAnimations()) {
      animation.pause();
      animation.currentTime = time;
    }
  }, ms);

const opacity = (page: Page, selector: string) =>
  page
    .getByTestId("screen")
    .locator(selector)
    .first()
    .evaluate((el) => Number(getComputedStyle(el).opacity));

test("a page change draws the frame, then the content, in 500 ms", async ({ page }) => {
  await page.goto("/");
  for (const name of ["Reports", "Archive", "Overview"]) {
    await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0);
    await open(page, name);
    await expect(page.getByRole("heading", { name })).toBeAttached();
    const ends = await page
      .getByTestId("screen")
      .evaluate((el) =>
        el
          .getAnimations({ subtree: true })
          .map((a) => Number(a.effect?.getComputedTiming().endTime)),
      );
    expect(ends.length).toBeGreaterThan(0);
    expect(Math.max(...ends)).toBe(500);
    await freeze(page, 125);
    const half = await opacity(page, ".sys-frame-fill");
    expect(half).toBeGreaterThan(0);
    expect(half).toBeLessThan(1);
    expect(await opacity(page, "h3")).toBe(0);
    await freeze(page, 499);
    expect(await opacity(page, ".sys-frame-fill")).toBe(1);
    expect(await opacity(page, "h3")).toBeGreaterThan(0.9);
    await page.evaluate(() => document.getAnimations().forEach((a) => a.finish()));
  }
});

test("the content can be used before it is visible", async ({ page }) => {
  await page.goto("/");
  await open(page, "Reports");
  await freeze(page, 100);
  await page.getByTestId("screen").getByRole("link").click();
  await expect(page).toHaveURL(/#screen$/);
});

test("reduced motion shows the new page at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByLabel("600 ms pause before a page").check();
  await open(page, "Archive");
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  expect(await opacity(page, "h3")).toBe(1);
  expect(await opacity(page, ".sys-frame-fill")).toBe(1);
});

test("text stays readable on every fill, and every fill has its own colour", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const theme of ["neon", "dark", "light"]) {
    await page.getByLabel("Theme").selectOption(theme);
    const { ratios, colours } = await page.evaluate(() => {
      const context = document.createElement("canvas").getContext("2d");
      if (!context) throw new Error("no canvas");
      const rgb = (colour: string) => {
        context.fillStyle = colour;
        context.fillRect(0, 0, 1, 1);
        return [...context.getImageData(0, 0, 1, 1).data.slice(0, 3)];
      };
      const light = (colour: string) =>
        rgb(colour)
          .map((v) => v / 255)
          .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
          .reduce((sum, v, i) => sum + v * ([0.2126, 0.7152, 0.0722][i] ?? 0), 0);
      const text = getComputedStyle(document.querySelector(".muted") as Element).color;
      const surface = getComputedStyle(document.querySelector(".page") as Element).backgroundColor;
      const fills = [...document.querySelectorAll('[data-testid^="tone-"] .sys-frame-fill')].map(
        (el) => getComputedStyle(el).backgroundColor,
      );
      return {
        colours: [surface, ...fills].map((c) => rgb(c).join()),
        ratios: fills.map((fill) => {
          const [a, b] = [light(text), light(fill)].sort((x, y) => y - x) as [number, number];
          return (a + 0.05) / (b + 0.05);
        }),
      };
    });
    expect(ratios).toHaveLength(5);
    expect(Math.min(...ratios), theme).toBeGreaterThanOrEqual(4.5);
    expect(new Set(colours).size, theme).toBe(6);
  }
});

test("the fill leaves the text readable in forced colours", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  await page.goto("/");
  const { fill, text } = await page.getByTestId("screen").evaluate((el) => ({
    fill: getComputedStyle(el.querySelector(".sys-frame-fill") as Element).backgroundColor,
    text: getComputedStyle(el.querySelector("h3") as Element).color,
  }));
  expect(fill).not.toBe(text);
});
