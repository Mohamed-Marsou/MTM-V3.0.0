import { expect, isCompact, open, openMenu, ready, test } from "./fixtures";

const LINKS = [
  ["About", "/about/"],
  ["Work", "/work/"],
  ["Services", "/services/"],
  ["Blog", "/blog/"],
] as const;

test("each navigation link opens its own page", async ({ page }) => {
  await open(page, "/");
  for (const [label, path] of LINKS) {
    if (isCompact(page)) {
      await openMenu(page);
      await page.getByRole("navigation", { name: "Menu" }).getByRole("link", { name: label }).click();
    } else {
      await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: label, exact: true }).click();
    }
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.locator("h1")).toBeVisible();
    // The new page starts at the top.
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(5);
  }
  await page.getByRole("link", { name: "MTM home" }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("marks the current page", async ({ page }) => {
  await open(page, "/work/theo-hartley-bus-tours/");
  await open(page, "/blog/");
  if (isCompact(page)) await page.getByRole("button", { name: "Open menu" }).click();
  const nav = page.getByRole("navigation", { name: isCompact(page) ? "Menu" : "Main" });
  await expect(nav.locator('[aria-current="page"]')).toHaveText("Blog");
});

test("the phone menu opens, locks the page and closes again", async ({ page }) => {
  test.skip(!isCompact(page), "desktop shows the links in the bar");
  await open(page, "/");
  await expect(page.locator(".links")).toBeHidden();
  const button = page.getByRole("button", { name: "Open menu" });
  await button.click();
  const menu = page.locator("#site-menu");
  await expect(menu).toBeVisible();
  await expect(menu.getByRole("navigation", { name: "Menu" }).getByRole("link")).toHaveText(["About", "Work", "Services", "Free design", "Blog", "FAQ", "Contact"]);
  await expect(page.locator("html")).toHaveClass(/menuOpen/);

  // Everything in the menu is on screen, or reachable by scrolling inside it.
  const box = (await menu.boundingBox())!;
  const view = page.viewportSize()!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(view.width);
  expect(box.y + box.height).toBeLessThanOrEqual(view.height + 1);

  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(page.locator("html")).not.toHaveClass(/menuOpen/);

  await page.getByRole("button", { name: "Open menu" }).click();
  // Tap the dimmed page below the menu.
  await page.mouse.click(view.width / 2, view.height - 4);
  await expect(menu).toBeHidden();

  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("button", { name: "Close menu" }).last().click();
  await expect(menu).toBeHidden();
});

test("the phone menu fills the screen and shows the five profiles and the CV", async ({ page }) => {
  test.skip(!isCompact(page), "the menu is for phones and tablets");
  await open(page, "/");
  await openMenu(page);
  const view = page.viewportSize()!;
  const menu = page.locator("#site-menu");
  const box = (await menu.boundingBox())!;
  // It reaches the foot of the screen, leaving a small gap to tap outside.
  expect(view.height - (box.y + box.height)).toBeGreaterThanOrEqual(4);
  expect(view.height - (box.y + box.height)).toBeLessThan(60);
  const icons = menu.locator(".socialItem");
  await expect(icons).toHaveCount(6);
  await expect(menu.getByRole("link", { name: "WhatsApp" })).toHaveAttribute("href", "https://wa.me/212772692178");
  for (const icon of await icons.all()) {
    await icon.scrollIntoViewIfNeeded();
    const size = (await icon.boundingBox())!;
    expect(Math.min(size.width, size.height)).toBeGreaterThanOrEqual(44);
    expect(size.x).toBeGreaterThanOrEqual(box.x);
    expect(size.x + size.width).toBeLessThanOrEqual(box.x + box.width);
  }
});

test("home buttons open pages", async ({ page }) => {
  // Nine full page loads, each with its loading screen.
  test.slow();
  const targets: [string, RegExp][] = [
    ["See the work", /\/work\/$/],
    ["Start a conversation", /\/contact\/$/],
    ["More about me", /\/about\/$/],
    ["Read the case study", /\/work\/deverda\/$/],
    ["All projects", /\/work\/$/],
    ["Business websites", /\/services\/#service-launch$/],
    ["All services", /\/services\/$/],
    ["Open the blog", /\/blog\/$/],
    ["Tell me about it", /\/contact\/$/],
  ];
  for (const [label, url] of targets) {
    await open(page, "/");
    // The keyboard opens it wherever it sits: on a short screen the stacked
    // project cards cover each other while the page scrolls.
    await page.getByRole("link", { name: label }).first().press("Enter");
    await expect(page).toHaveURL(url);
  }
});

test("a post on the home page opens its own page", async ({ page }) => {
  await open(page, "/");
  await page.locator("a.phasePost").first().click();
  await expect(page).toHaveURL(/\/blog\/why-prototyping-is-essential\/$/);
  await expect(page.locator("h1")).toContainText("Why Prototyping");
});

test("the case study leads on to the next project", async ({ page }) => {
  await open(page, "/work/theo-hartley-bus-tours/");
  await page.getByRole("link", { name: /Next project/ }).click();
  await expect(page).toHaveURL(/\/work\/#project-halfway$/);
  if (page.viewportSize()!.width <= 700) {
    await expect(page.locator("#project-halfway")).toBeInViewport();
  } else {
    await expect(page.locator(".planetCard h2")).toHaveText("Halfway");
  }
  await page.goBack();
  await expect(page).toHaveURL(/theo-hartley/);
  await ready(page);
  await page.getByRole("link", { name: "All work" }).click();
  await expect(page).toHaveURL(/\/work\/$/);
});

test("chosen goals travel from services to the contact letter", async ({ page }) => {
  await open(page, "/services/");
  await page.getByRole("button", { name: "Get found on Google" }).click();
  await page.getByRole("button", { name: "Take bookings or sell" }).click();
  await page.locator(".svBar").getByRole("link", { name: /Get my free design/ }).click();
  await expect(page).toHaveURL(/\/contact\/\?needs=seo,booking$/);
  const form = page.locator("form.builder");
  await expect(form.getByRole("button", { name: "SEO and speed" })).toHaveAttribute("aria-pressed", "true");
  await expect(form.getByRole("button", { name: "Booking or shop" })).toHaveAttribute("aria-pressed", "true");
  await expect(form.getByRole("button", { name: "Website" })).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(".letter")).toContainText("online booking or a shop and SEO and speed");
});

test("a new page starts at the top and going back keeps your place", async ({ page }) => {
  await open(page, "/");
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = "auto";
    window.scrollTo(0, 40);
  });
  // A little way down is the case that used to carry over to the next page.
  await page.locator("footer").getByRole("link", { name: "Services" }).evaluate((link: HTMLElement) => link.click());
  await expect(page).toHaveURL(/\/services\/$/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(5);

  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await open(page, "/");
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = "auto";
    window.scrollTo(0, 900);
  });
  await page.locator("footer").getByRole("link", { name: "Work" }).evaluate((link: HTMLElement) => link.click());
  await expect(page).toHaveURL(/\/work\/$/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(5);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(500);
});

test("every footer has the privacy page", async ({ page }) => {
  await open(page, "/blog/");
  await page.locator("footer").getByRole("link", { name: "Privacy" }).click();
  await expect(page).toHaveURL(/\/privacy\/$/);
  await expect(page.locator("h1")).toContainText("Your words");
});
