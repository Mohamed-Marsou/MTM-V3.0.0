import type { Page } from "@playwright/test";
import { expect, open, test, watchOpens } from "./fixtures";

const form = (page: Page) => page.locator("form.builder");

async function write(page: Page, name = "Sam Visitor", email = "sam@example.com") {
  await form(page).getByLabel("Your name").fill(name);
  await form(page).getByLabel("Email").fill(email);
}

/** A message written faster than a person could is turned away. */
const think = (page: Page) => page.waitForTimeout(3100);

const send = (page: Page) => form(page).getByRole("button", { name: "Send on WhatsApp" }).click();

for (const path of ["/", "/contact/"]) {
  test(`the letter on ${path} writes itself and goes to WhatsApp`, async ({ page }) => {
    const opened = await watchOpens(page);
    await open(page, path);
    await form(page).getByRole("button", { name: "Dashboard" }).click();
    await write(page);
    await expect(page.locator(".letter")).toContainText("Hi MTM, I'm Sam Visitor.");
    await expect(page.locator(".letter")).toContainText("a website and a dashboard");
    await form(page).getByRole("button", { name: "Just exploring" }).click();
    await expect(page.locator(".letter")).toContainText("I am just exploring");
    await think(page);
    await send(page);
    await expect(page.locator(".sentCard")).toContainText("WhatsApp should open", { timeout: 5000 });
    const [call, ...more] = await opened();
    expect(more).toEqual([]);
    expect(call.target).toBe("_blank");
    const link = new URL(call.url);
    expect(link.origin + link.pathname).toBe("https://wa.me/212772692178");
    expect(link.searchParams.get("text")).toContain("I'm Sam Visitor.");
    expect(link.searchParams.get("text")).toContain("a website and a dashboard");
    await page.getByRole("button", { name: "Write another" }).click();
    await expect(form(page).getByLabel("Your name")).toHaveValue("");
  });
}

test("the email button writes to the inbox instead", async ({ page }) => {
  const opened = await watchOpens(page);
  await open(page, "/contact/");
  await write(page);
  await think(page);
  await form(page).getByRole("button", { name: "Send by email" }).click();
  await expect(page.locator(".sentCard")).toContainText("email app should open", { timeout: 5000 });
  const [call] = await opened();
  expect(call.target).toBe("_self");
  expect(call.url).toMatch(/^mailto:marsoumtm@gmail\.com\?subject=/);
  expect(decodeURIComponent(call.url)).toContain("Reply to: sam@example.com");
  await expect(page.locator(".sentCard").getByRole("link", { name: "Send on WhatsApp" })).toHaveAttribute("href", /wa\.me\/212772692178/);
});

test("pressing Enter sends the first way, WhatsApp", async ({ page }) => {
  const opened = await watchOpens(page);
  await open(page, "/contact/");
  await write(page);
  await think(page);
  await form(page).getByLabel("Email").press("Enter");
  await expect(page.locator(".sentCard")).toBeVisible({ timeout: 5000 });
  expect((await opened()).map((call) => new URL(call.url).hostname)).toEqual(["wa.me"]);
});

test("the direct channels show the number, the inbox and the town", async ({ page }) => {
  await open(page, "/contact/");
  const ways = page.locator(".ctWays");
  await expect(ways.getByRole("link", { name: /Email/ })).toHaveAttribute("href", "mailto:marsoumtm@gmail.com");
  const whatsapp = ways.getByRole("link", { name: /WhatsApp/ });
  await expect(whatsapp).toHaveAttribute("href", "https://wa.me/212772692178");
  await expect(whatsapp).toHaveAttribute("target", "_blank");
  await expect(whatsapp).toContainText("+212 772 692 178");
  await expect(ways).toContainText("Tangier, Morocco");
  await expect(page.locator("footer")).toContainText("Tangier, Morocco");
});

test("problems are shown beside their fields and the first one is focused", async ({ page }) => {
  await open(page, "/contact/");
  await send(page);
  const name = form(page).getByLabel("Your name");
  await expect(name).toHaveAttribute("aria-invalid", "true");
  await expect(name).toBeFocused();
  await expect(page.locator("#contact-name-error")).toHaveText("Please add your name.");
  await expect(form(page).getByLabel("Email")).toHaveAccessibleDescription("Please check your email address.");
  await name.fill("Sam");
  await expect(page.locator("#contact-name-error")).toHaveCount(0);
  await form(page).getByLabel("Email").fill("sam@");
  await send(page);
  await expect(form(page).getByLabel("Email")).toBeFocused();
  await expect(page.locator(".sentCard")).toHaveCount(0);
});

test("a message sent too fast or too often is held back", async ({ page }) => {
  // Without the loading screen, the first send is always sooner than a person.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await watchOpens(page);
  await open(page, "/contact/");
  await write(page);
  await send(page);
  await expect(page.locator(".formError")).toContainText("That was quick");
  await expect(page.locator(".sentCard")).toHaveCount(0);
  await think(page);
  for (let round = 0; round < 3; round++) {
    await send(page);
    await expect(page.locator(".sentCard")).toBeVisible({ timeout: 5000 });
    await page.getByRole("button", { name: "Write another" }).click();
    await write(page);
    await think(page);
  }
  await send(page);
  await expect(page.locator(".formError")).toContainText("a few notes");
});

test("a bot that fills the hidden field gets no answer", async ({ page }) => {
  await open(page, "/contact/");
  await write(page);
  await page.locator('input[name="company"]').fill("Spam Ltd", { force: true });
  await think(page);
  await send(page);
  await page.waitForTimeout(1500);
  await expect(page.locator(".sentCard")).toHaveCount(0);
  await expect(page.locator(".formError")).toHaveCount(0);
});

test("the seal drops on the contact page once the letter can be sent", async ({ page }) => {
  await open(page, "/contact/");
  const letter = page.locator(".letter");
  await expect(letter).not.toHaveClass(/sealed/);
  await expect(page.locator(".ink")).toContainText("Add your name and email");
  await write(page);
  await expect(letter).toHaveClass(/sealed/);
  await expect(page.locator(".ink")).toContainText("Sealed and ready to send.");
});

test("the letter never sends anything to another site", async ({ page }) => {
  await watchOpens(page);
  const outside: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).hostname !== "localhost") outside.push(request.url());
  });
  await open(page, "/contact/");
  await write(page);
  await think(page);
  await send(page);
  await expect(page.locator(".sentCard")).toBeVisible({ timeout: 5000 });
  expect(outside).toEqual([]);
});
