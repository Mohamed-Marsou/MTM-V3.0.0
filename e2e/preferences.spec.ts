/** Pause motion, the pointer switch, the keyboard, text size, contrast and paper. */
import type { Page } from "@playwright/test";
import { expect, isCompact, open, PAGES, ready, test } from "./fixtures";

const running = (page: Page) =>
  page.evaluate(() => document.getAnimations().filter((animation) => animation.playState === "running" && !(animation.timeline && "axis" in animation.timeline)).length);

/** Drawings: their lettering is part of the picture and keeps its size. */
const ARTWORK = '[aria-hidden="true"], svg, [role="img"], .cover, .hand, .csWindow, .csPhone, .csTicket, .svArt, .visually-hidden, .trap, .skipLink';

/** The size of every piece of text that is real content. */
const textSizes = (page: Page) =>
  page.evaluate((artwork) => {
    const found: { what: string; size: number }[] = [];
    for (const element of document.querySelectorAll<HTMLElement>(".site *")) {
      if (element.closest(artwork)) continue;
      if (![...element.childNodes].some((node) => node.nodeType === 3 && node.textContent?.trim())) continue;
      found.push({
        what: `${element.tagName}.${element.getAttribute("class")} "${element.textContent?.trim().slice(0, 30)}"`,
        size: parseFloat(getComputedStyle(element).fontSize),
      });
    }
    return found;
  }, ARTWORK);

test.describe("pause motion", () => {
  test("stops everything that moves, and is remembered", async ({ page }) => {
    await open(page, "/");
    expect(await running(page)).toBeGreaterThan(20);
    const motion = page.locator("footer").getByRole("group", { name: "Motion" });
    await motion.getByRole("button", { name: "Paused" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "paused");
    await expect.poll(() => running(page)).toBe(0);
    await expect(page.locator("h1")).toBeVisible();
    await expect(motion.getByRole("button", { name: "Paused" })).toHaveAttribute("aria-pressed", "true");

    await page.reload();
    await ready(page);
    await expect(page.locator("html")).toHaveAttribute("data-motion", "paused");
    await expect.poll(() => running(page)).toBe(0);
    // Nothing is left waiting for an entrance that will not come.
    for (const part of ["h1 .mask > span", ".hero .lead", ".hero .actions"]) await expect(page.locator(part).first()).toHaveCSS("opacity", "1");

    await motion.getByRole("button", { name: "Playing" }).click();
    await expect(page.locator("html")).not.toHaveAttribute("data-motion", "paused");
    await expect.poll(() => running(page)).toBeGreaterThan(20);
  });

  test("holds the 3D mark still", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop-chrome", "once is enough");
    await page.addInitScript(() => localStorage.setItem("mtm-motion", "paused"));
    await open(page, "/");
    const canvas = page.locator(".markCanvas");
    await expect(page.locator(".markArea")).toHaveClass(/solid/, { timeout: 15_000 });
    await page.waitForTimeout(1500);
    const turn = await canvas.getAttribute("data-turn");
    await page.waitForTimeout(900);
    expect(await canvas.getAttribute("data-turn")).toBe(turn);
  });

  test("is not offered when the device already asks for less motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "/");
    await expect(page.getByRole("group", { name: "Motion" })).toHaveCount(0);
    await expect(page.locator("footer")).toContainText("Off, as your device asks.");
  });
});

test.describe("the pointer", () => {
  const cursorOf = (page: Page) => page.evaluate(() => getComputedStyle(document.body).cursor);
  const moveMouse = async (page: Page) => {
    await page.mouse.move(600, 300);
    await page.mouse.move(620, 320);
  };

  test("can be handed back to the device, and stays that way", async ({ page, hasTouch }) => {
    test.skip(!!hasTouch, "touch screens have no cursor");
    await open(page, "/services/");
    await moveMouse(page);
    expect(await cursorOf(page)).toBe("none");
    await page.locator("footer").getByRole("button", { name: "System" }).click();
    await moveMouse(page);
    expect(await cursorOf(page)).not.toBe("none");
    await expect(page.locator("html")).not.toHaveAttribute("data-cursor-on", "");
    await page.reload();
    await ready(page);
    await moveMouse(page);
    expect(await cursorOf(page)).not.toBe("none");
  });

  for (const [name, media] of [
    ["high contrast", { forcedColors: "active" }],
    ["more contrast", { contrast: "more" }],
  ] as const) {
    test(`stays the device's own in ${name}`, async ({ page, hasTouch, browserName }) => {
      test.skip(!!hasTouch || browserName !== "chromium", "Chrome with a mouse");
      await page.emulateMedia(media);
      await open(page, "/services/");
      await moveMouse(page);
      expect(await cursorOf(page)).not.toBe("none");
      await expect(page.locator(".cur")).toBeHidden();
    });
  }
});

test("a focused control on the home page is never hidden behind something else", async ({ page, hasTouch, browserName }) => {
  test.skip(!!hasTouch || browserName !== "chromium", "keyboard users");
  test.setTimeout(150_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "/");
  const hidden: string[] = [];
  const check = () =>
    page.evaluate(() => {
      const element = document.activeElement as HTMLElement | null;
      if (!element || element === document.body) return { done: true, hidden: "" };
      const box = element.getBoundingClientRect();
      // Several points, so a control counts as hidden only when all of it is covered.
      const seen = [0.15, 0.5, 0.85].some((across) =>
        [0.2, 0.5, 0.8].some((down) => {
          const hit = document.elementFromPoint(box.left + box.width * across, box.top + box.height * down);
          return hit !== null && (element.contains(hit) || hit.closest("label")?.contains(element));
        }),
      );
      const invisible = element.closest(".trap, .arControls") !== null;
      return { done: false, hidden: seen || invisible ? "" : `${element.tagName}.${element.className} "${element.textContent?.trim().slice(0, 40)}"` };
    });
  for (const direction of ["Tab", "Shift+Tab"]) {
    for (let step = 0; step < 220; step++) {
      await page.keyboard.press(direction);
      const result = await check();
      if (result.done) break;
      if (result.hidden) hidden.push(`${direction}: ${result.hidden}`);
    }
  }
  expect([...new Set(hidden)]).toEqual([]);
});

test("fields show a solid ring when focused", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop-chrome", "once is enough");
  for (const [path, field] of [
    ["/contact/", "form.builder input[type=text]:not([name=company])"],
    ["/contact/", "form.builder textarea"],
    ["/blog/", ".search"],
  ]) {
    await open(page, path);
    const target = page.locator(field).first();
    // The blog's search box only exists when the blog has posts.
    if (field === ".search" && (await target.count()) === 0) continue;
    if (field === ".search") await page.getByRole("searchbox").focus();
    else await target.focus();
    await expect(target).toHaveCSS("outline-style", "solid");
    await expect(target).toHaveCSS("outline-width", "2px");
  }
});

test.describe("the browser's text size", () => {
  const doubled = async (page: Page) => {
    const session = await page.context().newCDPSession(page);
    await session.send("Page.enable");
    await session.send("Page.setFontSizes", { fontSizes: { standard: 32, fixed: 26 } });
  };

  test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop-chrome", "Chrome's own setting, once"));

  test("is followed by the text", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const path of PAGES) {
      await open(page, path);
      const before = await textSizes(page);
      await doubled(page);
      await page.reload();
      await ready(page);
      // Matched in page order: two elements may hold the same words.
      const after = await textSizes(page);
      expect(after.length, path).toBeGreaterThan(0);
      // Display headings already sized to the screen (48px and up) may stay.
      const stuck = before
        .filter((item, index) => item.size < 48 && after[index]?.what === item.what && after[index].size <= item.size)
        .map((item) => `${item.size} ${item.what}`);
      expect(stuck, path).toEqual([]);
      const session = await page.context().newCDPSession(page);
      await session.send("Page.setFontSizes", { fontSizes: { standard: 16, fixed: 13 } });
    }
  });

  for (const width of [320, 390, 768, 1024, 1440]) {
    test(`doubled, nothing spills sideways at ${width} pixels`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width, height: 800 });
      await doubled(page);
      const failures: string[] = [];
      for (const path of PAGES) {
        await open(page, path);
        const spill = await page.evaluate(() => {
          const edge = document.documentElement.clientWidth;
          const skip = '[aria-hidden="true"], .marquee, .visually-hidden, .trap, .skipLink, .alMonths, .galTrack, .arCode pre';
          return [...document.querySelectorAll<HTMLElement>(".site *")]
            .filter((element) => !element.closest(skip))
            .filter((element) => [...element.childNodes].some((node) => node.nodeType === 3 && node.textContent?.trim()))
            .filter((element) => {
              const box = element.getBoundingClientRect();
              const cut = element.scrollWidth > element.clientWidth + 2 && getComputedStyle(element).overflowX === "hidden";
              return box.width > 0 && (box.right > edge + 1 || box.left < -1 || cut);
            })
            .map((element) => `${element.tagName}.${element.getAttribute("class")} "${element.textContent?.trim().slice(0, 24)}"`);
        });
        const sideways = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        if (sideways > 0 || spill.length) failures.push(`${path}: ${sideways}px ${spill.slice(0, 4).join(" | ")}`);
      }
      expect(failures).toEqual([]);
    });
  }
});

test("no real text is smaller than 13 pixels", async ({ page }, info) => {
  test.skip(!["desktop-chrome", "android-small"].includes(info.project.name), "a wide and a narrow screen");
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of PAGES) {
    await open(page, path);
    const small = (await textSizes(page)).filter((item) => item.size < 12.99).map((item) => `${item.size} ${item.what}`);
    expect(small, path).toEqual([]);
  }
});

test.describe("high contrast", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop-chrome", "once is enough"));

  test("paints gradient words solid and keeps the choices visible", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
    await open(page, "/");
    await expect(page.locator("h1 em").first()).toHaveCSS("background-image", "none");
    const day = page.locator("footer").getByRole("button", { name: "Auto" });
    const other = page.locator("footer").getByRole("button", { name: "Day" });
    const paint = (locator: typeof day) => locator.evaluate((element) => getComputedStyle(element).backgroundColor);
    expect(await paint(day)).not.toBe(await paint(other));
  });

  test("more contrast strengthens the quiet text and the lines", async ({ page }) => {
    await open(page, "/");
    const token = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--muted").trim());
    const usual = await token();
    await page.emulateMedia({ contrast: "more" });
    expect(await token()).not.toBe(usual);
  });
});

test("paper gets the words without the furniture", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop-chrome", "once is enough");
  await page.emulateMedia({ media: "print" });
  for (const path of ["/", "/cv/"]) {
    await open(page, path);
    await expect(page.locator(".navbar")).toBeHidden();
    await expect(page.locator("footer.footer")).toBeHidden();
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor), path).toBe("rgb(255, 255, 255)");
    await expect(page.locator("h1, #cv-name").filter({ visible: true }).first()).toBeVisible();
  }
});

test("the navigation bar holds its controls, and the display choices stay in the footer", async ({ page }) => {
  await open(page, "/");
  const bar = (await page.locator(".pill").boundingBox())!;
  await expect(page.locator(".navbar").getByRole("button", { name: /motion/i })).toHaveCount(0);
  for (const name of ["Switch to light mode", isCompact(page) ? "Open menu" : "Contact me"]) {
    const control = page.locator(".navbar").getByRole(name === "Contact me" ? "link" : "button", { name });
    const box = (await control.boundingBox())!;
    expect(box.x, name).toBeGreaterThanOrEqual(bar.x);
    expect(box.x + box.width, name).toBeLessThanOrEqual(bar.x + bar.width);
  }
});
