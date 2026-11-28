import { expect, isCompact, open, test, solidMark } from "./fixtures";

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

test("hovering or tapping the circle opens nothing", async ({ page, hasTouch }) => {
  await open(page, "/");
  await solidMark(page);
  // Let the eclipse and the logo finish their entrance.
  await page.waitForTimeout(2600);
  const mark = page.locator(".monogram");
  if (hasTouch) await mark.tap();
  else await mark.hover();
  await page.waitForTimeout(900);
  await expect(page.getByRole("tooltip")).toHaveCount(0);
  await expect(page.locator(".hero")).not.toContainText("stands for");
  await expect(page.locator(".markCanvas")).toHaveCSS("opacity", "1");
  await expect(page.getByRole("img", { name: "MTM logo" })).toHaveCount(1);
});
