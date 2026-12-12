import { expect, isCompact, open, postExists, test } from "./fixtures";

test("capability tabs on the home page show their scene", async ({ page }) => {
  await open(page, "/");
  const tabs = page.getByRole("tablist", { name: "What I build" });
  const stage = page.locator("#capability-stage");
  const scenes: [string, string][] = [
    ["Mobile friendly", "Fits every screen"],
    ["Dashboards", "You stay in control"],
    ["Secure apps", "Locked from day one"],
    ["Mobile apps", "Made for thumbs"],
    ["SEO", "Built to be found"],
  ];
  for (const [tab, title] of scenes) {
    await tabs.getByRole("tab", { name: new RegExp(`^${tab}`) }).click();
    await expect(stage).toContainText(title);
  }
  await tabs.getByRole("tab", { name: /^Secure apps/ }).click();
  await stage.getByRole("button", { name: "Try to break in" }).click();
  await expect(stage).toContainText("Blocked:");
});

test("the About portrait explains each skill", async ({ page }) => {
  await open(page, "/about/");
  const note = page.locator(".portraitNote");
  await expect(note).toContainText("A portrait, in parts");
  // The orbit pauses under the pointer, so a skill can be picked.
  await page.locator(".portraitStage").hover();
  await page.locator(".orbitSet").getByRole("button", { name: "Dashboards", exact: true }).click();
  await expect(note).toContainText("without touching code");
  await expect(page.locator(".dayStatus")).toContainText("Morocco");
  await expect(page.locator(".dialTime span")).toHaveText(/^\d\d:\d\d$/);
});

test("the work page filters and picks projects", async ({ page }) => {
  await open(page, "/work/");
  const card = page.locator(".planetCard");
  const rows = page.locator(".ledger li");
  // Phones get the swipe deck; tablets and desktops get the planets.
  const phone = page.viewportSize()!.width <= 700;
  if (phone) {
    await expect(page.locator(".workArea")).toBeHidden();
    await expect(page.getByRole("link", { name: "Start swiping" })).toBeVisible();
    return;
  }
  await page.getByRole("button", { name: "Apps", exact: true }).click();
  await expect(rows).toHaveCount(1);
  {
    await expect(card.getByRole("heading", { level: 2 })).toHaveText("Habit tracker");
    await expect(page.locator(".planet", { hasText: "Altio" })).toHaveAttribute("aria-disabled", "true");
  }
  await page.getByRole("button", { name: "All", exact: true }).click();
  await expect(rows).toHaveCount(5);

  await page.locator(".planet", { hasText: "Theo Hartley" }).focus();
  await expect(card.getByRole("link", { name: "Open the case study" })).toBeVisible();
  await expect(card.getByRole("link", { name: /Visit site/ })).toHaveAttribute("href", "https://theohartley.altioagency.com");
  // A project with nothing live yet offers no visit link.
  await page.locator(".planet", { hasText: "Habit tracker" }).focus();
  await expect(card.getByRole("link", { name: "Open the case study" })).toHaveAttribute("href", "/work/habit-tracker/");
  await expect(card.getByRole("link", { name: /Visit site/ })).toHaveCount(0);
  await page.getByRole("button", { name: "List", exact: true }).click();
  await expect(page.locator(".ledger")).toBeVisible();
  await expect(card).toBeHidden();
});

test("the case study demos work", async ({ page }) => {
  await open(page, "/work/theo-hartley-bus-tours/");
  // Seats: taken ones cannot be picked; a held one counts down.
  await expect(page.getByRole("button", { name: "Seat 1B, taken" })).toBeDisabled();
  await page.getByRole("button", { name: "Seat 2B, free" }).click();
  await page.getByRole("button", { name: "Hold for 48 hours" }).click();
  await expect(page.locator(".csHoldBar")).toContainText("Seat 2B is held");
  await expect(page.locator(".csCount")).toHaveText(/^4[78]:\d\d:\d\d$/);
  await page.getByRole("button", { name: "Release it" }).click();
  await expect(page.locator(".csHoldBar")).toContainText("Seat 2B is free again");

  // Limit: the third booking pauses the demo.
  for (let trip = 0; trip < 3; trip++) await page.getByRole("button", { name: "Book a trip" }).click();
  await expect(page.locator(".csLimitDemo")).toContainText("pauses for three months");
  await expect(page.getByRole("button", { name: "Book a trip" })).toBeDisabled();

  // Watermark.
  await page.getByRole("button", { name: "A buyer downloads" }).click();
  await expect(page.locator(".csShot")).toHaveAttribute("data-view", "buyer");

  // Owner's desk.
  await page.getByRole("button", { name: "Mark paid: Traveller A" }).click();
  await expect(page.locator(".csCounts span").nth(1)).toContainText("2");
});

test("the services page lights up the packs that help and tells each stop", async ({ page }) => {
  await open(page, "/services/");
  await page.getByRole("button", { name: "Run my own content" }).click();
  await expect(page.locator("#service-custom")).toHaveClass(/match/);
  await expect(page.locator("#service-launch")).not.toHaveClass(/match/);
  await expect(page.locator(".svBar")).toContainText("1 of 4 packs help with a dashboard.");
  await page.getByRole("button", { name: "Run my own content" }).click();
  await expect(page.locator(".svBar")).toHaveCount(0);

  await page.getByRole("tab", { name: "Build" }).click();
  await expect(page.getByRole("tabpanel")).toContainText("A working first version to try");
  await page.getByRole("tab", { name: "Build" }).press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Launch" })).toBeFocused();
});

test("the four packs show together on wide screens and one at a time on phones", async ({ page }) => {
  await open(page, "/services/");
  const cards = page.locator(".packCard");
  await expect(cards).toHaveCount(4);
  const tabs = page.getByRole("group", { name: "Choose a pack" });
  if (page.viewportSize()!.width > 700) {
    await expect(tabs).toBeHidden();
    for (const card of await cards.all()) await expect(card).toBeVisible();
    return;
  }
  await expect(page.locator(".packCard:visible")).toHaveCount(1);
  await expect(page.locator("#service-custom")).toBeVisible();
  await tabs.getByRole("button", { name: "Commerce" }).click();
  await expect(page.locator("#service-commerce")).toBeVisible();
  await expect(page.locator("#service-custom")).toBeHidden();
  // A goal turns to a pack that helps with it.
  await page.getByRole("button", { name: "Run my own content" }).click();
  await expect(page.locator("#service-custom")).toBeVisible();
});

test("a link to a pack opens it, and its button carries on to the letter", async ({ page }) => {
  await open(page, "/services/#service-managed");
  const card = page.locator("#service-managed");
  await expect(card).toBeVisible();
  await expect(card).toContainText("Hosting, updates and fixes handled");
  await card.getByRole("link", { name: /Hand it over/ }).press("Enter");
  await expect(page).toHaveURL(/\/contact\/\?needs=seo$/);
});

test("the offer promises a free design in 48 hours and leads to the questions", async ({ page }) => {
  await open(page, "/services/");
  const offer = page.locator("#free-design");
  await expect(offer.getByRole("heading", { level: 2 })).toHaveText("Free design in 48 hours.");
  await expect(offer).toContainText("48 to 72 hours, depending on complexity");
  await expect(offer.getByRole("link", { name: /Get my free design/ })).toHaveAttribute("href", "/contact/?needs=website");
  await expect(page.locator(".pay li")).toHaveCount(3);
  await expect(page.locator(".pay")).toContainText("40%");
  await offer.getByRole("link", { name: "Common questions" }).press("Enter");
  await expect(page).toHaveURL(/\/faq\/#questions$/);
});

test("the FAQ answers the 72 hours and the payment plan, by subject", async ({ page }) => {
  await open(page, "/faq/");
  await expect(page.locator(".qs details")).toHaveCount(11);
  // The list of questions, apart from the short answers beside the moon.
  const list = page.locator("#questions");
  await expect(list.getByText("it can take up to 72 hours")).toBeVisible();
  await page.getByRole("button", { name: "Price and payment" }).click();
  await expect(page.locator(".fqGroup:visible")).toHaveCount(1);
  // The first question of a subject is open; a click closes it and opens it again.
  const answer = list.getByText("30% when you approve the design");
  await expect(answer).toBeVisible();
  await page.getByText("Is there a payment plan?").click();
  await expect(answer).toBeHidden();
  await page.getByText("Is there a payment plan?").click();
  await expect(answer).toBeVisible();
  await page.getByRole("button", { name: "Everything" }).click();
  await expect(page.locator(".fqGroup:visible")).toHaveCount(4);
  await expect(page.locator("footer").getByRole("link", { name: "FAQ" })).toHaveAttribute("href", "/faq/");
});

test("the blog filters by month, topic and words", async ({ page }) => {
  test.skip(!(await postExists(page, "designing-for-dark-mode")), "written for the sample posts");
  await open(page, "/blog/");
  const posts = page.locator(".alGrid > li");
  await expect(posts).toHaveCount(10);
  await page.getByRole("button", { name: "Apr 2026, 2 posts" }).click();
  await expect(posts).toHaveCount(2);
  await page.getByRole("button", { name: "People", exact: true }).click();
  await expect(posts).toHaveCount(1);
  await page.getByRole("button", { name: /^All\s*10 posts$/ }).click();
  await page.getByRole("button", { name: "All topics" }).click();
  await page.getByRole("searchbox", { name: "Search posts" }).fill("dark mode");
  await expect(posts).toHaveCount(1);
  await page.getByRole("searchbox", { name: "Search posts" }).fill("zzzz");
  await expect(page.getByText("Nothing in this part of the sky.")).toBeVisible();
  await page.getByRole("button", { name: "Show all posts" }).click();
  await expect(posts).toHaveCount(10);
});

test("the night sky shows every post on wide screens only", async ({ page }) => {
  test.skip(!(await postExists(page, "designing-for-dark-mode")), "written for the sample posts");
  await open(page, "/blog/");
  if (isCompact(page)) {
    await expect(page.getByRole("button", { name: "Night sky" })).toBeHidden();
    return;
  }
  await page.getByRole("button", { name: "Night sky" }).click();
  await expect(page.locator("button.star")).toHaveCount(10);
  await page.getByRole("button", { name: "Designing for Dark Mode Without Losing Contrast", exact: true }).click();
  await expect(page.locator(".reading")).toContainText("Designing for Dark Mode");
  await page.locator(".reading").getByRole("link", { name: "Read the post" }).click();
  await expect(page).toHaveURL(/\/blog\/designing-for-dark-mode\/$/);
});

test("an article checks contrast, ticks its list and follows the reader", async ({ page }) => {
  test.skip(!(await postExists(page, "designing-for-dark-mode")), "written for the sample posts");
  await open(page, "/blog/designing-for-dark-mode/");
  const moon = page.locator(".arMoon");
  await expect(moon).toHaveClass(/away/);

  const ratio = page.locator(".arResult b");
  await expect(ratio).toHaveText("7.9");
  await page.getByRole("button", { name: "Too dim" }).click();
  await expect(page.locator(".arResult li.no")).toHaveCount(3);
  await page.getByRole("button", { name: "Glaring" }).click();
  await expect(ratio).toHaveText("21.0");

  for (const box of await page.locator(".arList input").all()) await box.check();
  await expect(page.locator(".arList")).toContainText("All checked. Ship it.");

  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = "auto";
    document.getElementById("ship")!.scrollIntoView();
  });
  await expect(moon).not.toHaveClass(/away/);
  await expect(page.locator('.arToc a[aria-current="true"]')).toHaveText("Before you ship");
  await moon.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(5);
});

test("an unfinished post says so and points to a finished one", async ({ page }) => {
  test.skip(!(await postExists(page, "workmanship-like-a-pro")), "written for the sample posts");
  await open(page, "/blog/workmanship-like-a-pro/");
  await expect(page.locator(".arSoon")).toContainText("Still being written.");
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
  await page.getByRole("link", { name: /^Read “Designing for Dark Mode/ }).click();
  await expect(page).toHaveURL(/designing-for-dark-mode/);
});

test("copy buttons say what happened", async ({ page, context, browserName }) => {
  if (browserName === "chromium") await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await open(page, "/blog/");
  await page.getByRole("button", { name: "Copy the feed link" }).click();
  await expect(page.locator(".alFeed .btn")).toHaveText(/Copied|isn't allowed/);
  if (browserName === "chromium") {
    expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/\/blog\/feed\.xml$/);
  }
});
