import { expect, isCompact, open, test } from "./fixtures";

const FULL_NAME = "Mohamed Taoufik Marsou";

test("on phones and tablets the eclipse comes first and fits the screen", async ({ page }) => {
  test.skip(!isCompact(page), "side by side on wide screens");
  await open(page, "/");
  await page.waitForTimeout(1800);
  const orb = (await page.locator(".orb").boundingBox())!;
  const title = (await page.locator("h1").boundingBox())!;
  const nav = (await page.locator(".pill").boundingBox())!;
  expect(orb.y).toBeGreaterThanOrEqual(nav.y + nav.height - 1);
  expect(orb.y + orb.height).toBeLessThanOrEqual(title.y);
  expect(orb.x).toBeGreaterThanOrEqual(0);
  expect(orb.x + orb.width).toBeLessThanOrEqual(page.viewportSize()!.width);
});

test("on phones the buttons are wide", async ({ page }) => {
  const width = page.viewportSize()!.width;
  test.skip(width > 600, "phones only");
  await open(page, "/");
  for (const name of ["See the work", "Start a conversation"]) {
    const box = (await page.locator(".hero").getByRole("link", { name }).boundingBox())!;
    expect(box.width / width, name).toBeGreaterThanOrEqual(0.8);
    expect(box.width / width, name).toBeLessThanOrEqual(0.92);
  }
});

test("the headline keeps its two lines", async ({ page }) => {
  await open(page, "/");
  await page.evaluate(() => document.fonts.ready);
  const lines = await page.$$eval("h1 .line", (elements) =>
    elements.map((element) => element.getBoundingClientRect().height / parseFloat(getComputedStyle(element).fontSize)),
  );
  expect(lines).toHaveLength(2);
  for (const ratio of lines) expect(ratio).toBeLessThan(1.7);
});

test("the monogram unfolds the full name", async ({ page, hasTouch }) => {
  await open(page, "/");
  // Let the eclipse and the monogram finish their entrance.
  await page.waitForTimeout(3200);
  const mark = page.getByRole("button", { name: "MTM, show full name" });
  const pop = page.getByRole("tooltip");
  await expect(pop).toBeHidden();

  if (hasTouch) await mark.tap();
  else await mark.hover();
  await expect(pop).toBeVisible();
  await expect(pop).toContainText(FULL_NAME);

  // The popup stays on screen.
  await page.waitForTimeout(700);
  const box = (await pop.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width);

  if (hasTouch) await page.locator(".hero .lead").tap();
  else await page.mouse.move(5, 300);
  await expect(pop).toBeHidden();
});

test("the full name also opens from the keyboard", async ({ page, hasTouch }) => {
  test.skip(!!hasTouch, "keyboard users");
  await open(page, "/");
  const mark = page.getByRole("button", { name: "MTM, show full name" });
  // Walk forward with Tab until the monogram has focus.
  for (let step = 0; step < 20; step++) {
    await page.keyboard.press("Tab");
    if (await mark.evaluate((element) => element === document.activeElement)) break;
  }
  await expect(mark).toBeFocused();
  await expect(page.getByRole("tooltip")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tooltip")).toBeHidden();
});
