/** The letter that unzips the contact page. */
import type { Page } from "@playwright/test";
import { expect, isCompact, open, openMenu, test } from "./fixtures";

const cover = (page: Page) => page.locator(".unzip");

async function travelled(page: Page) {
  await expect(cover(page)).toBeVisible();
  await expect(page).toHaveURL(/\/contact\//);
  await expect(cover(page)).toHaveCount(0, { timeout: 12_000 });
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.locator("form.builder")).toBeVisible();
}

async function contactMe(page: Page) {
  if (isCompact(page)) {
    await openMenu(page);
    await page.locator("#site-menu").getByRole("link", { name: /Contact/ }).click();
  } else {
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Contact me" }).click();
  }
}

for (const path of ["/", "/about/", "/work/", "/blog/"]) {
  test(`Contact me on ${path} sends a letter across and opens the contact page`, async ({ page }) => {
    await open(page, path);
    await contactMe(page);
    await expect(cover(page).locator(".unzipLetter")).toBeAttached();
    await travelled(page);
    // Only one loading screen: the site's own does not come back.
    await expect(page.locator("html")).not.toHaveAttribute("data-loading", /.*/);
  });
}

test("the letter crosses from left to right and opens the page behind it", async ({ page }) => {
  await open(page, "/about/");
  await page.evaluate(() => {
    const seen: number[] = [];
    Object.assign(window, { seen });
    new MutationObserver(() => {
      const letter = document.querySelector<HTMLElement>(".unzipLetter");
      if (letter?.style.translate) seen.push(parseFloat(letter.style.translate));
    }).observe(document.body, { subtree: true, attributes: true, childList: true });
  });
  await contactMe(page);
  await travelled(page);
  const seen = await page.evaluate(() => (window as unknown as { seen: number[] }).seen);
  expect(seen[0]).toBeLessThan(0);
  expect(Math.max(...seen)).toBeGreaterThan(page.viewportSize()!.width);
  expect(seen).toEqual([...seen].sort((a, b) => a - b));
});

test("while the page loads, the letter waits in view", async ({ page }) => {
  // The contact page is held back until the letter has been seen. Set before the
  // visit, so the page cannot be fetched ahead of the click.
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route((url) => url.pathname.startsWith("/contact/"), async (route) => {
    await held;
    await route.continue();
  });
  await open(page, "/about/");
  await contactMe(page);
  const letter = page.locator(".unzipBody");
  const width = page.viewportSize()!.width;
  await expect
    .poll(async () => {
      const box = await letter.boundingBox();
      return !!box && box.x >= 0 && box.x + box.width <= width;
    })
    .toBe(true);
  await expect(page).toHaveURL(/\/about\/$/);
  release();
  await travelled(page);
});

test("other links to the contact page travel the same way", async ({ page }) => {
  await open(page, "/");
  await page.locator(".hero").getByRole("link", { name: "Start a conversation" }).click();
  await travelled(page);
});

test("what a link asks for arrives with it", async ({ page }) => {
  await open(page, "/services/");
  await page.getByRole("button", { name: "Get found on Google" }).click();
  await page.locator(".svBar").getByRole("link", { name: /Get my free design/ }).click();
  await travelled(page);
  await expect(page).toHaveURL(/\/contact\/\?needs=seo$/);
  await expect(page.locator(".letter")).toContainText("SEO and speed");
});

test("back works, and the contact page itself has no letter", async ({ page }) => {
  await open(page, "/work/");
  await contactMe(page);
  await travelled(page);
  await contactMe(page);
  await page.waitForTimeout(500);
  await expect(cover(page)).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL(/\/work\/$/);
  await expect(cover(page)).toHaveCount(0);
});

test("with reduced motion the link simply opens", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "/about/");
  await contactMe(page);
  await expect(page).toHaveURL(/\/contact\/$/);
  await expect(cover(page)).toHaveCount(0);
});
