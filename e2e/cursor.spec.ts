import type { Page } from "@playwright/test";
import { expect, open, test } from "./fixtures";

const ringScale = (page: Page) =>
  page.evaluate(() => {
    const scale = getComputedStyle(document.querySelector(".curRing")!).scale;
    return scale === "none" ? 1 : Number(scale.split(" ")[0]);
  });

test("a mouse gets the sun cursor, which reacts to links", async ({ page, hasTouch }) => {
  test.skip(!!hasTouch, "touch screens have no cursor");
  await open(page, "/services/");
  await page.mouse.move(600, 400);
  await page.mouse.move(610, 410);
  await expect(page.locator("html")).toHaveAttribute("data-cursor-on", "");
  await expect(page.locator(".cur")).toHaveCSS("opacity", "1");
  expect(await page.evaluate(() => getComputedStyle(document.body).cursor)).toBe("none");
  await page.locator("footer").getByRole("button", { name: "Night" }).hover();
  await expect(page.locator("html")).toHaveAttribute("data-cursor", "link");
});

test("a click swells the ring and it settles back, with nothing else", async ({ page, hasTouch }) => {
  test.skip(!!hasTouch, "touch screens have no cursor");
  await open(page, "/services/");
  await page.mouse.move(600, 300);
  await page.mouse.move(605, 305);
  await expect.poll(() => ringScale(page)).toBe(1);
  await page.mouse.down();
  await expect.poll(() => ringScale(page), { intervals: [40] }).toBeGreaterThan(1.4);
  // Held down, it stays large.
  await page.waitForTimeout(500);
  expect(await ringScale(page)).toBeCloseTo(1.6, 1);
  await page.mouse.up();
  await expect.poll(() => ringScale(page), { timeout: 3000 }).toBe(1);
  // The centre stays under the pointer while it grows and shrinks.
  const box = (await page.locator(".curRing").boundingBox())!;
  expect(box.x + box.width / 2).toBeCloseTo(605, 0);
  expect(box.y + box.height / 2).toBeCloseTo(305, 0);
  // No stars thrown, no spinning ring.
  await expect(page.locator(".dust")).toHaveCount(0);
});

test("a quick click is still seen", async ({ page, hasTouch }) => {
  test.skip(!!hasTouch, "touch screens have no cursor");
  await open(page, "/about/");
  await page.mouse.move(300, 300);
  await page.evaluate(() => {
    const cursor = document.querySelector(".cur")!;
    (window as unknown as { pressed: number }).pressed = 0;
    new MutationObserver(() => {
      if (cursor.classList.contains("press")) (window as unknown as { pressed: number }).pressed++;
    }).observe(cursor, { attributes: true, attributeFilter: ["class"] });
  });
  await page.mouse.click(300, 300);
  expect(await page.evaluate(() => (window as unknown as { pressed: number }).pressed)).toBeGreaterThan(0);
  await expect(page.locator(".cur")).not.toHaveClass(/press/);
});

test("a tap shows no cursor", async ({ page, hasTouch }) => {
  test.skip(!hasTouch, "touch screens only");
  await open(page, "/services/");
  await page.locator(".svHero .lead").tap();
  await expect(page.locator("html")).not.toHaveAttribute("data-cursor-on", "");
  await expect(page.locator(".cur")).toHaveCSS("opacity", "0");
});
