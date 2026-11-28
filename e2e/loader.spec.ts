import { expect, open, ready, test } from "./fixtures";

const state = () => document.documentElement.getAttribute("data-loading");

test("the mark alone covers the page while it loads, then leaves", async ({ page }) => {
  await page.addInitScript(() => {
    // Records every state the loading screen goes through, and when.
    const seen: [string, number][] = [];
    (window as unknown as { seen: typeof seen }).seen = seen;
    new MutationObserver(() => {
      const value = document.documentElement.getAttribute("data-loading") ?? "gone";
      if (seen.at(-1)?.[0] !== value) seen.push([value, performance.now()]);
    }).observe(document, { attributes: true, subtree: true, attributeFilter: ["data-loading"] });
  });
  await page.goto("/", { waitUntil: "commit" });
  const loader = page.locator("#loader");
  await expect(loader).toBeVisible();
  // Just the logo: no name, no words.
  await expect(loader).toHaveText("");
  await expect(loader.locator("svg")).toHaveCount(1);

  // The sun moves while it waits.
  const sunX = () => page.evaluate(() => Number(document.querySelector('#loader [data-part="sun"]')!.getAttribute("cx")));
  await expect.poll(sunX, { intervals: [60], timeout: 3000 }).toBeLessThan(14);

  await expect(loader).toBeHidden({ timeout: 6000 });
  const seen = await page.evaluate(() => (window as unknown as { seen: [string, number][] }).seen);
  expect(seen.map(([value]) => value)).toEqual(["run", "out", "gone"]);
  expect(seen[1][1], "starts leaving within the limit").toBeLessThan(5500);
});

test("the page's entrance waits for the screen to leave", async ({ page }) => {
  await page.goto("/", { waitUntil: "commit" });
  // Read in the same instant: the screen may leave before a second question.
  const waiting = await page.waitForFunction(() => {
    const title = document.querySelector("h1 .mask > span");
    return title && document.documentElement.getAttribute("data-loading") === "run" && getComputedStyle(title).animationPlayState;
  });
  expect(await waiting.jsonValue()).toBe("paused");
  const playState = () => page.evaluate(() => getComputedStyle(document.querySelector("h1 .mask > span")!).animationPlayState);
  await ready(page);
  expect(await playState()).toBe("running");
});

test("moving between pages does not show it again", async ({ page }) => {
  await open(page, "/");
  await page.locator("footer").getByRole("link", { name: "About", exact: true }).click();
  await expect(page).toHaveURL(/\/about\/$/);
  expect(await page.evaluate(state)).toBeNull();
  await expect(page.locator("#loader")).toBeHidden();
});

test("leaves even if the rest of the site never arrives", async ({ page, errors }) => {
  await page.route(/\/_next\/static\/chunks\/.*\.js$/, (route) => route.abort());
  await page.goto("/", { waitUntil: "commit" });
  await expect(page.locator("#loader")).toBeVisible();
  await expect(page.locator("#loader")).toBeHidden({ timeout: 7000 });
  await expect(page.locator("h1")).toBeVisible();
  // The aborted files are reported by the browser, as expected.
  errors.splice(0);
});

test("plays only on the first visit", async ({ page }) => {
  await open(page, "/");
  await page.reload();
  expect(await page.evaluate(state)).toBeNull();
  await expect(page.locator("#loader")).toBeHidden();
  await page.goto("/about/");
  expect(await page.evaluate(state)).toBeNull();
});

test("stays away with motion paused", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("mtm-motion", "paused"));
  await page.goto("/");
  expect(await page.evaluate(state)).toBeNull();
  await expect(page.locator("#loader")).toBeHidden();
});

test("stays away with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  expect(await page.evaluate(state)).toBeNull();
  await expect(page.locator("#loader")).toBeHidden();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the page shows at once", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#loader")).toBeHidden();
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });
});
