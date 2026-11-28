import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, isCompact, open, PAGES, solidMark, test } from "./fixtures";

const scan = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
  return violations.map((violation) => ({
    rule: violation.id,
    where: violation.nodes.slice(0, 4).map((node) => `${node.target.join(" ")} :: ${node.failureSummary?.split("\n")[1]?.trim()}`),
  }));
};

// Reduced motion shows every section fully drawn, so contrast is measured fairly.
test.use({ reducedMotion: "reduce" });

for (const theme of ["dark", "light"] as const) {
  for (const path of [...PAGES, "/nothing-here/"]) {
    test(`${path} passes accessibility checks in ${theme} mode`, async ({ page, errors }, info) => {
      test.skip(!["desktop-chrome", "iphone-14-pro-max"].includes(info.project.name), "one desktop and one phone");
      await page.addInitScript((value) => localStorage.setItem("mtm-theme", value), theme);
      await open(page, path);
      expect(await scan(page)).toEqual([]);
      if (path === "/nothing-here/") errors.splice(0, errors.length, ...errors.filter((text) => !text.includes("404")));
    });
  }
}

test("the open phone menu and name popup pass too", async ({ page }) => {
  test.skip(!isCompact(page), "phones and tablets");
  await open(page, "/");
  await solidMark(page);
  await page.getByRole("button", { name: "MTM, show full name" }).tap();
  await expect(page.getByRole("tooltip")).toBeVisible();
  expect(await scan(page)).toEqual([]);
  await page.getByRole("button", { name: "Open menu" }).click();
  expect(await scan(page)).toEqual([]);
});

test("changed states pass too: filters, errors, a sent letter and the night sky", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop-chrome", "once is enough");
  await open(page, "/services/");
  await page.getByRole("button", { name: "Run my own content" }).click();
  expect(await scan(page)).toEqual([]);
  await open(page, "/contact/");
  await page.getByRole("button", { name: "Send on WhatsApp" }).click();
  expect(await scan(page)).toEqual([]);
  await open(page, "/blog/");
  await page.getByRole("button", { name: "Night sky" }).click();
  expect(await scan(page)).toEqual([]);
  await page.getByRole("searchbox").fill("zzzz");
  expect(await scan(page)).toEqual([]);
  await open(page, "/work/");
  await page.getByRole("button", { name: "List", exact: true }).click();
  expect(await scan(page)).toEqual([]);
});

test("the skip link is first and moves to the content", async ({ page, hasTouch, browserName }) => {
  test.skip(!!hasTouch || browserName === "webkit", "keyboard users");
  await open(page, "/blog/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
});

test("reduced motion keeps everything visible and still", async ({ page }) => {
  for (const path of ["/", "/about/", "/services/", "/contact/"]) {
    await open(page, path);
    await expect(page.locator("h1")).toBeVisible();
    const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length);
    expect(running, path).toBe(0);
  }
});
