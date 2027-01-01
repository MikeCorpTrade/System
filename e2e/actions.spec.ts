import { expect, test, type Page } from "@playwright/test";

const THEMES = ["neon", "dark", "light"] as const;
const LOOKS = ["primary", "outline", "ghost", "danger"] as const;
const TONES = ["info", "reward", "success", "danger"] as const;
const COLOURS = TONES.flatMap((tone) => [`primary ${tone}`, `outline ${tone}`]);
const button = (page: Page, name: string) =>
  page.getByTestId("buttons").getByRole("button", { name, exact: true });

/** Contrast between the label and what is behind it, all translucent layers included. */
const contrast = (page: Page, name: string) =>
  button(page, name).evaluate((el) => {
    const context = document.createElement("canvas").getContext("2d");
    if (!context) throw new Error("no canvas");
    const paint = (colour: string) => {
      context.fillStyle = colour;
      context.fillRect(0, 0, 1, 1);
    };
    const light = () =>
      [...context.getImageData(0, 0, 1, 1).data.slice(0, 3)]
        .map((v) => v / 255)
        .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
        .reduce((sum, v, i) => sum + v * ([0.2126, 0.7152, 0.0722][i] ?? 0), 0);
    const back = (node: Element | null, pseudo?: string) =>
      node && paint(getComputedStyle(node, pseudo).backgroundColor);
    back(document.querySelector(".page"));
    back(el.closest(".sys-frame")?.querySelector(".sys-frame-fill") ?? null);
    back(el);
    const behind = light();
    paint(getComputedStyle(el).color);
    const [a, b] = [behind, light()].sort((x, y) => y - x) as [number, number];
    return (a + 0.05) / (b + 0.05);
  });

test("labels are readable in every theme, also under the pointer", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const theme of THEMES) {
    await page.getByLabel("Theme").selectOption(theme);
    for (const look of [...LOOKS, ...COLOURS]) {
      await page.mouse.move(0, 0);
      expect(await contrast(page, look), `${theme} ${look}`).toBeGreaterThanOrEqual(4.5);
      await button(page, look).hover();
      expect(await contrast(page, look), `${theme} ${look} hover`).toBeGreaterThanOrEqual(4.5);
    }
  }
});

test("a button is a thin line and a light tint: no glow and no solid block", async ({ page }) => {
  await page.goto("/");
  for (const theme of THEMES) {
    await page.getByLabel("Theme").selectOption(theme);
    for (const look of LOOKS) {
      await button(page, look).hover();
      const style = await button(page, look).evaluate((el) => {
        const { filter, boxShadow, borderTopWidth, backgroundColor } = getComputedStyle(el);
        const alpha = Number(/\/ ([\d.]+)\)$/.exec(backgroundColor)?.[1] ?? 1);
        return { filter, boxShadow, borderTopWidth, light: alpha <= 0.25 };
      });
      expect(style, `${theme} ${look}`).toEqual({
        filter: "none",
        boxShadow: "none",
        borderTopWidth: "1px",
        light: true,
      });
    }
  }
});

test("sizes are 32, 44 and 52 px, icon buttons 44 px", async ({ page }) => {
  await page.goto("/");
  for (const [name, height] of [
    ["size sm", 32],
    ["size md", 44],
    ["size lg", 52],
    ["Add, outline", 44],
  ] as const) {
    const box = await button(page, name).boundingBox();
    expect(box?.height, name).toBe(height);
    if (name.startsWith("Add")) expect(box?.width).toBe(44);
  }
  const link = await page.getByRole("link", { name: "a link", exact: true }).boundingBox();
  expect(link?.height).toBe(44);
});

test("loading blocks a second click and keeps the focus", async ({ page }) => {
  await page.goto("/");
  await button(page, "Save").focus();
  await page.keyboard.press("Enter");
  await expect(button(page, "Saving")).toBeFocused();
  await page.keyboard.press("Enter");
  await button(page, "Saving").click({ force: true });
  await expect(page.getByText("Saved 1 times")).toBeVisible();
  await button(page, "Finish saving").click();
  await expect(button(page, "Save")).toBeEnabled();
});

test("tabs follow the keyboard and show a focus ring", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("tab", { name: "Day" }).click();
  await page.keyboard.press("End");
  const year = page.getByRole("tab", { name: "Year" });
  await expect(year).toBeFocused();
  await expect(year).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tabpanel", { name: "Year" })).toContainText("year tab");
  expect(await year.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe("solid");
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("tab", { name: "Week" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("tabpanel", { name: "Week" })).toBeFocused();
});

test("nothing transitions under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const target of [button(page, "outline"), page.getByRole("tab", { name: "Day" })])
    expect(await target.evaluate((el) => getComputedStyle(el).transitionDuration)).toBe("0s");
});

test("forced colours keep button borders and the selected tab visible", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto("/");
  const line = (name: string) =>
    page
      .getByRole("tab", { name })
      .evaluate((el) => [
        getComputedStyle(el).borderBottomColor,
        getComputedStyle(document.body).backgroundColor,
      ]);
  const [selected, canvas] = await line("Day");
  const [other] = await line("Year");
  expect(selected).not.toBe(other);
  expect(selected).not.toBe(canvas);
  for (const look of LOOKS) {
    const border = await button(page, look).evaluate((el) => getComputedStyle(el).borderTopColor);
    expect(border).not.toBe(canvas);
    expect(border).not.toBe("rgba(0, 0, 0, 0)");
  }
});
