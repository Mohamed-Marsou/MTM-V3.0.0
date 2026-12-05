import { expect, test } from "@playwright/test";

const PAGES = ["/", "/about/", "/work/", "/services/", "/blog/", "/contact/", "/cv/", "/privacy/", "/accessibility/", "/faq/", "/work/halfway/"];

for (const [lang, dir] of [["fr", "ltr"], ["ar", "rtl"], ["es", "ltr"]] as const) {
  test(`${lang}: every page loads in its language and fits the screen`, async ({ page }) => {
    test.slow();
    for (const path of PAGES) {
      const response = await page.goto(`/${lang}${path}`);
      expect(response?.status(), path).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page.locator("html")).toHaveAttribute("dir", dir);
      const spill = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(spill, `${path} scrolls sideways`).toBeLessThanOrEqual(1);
    }
  });
}

test("the language links keep the visitor on the same page", async ({ page }) => {
  await page.goto("/about/");
  await expect(page.locator('link[rel="alternate"][hreflang="ar"]')).toHaveAttribute("href", /\/ar\/about\/$/);
  await page.goto("/ar/about/");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/ar\/about\/$/);
});
