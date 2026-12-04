/** The client project, the work page additions, the About page and the footer. */
import { expect, open, test, walkDown } from "./fixtures";

const width = (page: import("@playwright/test").Page) => page.viewportSize()!.width;

test("the Deverda case study shows every picture, sharp and described", async ({ page }) => {
  await open(page, "/work/deverda/");
  await expect(page.locator("h1")).toContainText("Deverda, rebuilt to be found.");
  await expect(page.locator(".coverShop")).toBeVisible();
  const pictures = page.locator("main img.photo");
  await expect(pictures).toHaveCount(12);
  await walkDown(page);
  // The ones off to the side load once scrolled to.
  await page.locator(".csScreens").evaluate(async (list) => {
    for (let x = 0; x <= list.scrollWidth; x += 200) {
      list.scrollLeft = x;
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
  });
  for (const picture of await pictures.all()) {
    await picture.scrollIntoViewIfNeeded();
    await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    expect((await picture.getAttribute("alt"))!.length).toBeGreaterThan(20);
    expect(await picture.getAttribute("src")).toMatch(/^\/work\/deverda\/[a-z0-9-]+-(640|960|1200|1800)\.webp$/);
  }
});

test("Deverda is on the home page and opens its case study", async ({ page }) => {
  await open(page, "/");
  const card = page.locator("#project-deverda");
  await expect(card.locator(".coverShop")).toBeAttached();
  await card.getByRole("link", { name: "Read the case study" }).press("Enter");
  await expect(page).toHaveURL(/\/work\/deverda\/$/);
});

test("the work page shows planets on tablets and desktops, and a list on phones", async ({ page }) => {
  await open(page, "/work/");
  if (width(page) <= 700) {
    await expect(page.locator(".system")).toBeHidden();
    await expect(page.locator(".ledger li")).toHaveCount(5);
    return;
  }
  const planets = page.locator(".planet");
  await expect(planets).toHaveCount(5);
  await expect(planets.filter({ hasText: "Habit tracker" }).locator(".pBadge")).toHaveText("Incoming");
  await expect(planets.filter({ hasText: "Altio" }).locator(".pBadge")).toHaveText("Latest");
  await planets.filter({ hasText: "Deverda" }).click();
  await expect(page.locator(".planetCard h2")).toHaveText("Deverda");
  await expect(page.locator(".planetCard").getByRole("link", { name: "Open the case study" })).toHaveAttribute("href", "/work/deverda/");
  await page.getByRole("button", { name: "Shops" }).click();
  await expect(page.locator(".planet:not(.off)")).toHaveCount(1);
});

test("every project opens its own page, and only live ones link out", async ({ page }) => {
  await open(page, "/work/");
  const cards = page.locator(".wkFile");
  await expect(cards).toHaveCount(5);
  await expect(cards.locator("a[target=_blank]")).toHaveCount(3);
  await cards.filter({ hasText: "Halfway" }).locator(".wkFileArt").scrollIntoViewIfNeeded();
  await cards.filter({ hasText: "Halfway" }).getByRole("link", { name: "Halfway", exact: true }).press("Enter");
  await expect(page).toHaveURL(/\/work\/halfway\/$/);
  await expect(page.getByRole("link", { name: /Visit halfway\.altioagency\.com/ })).toHaveAttribute("href", "https://halfway.altioagency.com");
});

test("the work page deals the three newest posts and invites the next project", async ({ page }) => {
  await open(page, "/work/");
  await expect(page.locator(".wkCard")).toHaveCount(3);
  await expect(page.locator(".wkCard h3").first()).toContainText("Workmanship");
  const all = page.getByRole("link", { name: "Read all the blog posts" });
  const heading = page.getByRole("heading", { name: "Fresh off the desk." });
  await all.scrollIntoViewIfNeeded();
  const [stamp, title] = [(await all.boundingBox())!, (await heading.boundingBox())!];
  // The stamp sits in the top left corner of its section.
  expect(stamp.x).toBeLessThanOrEqual(title.x);
  expect(stamp.y).toBeLessThanOrEqual(title.y);
  await expect(page.getByRole("link", { name: /Launch my project/ })).toHaveAttribute("href", "/contact/");
  await expect(page.getByRole("link", { name: "Ask on WhatsApp" })).toHaveAttribute("href", "https://wa.me/212772692178");
  await all.press("Enter");
  await expect(page).toHaveURL(/\/blog\/$/);
});

test("the About card moves to the next skill every five seconds, painting as it goes", async ({ page }) => {
  await open(page, "/about/");
  await page.mouse.move(2, 2);
  const card = page.locator(".portraitNote");
  await card.scrollIntoViewIfNeeded();
  await expect(card.locator("b")).toHaveText("A portrait, in parts");
  const started = Date.now();
  await expect(card).toHaveClass(/turning/, { timeout: 9000 });
  await expect(card.locator("b")).toHaveText("SEO", { timeout: 4000 });
  await expect(card).not.toHaveClass(/turning/, { timeout: 4000 });
  await expect(card.locator("b")).toHaveText("Mobile friendly", { timeout: 9000 });
  expect(Date.now() - started).toBeGreaterThan(5500);
  await expect(page.locator(".skill.on")).toHaveText("Mobile friendly");
});

test("a chosen skill is shown, and a resting pointer holds it", async ({ page, hasTouch }) => {
  await open(page, "/about/");
  const skill = page.locator(".orbitSet").getByRole("button", { name: "Branding", exact: true });
  const stage = page.locator(".portraitStage");
  await stage.scrollIntoViewIfNeeded();
  if (hasTouch) await skill.dispatchEvent("click");
  else {
    // The orbit stops under the pointer, as it does for a visitor.
    await stage.hover();
    await skill.hover();
  }
  const card = page.locator(".portraitNote");
  await expect(card.locator("b")).toHaveText("Branding", { timeout: 4000 });
  await expect(card.locator("span")).toContainText("Logos, identities");
  if (hasTouch) return;
  await page.waitForTimeout(6500);
  await expect(card.locator("b")).toHaveText("Branding");
});

test("the craft table covers many tools and shows the chosen one", async ({ page, hasTouch }) => {
  await open(page, "/about/");
  for (const name of ["PHP", "Laravel", ".NET", "Next.js", "Shopify", "WordPress", "SEO", "Desktop", "Branding", "Logos", "E-commerce"]) {
    await expect(page.locator(".craftTile").filter({ hasText: name }).first()).toBeAttached();
  }
  await expect(page.getByText("My own constellations")).toHaveCount(0);
  const tile = page.locator(".craftTile").filter({ hasText: "Laravel" });
  await tile.scrollIntoViewIfNeeded();
  if (hasTouch) await tile.tap();
  else await tile.click();
  await expect(page.locator(".craftBig b")).toHaveText("Laravel");
  await page.getByRole("button", { name: "Brand and design" }).click();
  await expect(page.locator(".craftTile.lit")).toHaveCount(4);
  await expect(page.locator(".craftBig b")).toHaveText("Branding");
});

test("the footer's horizon moves, and rises under the pointer", async ({ page, hasTouch }) => {
  await open(page, "/privacy/");
  await page.locator(".footBase").scrollIntoViewIfNeeded();
  const sun = page.locator(".horizonSun");
  const first = (await sun.boundingBox())!.x;
  await expect.poll(async () => Math.abs((await sun.boundingBox())!.x - first), { timeout: 6000 }).toBeGreaterThan(3);
  if (hasTouch) return;
  const rim = page.locator(".horizonWrap");
  // Over the navigation bar: the footer may be taller than the screen.
  await page.locator(".pill").hover();
  await page.waitForTimeout(1000);
  const low = (await rim.boundingBox())!.y;
  await page.locator(".footBase").hover();
  await expect.poll(async () => low - (await rim.boundingBox())!.y, { timeout: 4000 }).toBeGreaterThan(20);
});

test("on phones every drawing comes before its words", async ({ page }) => {
  test.skip(width(page) > 960, "side by side on wide screens");
  // Six pages, each walked from top to bottom.
  test.slow();
  const pairs: [string, string, string][] = [
    ["/", ".orb", ".heroText"],
    ["/", ".console .stage", ".console .caps"],
    ["/", ".bigMoon", ".cover1 > .txt"],
    ["/services/", ".svThread", ".svHero .intro"],
    ["/services/", ".packCard.shown .svArt", ".packCard.shown .packText"],
    ["/services/", ".freeClock", ".freeText"],
    ["/faq/", ".fqMoon", ".fqHero .intro"],
    ["/about/", ".portrait", ".portraitHero .intro"],
    ["/about/", ".craftBig", ".craftGrid"],
    ["/about/", ".where .dial", ".whereText"],
    ["/about/", ".deskDots", ".deskText"],
    ["/work/", ".wkSystem", ".wkInvite"],
    ["/work/theo-hartley-bus-tours/", ".csEntry:first-child .csDemo", ".csEntry:first-child .csEntryText"],
    ["/work/deverda/", ".csEntry:first-child .csPicture", ".csEntry:first-child .csEntryText"],
  ];
  let at = "";
  for (const [path, drawing, words] of pairs) {
    if (path !== at) {
      await open(page, path);
      await walkDown(page);
      // Entrances move things a little; measure them settled.
      await page.waitForTimeout(1500);
      at = path;
    }
    const top = (selector: string) => page.locator(selector).first().evaluate((element) => (element as HTMLElement).getBoundingClientRect().top + scrollY);
    expect(await top(drawing), `${path} ${drawing}`).toBeLessThan(await top(words));
  }
});
