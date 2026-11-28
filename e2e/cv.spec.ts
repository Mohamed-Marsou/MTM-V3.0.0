/** The CV page, its download, the home page quotes and the accessibility page. */
import { expect, open, test } from "./fixtures";

test("the footer leads to the CV and to the accessibility page", async ({ page }) => {
  await open(page, "/blog/");
  await page.locator("footer").getByRole("link", { name: "CV", exact: true }).click();
  await expect(page).toHaveURL(/\/cv\/$/);
  await expect(page.locator("h1")).toContainText("The short");
  await expect(page.getByRole("heading", { name: "Mohamed Taoufik Marsou" })).toBeVisible();
  await page.locator("footer").getByRole("link", { name: "Accessibility" }).click();
  await expect(page).toHaveURL(/\/accessibility\/$/);
  await expect(page.locator("h1")).toContainText("Made for");
});

test("the CV downloads once there is a file, and says so until then", async ({ page }) => {
  await open(page, "/cv/");
  const mark = page.locator("footer .socialItem.cv");
  if ((await mark.getAttribute("href")) === null) {
    await expect(mark).toHaveAttribute("aria-disabled", "true");
    await expect(page.getByText("The PDF is coming soon")).toBeVisible();
    return;
  }
  await expect(mark).toHaveAttribute("download", /\.pdf$/);
  const download = page.waitForEvent("download");
  await mark.click();
  expect((await download).suggestedFilename()).toMatch(/\.pdf$/);
  await expect(page.getByRole("link", { name: "Download the PDF" })).toHaveAttribute("download", /\.pdf$/);
});

test("the CV can be printed from its page", async ({ page }) => {
  await page.addInitScript(() => {
    window.print = () => document.documentElement.setAttribute("data-printed", "yes");
  });
  await open(page, "/cv/");
  await page.getByRole("button", { name: "Print this CV" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-printed", "yes");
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

test("the accessibility page offers the choices and a way to report", async ({ page }) => {
  await open(page, "/accessibility/");
  const main = page.locator("main");
  await expect(main.getByRole("group", { name: "Theme" })).toBeVisible();
  await expect(main.getByRole("link", { name: /@/ })).toHaveAttribute("href", /^mailto:.+subject=/);
  await main.getByRole("group", { name: "Theme" }).getByRole("button", { name: "Day" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  // The footer's copy of the choice agrees.
  await expect(page.locator("footer").getByRole("button", { name: "Day" })).toHaveAttribute("aria-pressed", "true");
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
