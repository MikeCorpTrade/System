import { expect, test, type Page } from "@playwright/test";

const VARIANTS = ["corners", "octagon", "lines"] as const;

const running = (page: Page) => page.evaluate(() => document.getAnimations().length);
const animations = (page: Page, id: string) =>
  page.getByTestId(id).evaluate((el) =>
    [...el.querySelectorAll(".sys-frame-art *")]
      .map((part) => getComputedStyle(part))
      .filter((s) => s.animationName !== "none")
      .map((s) => `${s.animationDuration} x${s.animationIterationCount}`),
  );

test("works under a CSP without unsafe-inline or unsafe-eval", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error" && !m.text().includes("favicon")) problems.push(m.text());
  });
  page.on("pageerror", (e) => problems.push(String(e)));
  const policy = (await page.goto("/"))?.headers()["content-security-policy"] ?? "";
  expect(policy).toContain("style-src 'self'");
  expect(policy).not.toMatch(/unsafe/);
  await page.getByRole("button", { name: "Replay entrances" }).click();
  await expect(page.getByTestId("corners")).toBeVisible();
  expect(await page.locator("[style]").count()).toBe(0);
  expect(problems).toEqual([]);
});

for (const variant of VARIANTS) {
  test(`${variant} draws once in 500 ms and replays on a new mount`, async ({ page }) => {
    await page.goto("/");
    await expect.poll(() => running(page)).toBe(0);
    const declared = await animations(page, variant);
    expect(declared.length).toBeGreaterThan(0);
    expect(new Set(declared)).toEqual(new Set(["0.5s x1"]));
    const started = page.getByTestId(variant).evaluate(
      (old) =>
        new Promise<boolean>((resolve) => {
          document.addEventListener("animationstart", (e) => {
            const frame = (e.target as Element).closest(`[data-testid="${old.dataset["testid"]}"]`);
            if (frame && frame !== old) resolve(true);
          });
          document.documentElement.dataset["ready"] = "1";
        }),
    );
    await expect(page.locator("html[data-ready]")).toBeAttached();
    await page.getByRole("button", { name: "Replay entrances" }).click();
    expect(await started).toBe(true);
    await expect.poll(() => running(page)).toBe(0);
  });
}

test("reduced motion shows complete frames without animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const variant of VARIANTS) {
    await expect(page.getByTestId(variant)).toBeVisible();
    expect(await animations(page, variant)).toEqual([]);
  }
  expect(await running(page)).toBe(0);
});

for (const width of [320, 412, 1280]) {
  test(`fits at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await expect(page.getByTestId("lines")).toBeVisible();
    await expect.poll(() => running(page)).toBe(0);
    const outside = await page.evaluate(() => {
      const wide = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      const parts = [...document.querySelectorAll(".sys-frame")].flatMap((frame) => {
        const box = frame.getBoundingClientRect();
        return [...frame.querySelectorAll(".sys-frame-art > *")].filter((part) => {
          const r = part.getBoundingClientRect();
          return (
            r.width === 0 ||
            r.height === 0 ||
            r.left < box.left - 0.5 ||
            r.right > box.right + 0.5 ||
            r.top < box.top - 0.5 ||
            r.bottom > box.bottom + 0.5
          );
        });
      });
      return { wide, parts: parts.length };
    });
    expect(outside.wide).toBeLessThanOrEqual(0);
    expect(outside.parts).toBe(0);
  });
}

test("the border never blocks the content", async ({ page }) => {
  await page.goto("/");
  const link = page.getByTestId("corners").getByRole("link");
  await link.click();
  await expect(page).toHaveURL(/#top$/);
  const box = await page.getByTestId("corners").boundingBox();
  if (!box) throw new Error("no frame");
  const hit = await page.evaluate(
    ([x, y]) => document.elementFromPoint(x, y)?.closest(".sys-frame-art") === null,
    [box.x + 1, Math.max(box.y + 1, 1)] as const,
  );
  expect(hit).toBe(true);
});

test("borders stay visible in forced colours", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto("/");
  const line = page.getByTestId("lines").locator(".sys-frame-mark").first();
  expect(await line.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(
    "rgba(0, 0, 0, 0)",
  );
});

test("every tone has its own colour in every theme", async ({ page }) => {
  await page.goto("/");
  const seen: string[] = [];
  for (const theme of ["neon", "dark", "light"]) {
    await page.getByLabel("Theme").selectOption(theme);
    const { lines, text } = await page.evaluate(() => {
      const frames = [...document.querySelectorAll('[data-testid^="tone-"]')];
      return {
        text: getComputedStyle(frames[0] as Element).color,
        lines: frames.map((f) => {
          const path = f.querySelector(".sys-frame-art path");
          return path ? getComputedStyle(path).stroke : "";
        }),
      };
    });
    // An undefined variable falls back to the text colour.
    expect(new Set([...lines, text]).size, theme).toBe(6);
    seen.push(lines.join());
  }
  expect(new Set(seen).size).toBe(3);
});
