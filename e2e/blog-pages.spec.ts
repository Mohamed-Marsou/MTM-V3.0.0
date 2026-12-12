/** The work page's blog cards with their page buttons, and the craft table's drawings. */
import { expect, open, test } from "./fixtures";

test("shows one wide post and four more, and turns the page", async ({ page }) => {
  await open(page, "/work/");
  const shelf = page.locator(".wkShelf");
  const cards = shelf.locator(".shelf li");
  // The blog may be empty while the final posts are written; with fewer than six there is no second page.
  test.skip((await cards.count()) < 5 || (await shelf.getByRole("navigation", { name: "Pages of blog posts" }).count()) === 0, "needs at least two pages of posts");
  const pager = shelf.getByRole("navigation", { name: "Pages of blog posts" });
  await expect(cards).toHaveCount(5);
  await cards.first().scrollIntoViewIfNeeded();
  const width = async (index: number) => (await cards.nth(index).boundingBox())!.width;
  if (page.viewportSize()!.width > 600) expect(await width(0)).toBeGreaterThan((await width(1)) * 1.8);
  const first = await cards.locator("h3").allInnerTexts();

  const previous = pager.getByRole("button", { name: "Previous page" });
  const next = pager.getByRole("button", { name: "Next page" });
  await expect(previous).toHaveAttribute("aria-disabled", "true");
  await next.click();
  await expect(pager.getByRole("button", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
  await expect(cards).toHaveCount(5);
  const second = await cards.locator("h3").allInnerTexts();
  expect(second.filter((title) => first.includes(title))).toEqual([]);
  await expect(next).toHaveAttribute("aria-disabled", "true");
  // Sent straight to the button: the page may still be scrolling to its new top,
  // and a click at a screen position could land on a card instead.
  await next.dispatchEvent("click");
  await expect(shelf).toContainText("Page 2 of 2");
  for (const card of await cards.all()) await expect(card).toHaveCSS("opacity", "1");

  await pager.getByRole("button", { name: "Page 1" }).click();
  await expect(cards.locator("h3")).toHaveText(first);
});

test("a card on the work page opens its post", async ({ page }) => {
  await open(page, "/work/");
  const first = page.locator(".wkShelf .shelf li").first();
  test.skip((await first.count()) === 0, "no posts yet");
  await first.getByRole("link").click();
  await expect(page).toHaveURL(/\/blog\/[a-z0-9-]+\/$/);
});

test("every craft tile has a drawing that moves under the pointer", async ({ page, hasTouch }) => {
  await open(page, "/about/");
  const tiles = page.locator(".craftTile");
  await expect(tiles).toHaveCount(20);
  await expect(tiles.locator("svg.craftIcon")).toHaveCount(20);
  if (hasTouch) return;
  const moving = (index: number) =>
    tiles.nth(index).evaluate((tile) =>
      [...tile.querySelectorAll("svg.craftIcon, svg.craftIcon *")].map((node) => getComputedStyle(node).animationName).filter((name) => name !== "none"),
    );
  await tiles.first().scrollIntoViewIfNeeded();
  for (let index = 0; index < 20; index++) {
    await tiles.nth(index).hover();
    expect((await moving(index)).length, `tile ${index + 1}`).toBeGreaterThan(0);
  }
  await page.mouse.move(2, 2);
});

test("the navigation no longer repeats the free design offer", async ({ page }) => {
  await open(page, "/");
  await expect(page.locator(".navbar, footer nav").getByRole("link", { name: "Free design" })).toHaveCount(0);
  await open(page, "/services/");
  await expect(page.locator("#free-design")).toBeAttached();
});
