/** The CV page, asking for the CV, the home page quotes and the accessibility page. */
import { expect, open, test } from "./fixtures";

test("the footer leads to the accessibility page", async ({ page }) => {
  await open(page, "/blog/");
  await page.locator("footer").getByRole("link", { name: "Accessibility" }).click();
  await expect(page).toHaveURL(/\/accessibility\/$/);
  await expect(page.locator("h1")).toContainText("Made for");
});

test("every CV button opens WhatsApp with the request written in French", async ({ page, context }) => {
  // The chat itself is another company's page, so the test answers in its place.
  await context.route("https://wa.me/**", (route) => route.fulfill({ contentType: "text/html", body: "<title>chat</title>" }));
  await open(page, "/cv/");
  await expect(page.getByRole("heading", { name: "Mohamed Taoufik Marsou" })).toBeVisible();
  const buttons = [
    page.locator("main").getByRole("link", { name: "Ask for my CV on WhatsApp" }),
    page.locator("footer nav").getByRole("link", { name: /^CV/ }),
    page.locator("footer .socialItem.cv"),
  ];
  for (const button of buttons) {
    await expect(button).not.toHaveAttribute("download", /.*/);
    const popup = page.waitForEvent("popup");
    await button.click();
    const chat = await popup;
    await chat.waitForURL(/wa\.me/);
    const address = new URL(chat.url());
    expect(address.pathname).toBe("/212772692178");
    expect(address.searchParams.get("text")).toContain("j'aimerais consulter votre CV");
    await chat.close();
  }
  await expect(page).toHaveURL(/\/cv\/$/);
});

test("the home page shows quotes, each marked as a sample until it is real", async ({ page }) => {
  await open(page, "/");
  const quotes = page.locator("#quotes .quote");
  await expect(quotes).toHaveCount(3);
  for (const quote of await quotes.all()) {
    await expect(quote.locator("blockquote")).toBeVisible();
    await expect(quote.getByText("Sample quote")).toBeVisible();
    await expect(quote.getByRole("link", { name: /^About / })).toBeVisible();
  }
});

test("the accessibility page offers a way to report, with the choices in its footer", async ({ page }) => {
  await open(page, "/accessibility/");
  const main = page.locator("main");
  await expect(main.getByRole("group")).toHaveCount(0);
  await expect(main.getByRole("link", { name: /@/ })).toHaveAttribute("href", /^mailto:.+subject=/);
  await page.locator("footer").getByRole("group", { name: "Theme" }).getByRole("button", { name: "Day" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("security.txt says where to report a weakness", async ({ request }, info) => {
  test.skip(info.project.name !== "desktop-chrome", "once is enough");
  const response = await request.get("/.well-known/security.txt");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("text/plain");
  const text = await response.text();
  expect(text).toMatch(/^Contact: mailto:/m);
  expect(text).toMatch(/^Expires: \d{4}-/m);
});
