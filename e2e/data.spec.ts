import { expect, test } from "@playwright/test";

const THEMES = ["neon", "dark", "light"] as const;

test("every text is readable and every bar visible, in the three themes", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const theme of THEMES) {
    await page.getByLabel("Theme").selectOption(theme);
    const { texts, bars } = await page.getByTestId("data").evaluate((root) => {
      const context = document.createElement("canvas").getContext("2d");
      if (!context) throw new Error("no canvas");
      const light = (colours: string[]) => {
        for (const colour of colours) {
          context.fillStyle = colour;
          context.fillRect(0, 0, 1, 1);
        }
        return [...context.getImageData(0, 0, 1, 1).data.slice(0, 3)]
          .map((v) => v / 255)
          .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
          .reduce((sum, v, i) => sum + v * ([0.2126, 0.7152, 0.0722][i] ?? 0), 0);
      };
      /** Backgrounds behind an element, from the page to the element itself. */
      const behind = (el: Element) => {
        const layers: string[] = [];
        for (let node: Element | null = el; node; node = node.parentElement) {
          layers.unshift(getComputedStyle(node).backgroundColor);
          const fill = node.querySelector(":scope > .sys-frame-art > .sys-frame-fill");
          if (fill) layers.unshift(getComputedStyle(fill).backgroundColor);
        }
        return layers;
      };
      const ratio = (el: Element, colour: string, layers = behind(el)) => {
        const [a, b] = [light(layers), light([...layers, colour])].sort((x, y) => y - x);
        return ((a ?? 0) + 0.05) / ((b ?? 0) + 0.05);
      };
      const texts = [...root.querySelectorAll("*")]
        .filter((el) =>
          [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim()),
        )
        .map((el) => ({ text: el.textContent, ratio: ratio(el, getComputedStyle(el).color) }));
      const bars = [...root.querySelectorAll(".sys-progress-bar rect")].map((el) => ({
        text: el.closest(".sys-progress")?.textContent ?? "",
        ratio: ratio(el, getComputedStyle(el).fill),
      }));
      return { texts, bars };
    });
    expect(texts.length).toBeGreaterThan(50);
    expect(
      texts.filter((t) => t.ratio < 4.5),
      theme,
    ).toEqual([]);
    expect(bars.length).toBeGreaterThan(5);
    expect(
      bars.filter((b) => b.ratio < 3),
      theme,
    ).toEqual([]);
  }
});

test("data components never glow, and corners stay square", async ({ page }) => {
  await page.goto("/");
  const loud = await page.evaluate(() =>
    [...document.querySelectorAll("[class*=sys-]")]
      .filter((el) => !el.closest(".sys-frame-art"))
      .filter((el) => {
        const { filter, boxShadow, borderTopLeftRadius } = getComputedStyle(el);
        return filter !== "none" || boxShadow !== "none" || borderTopLeftRadius !== "0px";
      })
      .map((el) => el.className),
  );
  expect(loud).toEqual([]);
});

test("a bar has exactly its share of the width", async ({ page }) => {
  await page.goto("/");
  for (const [name, share] of [
    ["Nothing done", 0],
    ["Partial", 0.375],
    ["Complete", 1],
    ["Missing", 0],
  ] as const) {
    const real = await page.getByRole("progressbar", { name }).evaluate((el) => {
      const rect = el.querySelector("rect");
      return (rect?.getBoundingClientRect().width ?? -1) / el.getBoundingClientRect().width;
    });
    expect(real, name).toBeCloseTo(share, 3);
  }
});

test("a wide table scrolls with the keyboard, the page does not", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/");
  const area = page.getByRole("region", { name: "Weekly readings" });
  await area.focus();
  expect(await area.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => area.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  const wide = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(wide).toBeLessThanOrEqual(0);
  const message = await page.getByText("No alert recorded.").boundingBox();
  expect(message && message.x >= 0 && message.x + message.width <= 320).toBe(true);
});

test("a list item keeps its title readable on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/");
  const title = page.locator(".sys-item-title", { hasText: "Clean the sensor" });
  const box = await title.boundingBox();
  expect(box?.width).toBeGreaterThan(130);
  expect(box?.height).toBeLessThan(30);
});

test("bars stay visible in forced colours", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto("/");
  const { fill, outline } = await page
    .getByRole("progressbar", { name: "Partial" })
    .evaluate((el) => ({
      fill: getComputedStyle(el.querySelector("rect") as Element).fill,
      outline: getComputedStyle(el).outlineStyle,
    }));
  const canvas = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(fill).not.toBe(canvas);
  expect(outline).toBe("solid");
});
