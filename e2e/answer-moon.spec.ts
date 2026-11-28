/** The moon that answers, at the top of the questions page. */
import { expect, open, test } from "./fixtures";

test("asks, thinks and answers on its own", async ({ page }) => {
  await open(page, "/faq/");
  const moon = page.locator(".fqMoon");
  await moon.scrollIntoViewIfNeeded();
  await page.mouse.move(2, 2);
  await expect(moon.locator(".fqAsks [data-on]")).toHaveText("How fast is my design?");
  await expect(moon.locator(".fqNumbers [data-on]")).toContainText("48h");
  // The next question arrives, with dots before its answer.
  await expect(moon.locator(".fqAsks [data-on]")).toHaveText("What do I pay to start?", { timeout: 9000 });
  await expect(moon.locator(".fqDots")).toBeVisible();
  await expect(moon.locator(".fqSays p[data-on]")).toContainText("30% when you approve", { timeout: 4000 });
  await expect(moon.locator(".fqDots")).toBeHidden();
});

test("a chosen question is answered and stays", async ({ page }) => {
  await open(page, "/faq/");
  const moon = page.locator(".fqMoon");
  const pick = moon.getByRole("button", { name: "Who answers after launch?" });
  await pick.click();
  await expect(pick).toHaveAttribute("aria-pressed", "true");
  await expect(moon.locator(".fqSays p[data-on]")).toContainText("Managed pack", { timeout: 4000 });
  await expect(moon.locator(".fqNumbers [data-on]")).toContainText("24/7");
  await page.mouse.move(2, 2);
  await page.waitForTimeout(5500);
  await expect(moon.locator(".fqAsks [data-on]")).toHaveText("Who answers after launch?");
});

test("holds still with motion off, and still answers at once", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("mtm-motion", "paused"));
  await open(page, "/faq/");
  const moon = page.locator(".fqMoon");
  await moon.scrollIntoViewIfNeeded();
  await page.waitForTimeout(5500);
  await expect(moon.locator(".fqAsks [data-on]")).toHaveText("How fast is my design?");
  await moon.getByRole("button", { name: "What do I pay to start?" }).click();
  await expect(moon.locator(".fqSays p[data-on]")).toContainText("30% when you approve", { timeout: 500 });
  await expect(moon.locator(".fqDots")).toBeHidden();
});

test("keeps its height from one answer to the next, and fits the screen", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "/faq/");
  const moon = page.locator(".fqMoon");
  const height = async () => Math.round((await moon.boundingBox())!.height);
  const first = await height();
  for (const button of await moon.getByRole("button").all()) {
    await button.click();
    expect(await height()).toBe(first);
    const size = (await button.boundingBox())!;
    expect(Math.min(size.width, size.height)).toBeGreaterThanOrEqual(43.5);
  }
  const box = (await moon.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width + 1);
});
