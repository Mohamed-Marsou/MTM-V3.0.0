import { expect, isCompact, open, openMenu, test } from "./fixtures";

test.use({ colorScheme: "dark" });

const html = "html";
const saved = () => localStorage.getItem("mtm-sky");

test("a first visit follows the device, and saves nothing", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await open(page, "/");
  await expect(page.locator(html)).toHaveAttribute("data-theme", "dark");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator(html)).toHaveAttribute("data-theme", "light");
  await expect(page.locator('meta[name="theme-color"]').first()).toHaveAttribute("content", "#f9f8fd");
  await expect(page.locator("footer").getByRole("button", { name: "Auto" })).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(saved)).toBeNull();
});

test("a chosen sky outlasts the device setting, until Auto is chosen", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await open(page, "/about/");
  const footer = page.locator("footer");
  await footer.getByRole("button", { name: "Night" }).click();
  await page.reload();
  await open(page, "/about/");
  await expect(page.locator(html)).toHaveAttribute("data-theme", "dark");
  await footer.getByRole("button", { name: "Auto" }).click();
  await expect(page.locator(html)).toHaveAttribute("data-theme", "light");
  expect(await page.evaluate(saved)).toBeNull();
});

test("switches, remembers across pages and reloads, and colours the browser bar", async ({ page }) => {
  await open(page, "/");
  await page.getByRole("button", { name: "Switch to light mode" }).click();
  await expect(page.locator(html)).toHaveAttribute("data-theme", "light");
  await expect(page.locator('meta[name="theme-color"]').first()).toHaveAttribute("content", "#f9f8fd");
  expect(await page.evaluate(saved)).toBe("light");
  const background = () => page.evaluate(() => getComputedStyle(document.querySelector(".site")!).backgroundColor);
  await expect.poll(background).toBe("rgb(249, 248, 253)");

  if (isCompact(page)) {
    await openMenu(page);
    await page.getByRole("navigation", { name: "Menu" }).getByRole("link", { name: "Blog" }).click();
  } else {
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Blog" }).click();
  }
  await expect(page).toHaveURL(/\/blog\/$/);
  await expect(page.locator(html)).toHaveAttribute("data-theme", "light");
  await page.reload();
  await open(page, "/contact/");
  await expect(page.locator(html)).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await expect(page.locator(html)).toHaveAttribute("data-theme", "dark");
  await expect(page.locator('meta[name="theme-color"]').first()).toHaveAttribute("content", "#090a0f");
  expect(await page.evaluate(saved)).toBe("dark");
});

test("a saved light sky is applied before the page is drawn", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("mtm-sky", "light");
    // Records the theme the moment <body> appears, before the first paint.
    new MutationObserver((_, observer) => {
      if (!document.body) return;
      (window as unknown as { first: string | null }).first = document.documentElement.getAttribute("data-theme");
      observer.disconnect();
    }).observe(document, { childList: true, subtree: true });
  });
  await open(page, "/");
  expect(await page.evaluate(() => (window as unknown as { first: string }).first)).toBe("light");
});

test("a broken saved value falls back to the device", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("mtm-sky", "purple"));
  await page.emulateMedia({ colorScheme: "light" });
  await open(page, "/");
  await expect(page.locator(html)).toHaveAttribute("data-theme", "light");
});

test("works when the browser blocks storage", async ({ page }) => {
  await page.addInitScript(() => {
    const blocked = () => {
      throw new Error("blocked");
    };
    Object.defineProperty(window, "localStorage", { get: blocked });
  });
  await page.emulateMedia({ colorScheme: "dark" });
  await open(page, "/");
  await expect(page.locator(html)).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Switch to light mode" }).click();
  await expect(page.locator(html)).toHaveAttribute("data-theme", "light");
});

test("another open tab follows the change", async ({ page, context }) => {
  await open(page, "/");
  const other = await context.newPage();
  await open(other, "/services/");
  await page.getByRole("button", { name: "Switch to light mode" }).click();
  await expect(other.locator(html)).toHaveAttribute("data-theme", "light");
  await expect(other.locator("footer").getByRole("button", { name: "Day" })).toHaveAttribute("aria-pressed", "true");
  await other.close();
});

test("the footer day and night buttons work", async ({ page }) => {
  await open(page, "/services/");
  const footer = page.locator("footer");
  await footer.getByRole("button", { name: "Day" }).click();
  await expect(page.locator(html)).toHaveAttribute("data-theme", "light");
  await expect(footer.getByRole("button", { name: "Day" })).toHaveAttribute("aria-pressed", "true");
  await footer.getByRole("button", { name: "Night" }).click();
  await expect(page.locator(html)).toHaveAttribute("data-theme", "dark");
});

test("lists the languages, with Spanish still to come", async ({ page }) => {
  await open(page, "/");
  if (isCompact(page)) await page.getByRole("button", { name: "Open menu" }).click();
  else await page.getByRole("button", { name: "EN, language: English" }).click();

  const list = page.locator(isCompact(page) ? "#site-menu .langOptions" : "#language-list .langOptions");
  await expect(list.getByRole("link", { name: "English" })).toHaveAttribute("aria-current", "true");
  await expect(list.getByRole("link", { name: "Français" })).toHaveAttribute("href", "/fr/");
  await expect(list.getByRole("link", { name: "العربية" })).toHaveAttribute("href", "/ar/");
  const spanish = list.getByRole("button", { name: /Español/ });
  await expect(spanish).toHaveAttribute("aria-disabled", "true");
  await spanish.click({ force: true });
  await expect(page.locator(html)).toHaveAttribute("lang", "en");
  await expect(page.locator("h1")).toContainText("I build things");
});
