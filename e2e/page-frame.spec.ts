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

/** Share of the top line that is drawn, checked to be centred. */
const width = (page: Page) =>
  page.getByTestId("screen").evaluate((el) => {
    const frame = el.getBoundingClientRect();
    const line = el.querySelector(".sys-frame-outline.sys-at-t")?.getBoundingClientRect();
    if (!line) throw new Error("no outline");
    const middle = (r: DOMRect) => r.left + r.width / 2;
    if (Math.abs(middle(line) - middle(frame)) > 1) throw new Error("not centred");
    return Math.round((line.width / (frame.width - 4)) * 1000) / 1000;
  });

test("a page change waits 600 ms, then draws the frame and the content in 250 ms each", async ({
  page,
}) => {
  await page.goto("/");
  for (const name of ["Reports", "Archive", "Overview"]) {
    await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0);
    await open(page, name);
    await expect(page.getByRole("heading", { name })).toBeAttached();
    await freeze(page, 590);
    expect(await opacity(page, ".sys-frame-fill")).toBe(0);
    expect(await opacity(page, ".sys-frame-corner")).toBe(0);
    expect(await width(page)).toBe(0);
    await freeze(page, 725);
    const half = await width(page);
    expect(half).toBeGreaterThan(0.1);
    expect(half).toBeLessThan(0.9);
    expect(await opacity(page, ".sys-frame-fill")).toBeGreaterThan(0);
    expect(await opacity(page, "h3")).toBe(0);
    await freeze(page, 850);
    expect(await width(page)).toBe(1);
    expect(await opacity(page, ".sys-frame-fill")).toBe(1);
    expect(await opacity(page, "h3")).toBe(0);
    await freeze(page, 1099);
    expect(await opacity(page, "h3")).toBeGreaterThan(0.9);
    const ends = await page.evaluate(() =>
      document.getAnimations().map((a) => Number(a.effect?.getComputedTiming().endTime)),
    );
    expect(Math.max(...ends)).toBe(1100);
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
    expect(ratios).toHaveLength(4);
    expect(Math.min(...ratios), theme).toBeGreaterThanOrEqual(4.5);
    expect(new Set(colours).size, theme).toBe(5);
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

test("unroll grows a line, then opens up and down in 500 ms", async ({ page }) => {
  await page.goto("/");
  const frame = page.getByTestId("unroll");
  const at = (ms: number) =>
    frame.evaluate((el, time) => {
      const all = el.getAnimations({ subtree: true });
      for (const animation of all) {
        animation.pause();
        animation.currentTime = time;
      }
      const art = el.querySelector(".sys-frame-art")?.getBoundingClientRect();
      const box = el.getBoundingClientRect();
      if (!art) throw new Error("no border");
      return {
        count: all.length,
        height: art.height / box.height,
        off: Math.abs(art.top + art.height / 2 - box.top - box.height / 2),
      };
    }, ms);
  const line = await at(200);
  expect(line.count).toBeGreaterThanOrEqual(2);
  expect(line.height).toBeLessThan(0.1);
  const half = await at(350);
  expect(half.height).toBeGreaterThan(0.2);
  expect(half.height).toBeLessThan(0.8);
  expect(half.off).toBeLessThan(1);
  expect((await at(499)).height).toBeGreaterThan(0.95);
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await frame.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
});
