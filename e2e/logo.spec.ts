import type { Page } from "@playwright/test";
import { expect, isCompact, open, solidMark, test } from "./fixtures";

const sun = (page: Page, scope: string) =>
  page.evaluate((selector) => {
    const circle = document.querySelector(`${selector} [data-part="sun"]`)!;
    return { x: Number(circle.getAttribute("cx")), r: Number(circle.getAttribute("r")) };
  }, scope);

const brand = (page: Page) => page.getByRole("link", { name: "MTM home" });

/** Records the furthest the sun travelled and how big it grew. */
async function watchSun(page: Page, scope: string) {
  await page.evaluate((selector) => {
    const circle = document.querySelector(`${selector} [data-part="sun"]`)!;
    const seen = { minX: 99, maxR: 0 };
    (window as unknown as { seen: typeof seen }).seen = seen;
    new MutationObserver(() => {
      seen.minX = Math.min(seen.minX, Number(circle.getAttribute("cx")));
      seen.maxR = Math.max(seen.maxR, Number(circle.getAttribute("r")));
    }).observe(circle, { attributes: true });
  }, scope);
}
const seen = (page: Page) => page.evaluate(() => (window as unknown as { seen: { minX: number; maxR: number } }).seen);

test.describe("the logo", () => {
  test("hover plays the eclipse, then the name slides out and stays 5 seconds after leaving", async ({ page, hasTouch }) => {
    test.skip(!!hasTouch, "touch screens tap");
    await open(page, "/services/");
    await watchSun(page, ".brand");
    await expect(brand(page)).not.toHaveClass(/named/);
    await expect(page.locator(".brandName")).toHaveCSS("opacity", "0");

    await brand(page).hover();
    // The name waits for the animation to finish.
    await page.waitForTimeout(500);
    await expect(brand(page)).not.toHaveClass(/named/);
    await expect(brand(page)).toHaveClass(/named/, { timeout: 3000 });
    await expect(page.locator(".brandName")).toHaveCSS("opacity", "1");

    // The sun went to the centre, grew, and came home.
    const travel = await seen(page);
    expect(travel.minX).toBeLessThan(12.3);
    expect(travel.maxR).toBeGreaterThan(5.2);
    expect(await sun(page, ".brand")).toEqual({ x: 18.8, r: 4.2 });

    // Hovering keeps it open, even past five seconds.
    await page.waitForTimeout(5500);
    await expect(brand(page)).toHaveClass(/named/);

    await page.mouse.move(700, 500);
    await page.waitForTimeout(4300);
    await expect(brand(page)).toHaveClass(/named/);
    await expect(brand(page)).not.toHaveClass(/named/, { timeout: 2000 });
  });

  test("coming back within five seconds keeps the name", async ({ page, hasTouch }) => {
    test.skip(!!hasTouch, "touch screens tap");
    await open(page, "/services/");
    await brand(page).hover();
    await expect(brand(page)).toHaveClass(/named/, { timeout: 3000 });
    await page.mouse.move(700, 500);
    await page.waitForTimeout(3000);
    await brand(page).hover();
    await page.waitForTimeout(4000);
    await expect(brand(page)).toHaveClass(/named/);
  });

  test("a passing hover plays the eclipse without showing the name", async ({ page, hasTouch }) => {
    test.skip(!!hasTouch, "touch screens tap");
    await open(page, "/services/");
    await watchSun(page, ".brand");
    await brand(page).hover();
    await page.waitForTimeout(150);
    await page.mouse.move(700, 500);
    await page.waitForTimeout(2200);
    expect((await seen(page)).minX).toBeLessThan(12.3);
    await expect(brand(page)).not.toHaveClass(/named/);
  });

  test("keyboard focus shows the name, and leaving hides it later", async ({ page, hasTouch, browserName }) => {
    test.skip(!!hasTouch, "keyboard users");
    test.skip(browserName === "webkit", "Safari skips links with Tab unless the user turns that on");
    await open(page, "/services/");
    for (let step = 0; step < 4; step++) {
      await page.keyboard.press("Tab");
      if (await brand(page).evaluate((element) => element === document.activeElement)) break;
    }
    await expect(brand(page)).toBeFocused();
    await expect(brand(page)).toHaveClass(/named/, { timeout: 3000 });
    await page.keyboard.press("Tab");
    await expect(brand(page)).toHaveClass(/named/);
    await expect(brand(page)).not.toHaveClass(/named/, { timeout: 6500 });
  });

  test("a tap goes home, plays the eclipse and shows the name for a while", async ({ page, hasTouch }) => {
    test.skip(!hasTouch, "touch screens only");
    await open(page, "/services/");
    await watchSun(page, ".brand");
    await brand(page).tap();
    await expect(page).toHaveURL(/\/$/);
    await expect(brand(page)).toHaveClass(/named/, { timeout: 3000 });
    expect((await seen(page)).minX).toBeLessThan(12.3);
    await expect(brand(page)).not.toHaveClass(/named/, { timeout: 6500 });
  });

  test("the name never covers the navigation", async ({ page, hasTouch }) => {
    await open(page, "/services/");
    if (hasTouch) await brand(page).tap();
    else await brand(page).hover();
    await expect(brand(page)).toHaveClass(/named/, { timeout: 3000 });
    await page.waitForTimeout(800);
    const name = (await page.locator(".brandName").boundingBox())!;
    const next = isCompact(page)
      ? page.locator(".themeBtn")
      : page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "About", exact: true });
    const neighbour = (await next.boundingBox())!;
    expect(name.x + name.width).toBeLessThan(neighbour.x);
    expect(name.x).toBeGreaterThan((await page.locator(".brandMark").boundingBox())!.x + 36);
  });

  test("the big mark plays first, then unfolds the name", async ({ page, hasTouch }) => {
    await open(page, "/");
    await solidMark(page);
    await page.waitForTimeout(2400);
    await page.evaluate(() => {
      const canvas = document.querySelector<HTMLCanvasElement>(".markCanvas")!;
      const furthest = { x: 9 };
      (window as unknown as { furthest: typeof furthest }).furthest = furthest;
      new MutationObserver(() => {
        furthest.x = Math.min(furthest.x, Number(canvas.dataset.sun!.split(",")[0]));
      }).observe(canvas, { attributes: true, attributeFilter: ["data-sun"] });
    });
    const mark = page.getByRole("button", { name: "MTM, show full name" });
    if (hasTouch) await mark.tap();
    else await mark.hover();
    await page.waitForTimeout(400);
    await expect(page.getByRole("tooltip")).toBeHidden();
    await expect(page.getByRole("tooltip")).toBeVisible({ timeout: 3500 });
    // The sun travelled into the ring before the name opened.
    expect(await page.evaluate(() => (window as unknown as { furthest: { x: number } }).furthest.x)).toBeLessThan(0.1);
  });
});

test("with reduced motion the name appears at once and nothing moves", async ({ page, hasTouch }) => {
  test.skip(!!hasTouch, "hover test");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "/services/");
  await watchSun(page, ".brand");
  await brand(page).hover();
  await expect(brand(page)).toHaveClass(/named/, { timeout: 500 });
  expect((await seen(page)).minX).toBe(99);
});
