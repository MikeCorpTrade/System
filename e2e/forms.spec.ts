import { expect, test, type Page } from "@playwright/test";

const THEMES = ["neon", "dark", "light"] as const;
const FIELDS = ["Station name", "Interval", "First reading", "Notes", "Search stations"];

/** Opens the page with the error visible. */
async function refuse(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByText("Enter a name for the station.")).toBeVisible();
}

/** Gives a control the look of one filled by the browser. */
async function autofill(page: Page, selector: string) {
  const browser = await page.context().newCDPSession(page);
  await browser.send("DOM.enable");
  await browser.send("CSS.enable");
  const { root } = await browser.send("DOM.getDocument");
  const { nodeId } = await browser.send("DOM.querySelector", { nodeId: root.nodeId, selector });
  await browser.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: ["autofill"] });
}

test("text, borders and errors are visible in the three themes", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await refuse(page);
  await autofill(page, "[name=email]");
  await expect(page.locator("[name=email]:autofill")).toBeVisible();
  for (const theme of THEMES) {
    await page.getByLabel("Theme").selectOption(theme);
    const { texts, lines, error } = await page.getByTestId("forms").evaluate((root) => {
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
      const behind = (el: Element | null) => {
        const layers: string[] = [];
        for (let node = el; node; node = node.parentElement)
          layers.unshift(getComputedStyle(node).backgroundColor);
        return layers;
      };
      const ratio = (layers: string[], colour: string) => {
        const [a, b] = [light(layers), light([...layers, colour])].sort((x, y) => y - x);
        return ((a ?? 0) + 0.05) / ((b ?? 0) + 0.05);
      };
      const controls = [...root.querySelectorAll(".sys-control:not(:disabled)")];
      const written = [...root.querySelectorAll("*")].filter((el) =>
        [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim()),
      );
      const texts = [...new Set([...written, ...controls])].map((el) => ({
        text: el.textContent || el.getAttribute("name"),
        ratio: ratio(behind(el), getComputedStyle(el).color),
      }));
      for (const el of controls.filter((c) => c.hasAttribute("placeholder")))
        texts.push({
          text: "placeholder",
          ratio: ratio(behind(el), getComputedStyle(el, "::placeholder").color),
        });
      const border = (el: Element) => getComputedStyle(el).borderBottomColor;
      const lines = controls.flatMap((el) =>
        // Against the page around the control, and against the inside of the control.
        [el.parentElement, el].map((side) => ({
          name: el.getAttribute("name"),
          ratio: ratio(behind(side), border(el)),
        })),
      );
      const wrong = root.querySelector('[aria-invalid="true"]');
      const right = root.querySelector(".sys-control:not([aria-invalid])");
      if (!wrong || !right) throw new Error("no error shown");
      return { texts, lines, error: border(wrong) !== border(right) };
    });
    expect(texts.length).toBeGreaterThan(20);
    expect(
      texts.filter((t) => t.ratio < 4.5),
      theme,
    ).toEqual([]);
    expect(lines.length).toBeGreaterThan(10);
    expect(
      lines.filter((l) => l.ratio < 3),
      theme,
    ).toEqual([]);
    expect(error, theme).toBe(true);
  }
});

test("controls are flat, on one 1 px line, 56 px high in a Field, with 16 px text", async ({
  page,
}) => {
  await refuse(page);
  await page.getByLabel("Station name").blur(); // Its line is thicker while it has the focus.
  for (const name of FIELDS) {
    const control = page.getByLabel(name);
    const look = await control.evaluate((el) => {
      const s = getComputedStyle(el);
      return [
        s.borderTopWidth,
        s.borderBottomWidth,
        s.borderLeftWidth,
        s.borderRightWidth,
        s.borderTopLeftRadius,
        s.boxShadow,
        s.filter,
        s.fontSize,
      ];
    });
    expect(look, name).toEqual(["0px", "1px", "0px", "0px", "0px", "none", "none", "16px"]);
    // The only backgrounds are the marks at the ends of the lines, never a pattern.
    const marks = await control.evaluate((el) => {
      const s = getComputedStyle(el);
      return [s.backgroundSize, s.backgroundRepeat];
    });
    expect(new Set(marks[0]?.split(", ")), name).toEqual(new Set(["18px 1px"]));
    expect(new Set(marks[1]?.split(", ")), name).toEqual(new Set(["no-repeat"]));
    const height = (await control.boundingBox())?.height;
    if (name === "Notes") expect(height).toBeGreaterThan(60);
    else expect(height, name).toBe(name === "Search stations" ? 44 : 56);
  }
});

test("controls have the line of the buttons, lit on hover", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const line = (el: Element) => getComputedStyle(el).borderBottomColor;
  for (const theme of THEMES) {
    await page.getByLabel("Theme").selectOption(theme);
    await page.mouse.move(0, 0);
    const still = await page.getByRole("button", { name: "Send" }).evaluate(line);
    for (const name of FIELDS)
      expect(await page.getByLabel(name).evaluate(line), `${theme} ${name}`).toBe(still);
    await page.getByRole("button", { name: "Send" }).hover();
    const lit = await page.getByRole("button", { name: "Send" }).evaluate(line);
    expect(lit).not.toBe(still);
    await page.getByLabel("Station name").hover();
    expect(await page.getByLabel("Station name").evaluate(line), theme).toBe(lit);
  }
});

test("a form can be used with the keyboard alone", async ({ page }) => {
  await page.goto("/");
  const name = page.getByLabel("Station name");
  await name.focus();
  await page.keyboard.press("Enter");
  const error = page.getByText("Enter a name for the station.");
  await expect(error).toBeVisible();
  await expect(name).toBeFocused();
  await expect(name).toHaveAccessibleDescription(
    "Shown on every report. Enter a name for the station.",
  );
  const ring = () =>
    page.evaluate(() => {
      const s = getComputedStyle(document.activeElement as Element);
      return `${s.outlineStyle} ${s.outlineWidth}`;
    });
  expect(await ring()).toBe("solid 2px");
  await page.keyboard.type("West pier");
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Contact email")).toBeFocused();
  await page.keyboard.press("Tab");
  const interval = page.getByLabel("Interval");
  await expect(interval).toBeFocused();
  expect(await ring()).toBe("solid 2px");
  await page.keyboard.press("E");
  await page.getByLabel("Notes").focus();
  expect(await ring()).toBe("solid 2px");
  await page.keyboard.type("Windy");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(error).toBeHidden();
  await expect(name).not.toHaveAttribute("aria-invalid");
  const sent = page.getByTestId("forms").getByRole("status");
  await expect(sent).toContainText("name: West pier");
  await expect(sent).toContainText(`interval: ${await interval.inputValue()}`);
  await expect(sent).toContainText("notes: Windy");
  await expect(sent).not.toContainText("serial");
});

test("a click on the label or on the arrow reaches the control", async ({ page }) => {
  await page.goto("/");
  const forms = page.getByTestId("forms");
  // The label lets the click through to the control under it.
  const label = forms.getByText("Station name", { exact: true });
  await label.scrollIntoViewIfNeeded();
  const box = await label.boundingBox();
  if (!box) throw new Error("no label");
  await page.mouse.click(box.x + 20, box.y + box.height / 2);
  await expect(page.getByLabel("Station name")).toBeFocused();
  const interval = page.getByLabel("Interval");
  await interval.scrollIntoViewIfNeeded();
  const hit = await interval.evaluate((el) => {
    const arrow = el.parentElement?.querySelector("svg")?.getBoundingClientRect();
    return (
      arrow &&
      document.elementFromPoint(arrow.x + arrow.width / 2, arrow.y + arrow.height / 2) === el
    );
  });
  expect(hit).toBe(true);
});

test("long text never widens the page at 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await refuse(page);
  const check = async () => {
    const wide = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(wide).toBeLessThanOrEqual(0);
    for (const control of await page.locator(".sys-control").all()) {
      const box = await control.boundingBox();
      expect(box && box.x >= 0 && box.x + box.width <= 320).toBe(true);
    }
  };
  await check();
  await page.getByLabel("Interval").selectOption({ index: 2 });
  await page.getByLabel("Station name").fill("VeryLongName".repeat(20));
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByTestId("forms").getByRole("status")).toContainText("VeryLongName");
  await check();
});

test("forced colours keep borders, the arrow and the error visible", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await refuse(page);
  const canvas = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  for (const name of FIELDS) {
    const border = await page
      .getByLabel(name)
      .evaluate((el) => getComputedStyle(el).borderBottomColor);
    expect(border, name).not.toBe(canvas);
    expect(border, name).not.toBe("rgba(0, 0, 0, 0)");
  }
  const arrow = await page
    .getByTestId("forms")
    .locator(".sys-select-arrow")
    .first()
    .evaluate((el) => getComputedStyle(el).stroke);
  expect(arrow).not.toBe(canvas);
});

test("the label takes the place of an empty value, and leaves it to the value", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const email = page.getByLabel("Contact email");
  const top = async () => {
    const label = await page.getByTestId("forms").getByText("Contact email").boundingBox();
    const box = await email.boundingBox();
    if (!label || !box) throw new Error("not visible");
    expect(label.y).toBeGreaterThanOrEqual(box.y);
    return label.y - box.y;
  };
  expect(await top()).toBe(12);
  await email.focus();
  expect(await top()).toBe(0);
  expect(await email.evaluate((el) => getComputedStyle(el).boxShadow)).toContain("0px 2px 0px");
  await email.fill("a@example.com");
  await email.blur();
  expect(await top()).toBe(0);
});
