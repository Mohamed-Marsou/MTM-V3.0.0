/** The profile icons and the CV download in the middle of the footer. */
import { expect, isCompact, open, PAGES, test } from "./fixtures";

const NAMES = ["Instagram", "LinkedIn", "WhatsApp", "Dribbble", "Behance"];

for (const path of PAGES) {
  test(`${path} has the profiles and the CV in the middle of its footer`, async ({ page }, info) => {
    test.skip(!["desktop-chrome", "android-small", "iphone-14-pro-max"].includes(info.project.name), "three widths are enough");
    await open(page, path);
    const row = page.locator("footer .social");
    await row.scrollIntoViewIfNeeded();
    await expect(row.locator(".socialItem")).toHaveCount(6);
    const boxes = await row.locator(".socialItem").evaluateAll((items) => items.map((item) => item.getBoundingClientRect().toJSON() as DOMRect));
    const width = await page.evaluate(() => document.documentElement.clientWidth);
    expect(Math.abs((boxes[0].left + boxes[5].right) / 2 - width / 2), "centred").toBeLessThan(2);
    expect(new Set(boxes.map((box) => Math.round(box.top))).size, "one row").toBe(1);
    for (const box of boxes) expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  });
}

test("WhatsApp opens a chat with the number in a new tab", async ({ page, context, hasTouch }) => {
  // The chat itself is another company's page, so the test answers in its place.
  await context.route("https://wa.me/**", (route) => route.fulfill({ contentType: "text/html", body: "<title>chat</title>" }));
  await open(page, "/about/");
  const link = page.locator("footer .social").getByRole("link", { name: "WhatsApp", exact: true });
  await expect(link).toHaveAttribute("rel", /noopener/);
  const popup = page.waitForEvent("popup");
  if (hasTouch) await link.tap();
  else await link.click();
  const chat = await popup;
  await chat.waitForURL("https://wa.me/212772692178");
  await expect(page).toHaveURL(/\/about\/$/);
});

test("a profile without an address says it is coming and goes nowhere", async ({ page, context }) => {
  await open(page, "/");
  const row = page.locator("footer .social");
  for (const name of NAMES.filter((item) => item !== "WhatsApp")) {
    const button = row.getByRole("button", { name: `${name}, link coming soon` });
    // A profile that has been given an address is a link instead.
    if ((await button.count()) === 0) {
      await expect(row.getByRole("link", { name, exact: true })).toHaveAttribute("href", /^https:/);
      continue;
    }
    await expect(button).toHaveAttribute("aria-disabled", "true");
    await button.click({ force: true });
  }
  await expect(page).toHaveURL(/localhost:\d+\/$/);
  expect(context.pages()).toHaveLength(1);
});

test("each icon wakes up its own way", async ({ page }) => {
  test.skip(isCompact(page), "hover needs a mouse");
  await open(page, "/");
  const row = page.locator("footer .social");
  await row.scrollIntoViewIfNeeded();
  const effects: string[] = [];
  for (const id of ["instagram", "linkedin", "whatsapp", "dribbble", "behance", "cv"]) {
    const item = row.locator(`.${id}`);
    await item.hover();
    await expect(item.locator(".socialName")).toHaveCSS("opacity", "1");
    await expect(item.locator(".socialFill")).toHaveCSS("opacity", "1");
    await page.waitForTimeout(700);
    effects.push(
      await item.evaluate((element) =>
        [element, ...element.querySelectorAll("*")]
          .map((node) => {
            const style = getComputedStyle(node);
            return `${style.animationName}|${style.rotate}|${style.scale}|${style.translate}`;
          })
          .join(","),
      ),
    );
  }
  expect(new Set(effects).size).toBe(6);
});

test("every icon takes the keyboard and shows its name", async ({ page, hasTouch }) => {
  test.skip(!!hasTouch, "keyboard users");
  await open(page, "/privacy/");
  // A key press first, so the browser treats the focus as the keyboard's.
  await page.keyboard.press("Tab");
  const items = page.locator("footer .socialItem");
  for (let index = 0; index < 6; index++) {
    await items.nth(index).focus();
    await expect(items.nth(index)).toBeFocused();
    await expect(items.nth(index).locator(".socialName")).toHaveCSS("opacity", "1");
  }
});
