import { expect, test as base, type Page } from "@playwright/test";

/** Every kind of page. Each test file picks what it needs. */
export const PAGES = [
  "/",
  "/about/",
  "/work/",
  "/work/theo-hartley-bus-tours/",
  "/work/deverda/",
  "/work/altio/",
  "/work/halfway/",
  "/work/habit-tracker/",
  "/services/",
  "/blog/",
  "/contact/",
  "/cv/",
  "/privacy/",
  "/accessibility/",
  "/thank-you/",
];

/** Below this width the navigation folds into the menu button. */
export const isCompact = (page: Page) => (page.viewportSize()?.width ?? 0) <= 960;

/** Waits until the loading screen has gone and React has made the page interactive. */
export async function ready(page: Page) {
  await page.waitForFunction(() => {
    const button = document.querySelector(".themeBtn");
    return !document.documentElement.hasAttribute("data-loading") && !!button && Object.keys(button).some((key) => key.startsWith("__react"));
  });
}

/** True when the blog has this post. The blog may be empty while the final posts are written. */
export async function postExists(page: Page, slug: string) {
  return (await page.request.get(`/blog/${slug}/`)).ok();
}

export async function open(page: Page, path: string) {
  const response = await page.goto(path);
  await ready(page);
  return response;
}

/** Waits for the 3D mark in the home page eclipse. */
export async function solidMark(page: Page) {
  await expect(page.locator(".markArea")).toHaveClass(/solid/, { timeout: 15_000 });
}

/**
 * Opens the phone menu and waits for it to settle, as a person would. Clicking a
 * link that is still sliding in makes the test tool scroll the page behind.
 */
export async function openMenu(page: Page) {
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.locator("#site-menu").evaluate(async (menu) => {
    // Entrances only: a looping effect, such as a hovered mark, never finishes.
    const entrances = menu.getAnimations({ subtree: true }).filter((animation) => animation.effect?.getComputedTiming().iterations !== Infinity);
    await Promise.all(entrances.map((animation) => animation.finished));
  });
}

/** Turns off smooth scrolling and walks down the page, so every part is laid out. */
export async function walkDown(page: Page) {
  await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = "auto";
    for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight / 2) {
      window.scrollTo(0, y);
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
    window.scrollTo(0, 0);
  });
}

/**
 * Records every address the page asks the browser to open, and opens none, so
 * tests can read a WhatsApp or mail link without leaving the site.
 */
export async function watchOpens(page: Page) {
  await page.addInitScript(() => {
    const opened: { url: string; target: string }[] = [];
    Object.assign(window, { opened });
    window.open = (url, target) => {
      opened.push({ url: String(url), target: target ?? "" });
      return null;
    };
  });
  return () => page.evaluate(() => (window as unknown as { opened: { url: string; target: string }[] }).opened);
}

type Answer = { success: string; message?: string };

/** Stands in for the form-to-email service, so no test ever sends a real note. */
async function standIn(target: Pick<Page, "route">, answer: Answer, sent: Record<string, string>[]) {
  const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "POST" };
  await target.route("https://formsubmit.co/**", async (route) => {
    if (route.request().method() !== "POST") return route.fulfill({ status: 204, headers });
    sent.push(route.request().postDataJSON() as Record<string, string>);
    await route.fulfill({ status: 200, headers, contentType: "application/json", body: JSON.stringify(answer) });
  });
}

/** The notes the page posts to the form service, answered as given. */
export async function watchInbox(page: Page, answer: Answer = { success: "true" }) {
  const sent: Record<string, string>[] = [];
  await standIn(page, answer, sent);
  return sent;
}

/** WebKit reports a page data request cut off by the next page load. Nothing is wrong. */
const cutOff = /localhost:\d+\/\S* due to access control checks\.?$/;

/** Every test fails on a script error or a console error. */
export const test = base.extend<{ errors: string[]; fakeMail: void }>({
  fakeMail: [
    async ({ context }, use) => {
      await standIn(context as unknown as Page, { success: "true" }, []);
      await use();
    },
    { auto: true },
  ],
  errors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      const report = (text: string) => {
        if (!cutOff.test(text)) errors.push(text);
      };
      page.on("pageerror", (error) => report(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") report(message.text());
      });
      await use(errors);
      expect(errors, "console and script errors").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
