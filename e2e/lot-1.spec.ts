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
  test(`${variant} draws once in 250 ms and replays on a new mount`, async ({ page }) => {
    await page.goto("/");
    await expect.poll(() => running(page)).toBe(0);
    const declared = await animations(page, variant);
    expect(declared.length).toBeGreaterThan(0);
    expect(new Set(declared)).toEqual(new Set(["0.25s x1"]));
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
  await page.getByTestId("corners").scrollIntoViewIfNeeded();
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

const THEMES = ["neon", "dark", "light"] as const;

test("every tone has its own colour in every theme", async ({ page }) => {
  await page.goto("/");
  for (const theme of THEMES) {
    await page.getByLabel("Theme").selectOption(theme);
    const tones = await page.evaluate(() =>
      [...document.querySelectorAll('[data-testid^="tone-"]')].map((frame) => {
        const line = frame.querySelector(".sys-frame-art line");
        return line ? getComputedStyle(line).stroke : "";
      }),
    );
    expect(tones).toHaveLength(4);
    expect(new Set(tones).size, theme).toBe(4);
    // An undefined variable falls back to the text colour.
    const text = await page.locator(".page").evaluate((el) => getComputedStyle(el).color);
    expect(tones, theme).not.toContain(text);
    if (theme === "dark") expect(tones[0]).toBe("rgb(255, 255, 255)");
    if (theme === "light") expect(tones[0]).toBe("rgb(0, 0, 0)");
  }
});

test("only neon glows, and no page has a pattern", async ({ page }) => {
  await page.goto("/");
  for (const theme of THEMES) {
    await page.getByLabel("Theme").selectOption(theme);
    const { glows, images } = await page.evaluate(() => {
      const styles = [...document.querySelectorAll("body, .page, .page *")].map((el) =>
        getComputedStyle(el),
      );
      return {
        glows: styles.filter((s) => s.filter !== "none" || s.boxShadow !== "none").length,
        // Form controls draw their marks as backgrounds: forms.spec.ts checks that they are only lines.
        images: [...document.querySelectorAll("body, .page, .page *:not(.sys-control)")].filter(
          (el) => getComputedStyle(el).backgroundImage !== "none",
        ).length,
      };
    });
    expect(glows > 0, theme).toBe(theme === "neon");
    expect(images, theme).toBe(0);
  }
});

/** Visible thickness in CSS pixels of the top line, `inset` pixels from the left of the frame. */
async function thickness(page: Page, id: string, inset: number, colour: string) {
  const frame = page.getByTestId(id);
  await frame.scrollIntoViewIfNeeded();
  const box = await frame.boundingBox();
  if (!box) throw new Error("no frame");
  const png = await page.screenshot({
    clip: { x: Math.round(box.x) + inset, y: Math.floor(box.y) - 4, width: 1, height: 12 },
  });
  const reader = await page.context().newPage();
  const sum = await reader.evaluate(
    async ([data, line]) => {
      const image = new Image();
      image.src = `data:image/png;base64,${data}`;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("no canvas");
      context.fillStyle = line;
      context.fillRect(0, 0, 1, 1);
      const full = context.getImageData(0, 0, 1, 1).data[0] ?? 0;
      context.drawImage(image, 0, 0);
      // Light added to the background, so an antialiased line counts for what it covers.
      const { data: px } = context.getImageData(0, 0, 1, image.height);
      const back = px[0] ?? 0;
      let total = 0;
      for (let i = 0; i < px.length; i += 4) total += ((px[i] ?? 0) - back) / (full - back);
      return total / (image.height / 12);
    },
    [png.toString("base64"), colour] as const,
  );
  await reader.close();
  return sum;
}

test("lines are 1 px thick, corners and marks 2 px, at any corner size", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByLabel("Theme").selectOption("dark");
  // The fill would count as part of the line.
  await page.getByLabel("Fill").uncheck();
  for (const corner of [16, 30, 48]) {
    // `inset` is inside the corner or the mark, or past it for the outline and the octagon.
    for (const [id, part, inset, px] of [
      ["corners", ".sys-frame-outline", 80, 1],
      ["corners", "line", 6, 2],
      ["octagon", ".sys-frame-edge", 20, 1],
      ["lines", ".sys-frame-mark", 6, 2],
    ] as const) {
      const colour = await page.getByTestId(id).evaluate(
        (el, [size, selector]) => {
          el.style.setProperty("--sys-corner", `${size}px`);
          for (const line of el.querySelectorAll<HTMLElement>(".sys-frame-outline"))
            line.hidden = selector === "line";
          const drawn = el.querySelector(selector);
          return drawn ? getComputedStyle(drawn).color : "";
        },
        [corner, part] as const,
      );
      const measured = await thickness(page, id, inset, colour);
      expect(Math.abs(measured - px), `${id} ${part} at ${corner}: ${measured}`).toBeLessThan(0.15);
    }
  }
});
