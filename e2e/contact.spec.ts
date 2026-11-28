import type { Page } from "@playwright/test";
import { expect, open, test, watchInbox, watchOpens } from "./fixtures";

const form = (page: Page) => page.locator("form.builder");

async function write(page: Page, name = "Sam Visitor", email = "sam@example.com") {
  await form(page).getByLabel("Your name").fill(name);
  await form(page).getByLabel("Email").fill(email);
}

/** A message written faster than a person could is turned away. */
const think = (page: Page) => page.waitForTimeout(3100);

const send = (page: Page) => form(page).getByRole("button", { name: "Send my note" }).click();

const arrived = (page: Page) => expect(page).toHaveURL(/\/thank-you\/$/, { timeout: 12_000 });

for (const path of ["/", "/contact/"]) {
  test(`the letter on ${path} is sealed, flies off and ends on the thank-you page`, async ({ page }) => {
    const inbox = await watchInbox(page);
    await open(page, path);
    await form(page).getByRole("button", { name: "Dashboard" }).click();
    await write(page);
    await expect(page.locator(".letter")).toContainText("Hi MTM, I'm Sam Visitor.");
    await expect(page.locator(".letter")).toContainText("a website and a dashboard");
    await form(page).getByRole("button", { name: "Just exploring" }).click();
    await form(page).getByLabel(/Anything else/).fill("A page for our tours.");
    await think(page);
    await send(page);

    const scene = page.locator(".sendScene");
    await expect(scene).toHaveClass(/is-seal/);
    await expect(scene.locator(".envelope")).toBeVisible();
    // It fills the whole screen.
    expect(await scene.boundingBox()).toMatchObject({ x: 0, y: 0, width: page.viewportSize()!.width });
    await expect(scene).toHaveClass(/is-fly/, { timeout: 6000 });
    await expect(scene).toHaveClass(/is-farewell/, { timeout: 6000 });
    await expect(scene).toContainText("Talk soon, Sam.");

    await arrived(page);
    await expect(page.locator("h1")).toHaveText("Talk soon, Sam.");
    await expect(page.locator("main")).toContainText("sam@example.com");
    await expect(page.locator(".sendScene")).toHaveCount(0);
    await expect(page.locator("html")).not.toHaveClass(/isSending/);
    expect(inbox).toHaveLength(1);
    expect(inbox[0]).toMatchObject({
      name: "Sam Visitor",
      email: "sam@example.com",
      "What they need": "a website and a dashboard",
      When: "I am just exploring",
      Note: "A page for our tours.",
    });

    // Coming back finds an empty form.
    await page.goBack();
    await expect(form(page).getByLabel("Your name")).toHaveValue("");
  });
}

test("WhatsApp opens with the note, then the thank-you page explains the last tap", async ({ page }) => {
  const opened = await watchOpens(page);
  const inbox = await watchInbox(page);
  await open(page, "/contact/");
  await write(page);
  await think(page);
  await form(page).getByRole("button", { name: "Send on WhatsApp" }).click();
  await arrived(page);
  const [call, ...more] = await opened();
  expect(more).toEqual([]);
  expect(call.target).toBe("_blank");
  const link = new URL(call.url);
  expect(link.origin + link.pathname).toBe("https://wa.me/212772692178");
  expect(link.searchParams.get("text")).toContain("I'm Sam Visitor.");
  await expect(page.locator("main")).toContainText("Press send there");
  await expect(page.getByRole("link", { name: "Open WhatsApp again" })).toHaveAttribute("href", call.url);
  expect(inbox).toEqual([]);
});

test("pressing Enter sends the note from the page", async ({ page }) => {
  const inbox = await watchInbox(page);
  await open(page, "/contact/");
  await write(page);
  await think(page);
  await form(page).getByLabel("Email").press("Enter");
  await arrived(page);
  expect(inbox).toHaveLength(1);
});

for (const [reason, answer, words] of [
  ["refuses", { success: "false", message: "Something went wrong" }, "That didn't send"],
  ["is not switched on", { success: "false", message: "This form needs Activation." }, "isn't switched on yet"],
] as const) {
  test(`if the form service ${reason}, the words stay and other ways are offered`, async ({ page }) => {
    await watchInbox(page, answer);
    await open(page, "/contact/");
    await write(page);
    await think(page);
    await send(page);
    const problem = page.locator(".formError");
    await expect(problem).toContainText(words, { timeout: 8000 });
    await expect(page.locator(".sendScene")).toHaveCount(0);
    await expect(page).toHaveURL(/\/contact\/$/);
    await expect(form(page).getByLabel("Your name")).toHaveValue("Sam Visitor");
    await expect(problem.getByRole("link", { name: "Send on WhatsApp instead" })).toHaveAttribute("href", /wa\.me\/212772692178\?text=/);
    await expect(problem.getByRole("link", { name: "Send by email instead" })).toHaveAttribute("href", /^mailto:marsoumtm@gmail\.com\?/);
  });
}

test("problems are shown beside their fields and the first one is focused", async ({ page }) => {
  const inbox = await watchInbox(page);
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
  await expect(page.locator(".sendScene")).toHaveCount(0);
  expect(inbox).toEqual([]);
});

test("a field is checked as soon as it is left", async ({ page }) => {
  await open(page, "/contact/");
  await form(page).getByLabel("Your name").fill("S");
  await form(page).getByLabel("Email").focus();
  await expect(page.locator("#contact-name-error")).toContainText("two letters or more");
  await form(page).getByLabel("Email").fill("sam@nowhere");
  await form(page).getByLabel(/Anything else/).focus();
  await expect(page.locator("#contact-email-error")).toContainText("check your email");
});

test("at least one need has to be chosen", async ({ page }) => {
  await open(page, "/contact/");
  const website = form(page).getByRole("button", { name: "Website" });
  await website.click();
  await write(page);
  await think(page);
  await send(page);
  await expect(page.locator("#contact-needs-error")).toHaveText("Pick at least one thing you need.");
  await expect(website).toBeFocused();
  await website.click();
  await expect(page.locator("#contact-needs-error")).toHaveCount(0);
});

test("a message sent too fast or too often is held back", async ({ page }) => {
  // Without the loading screen, the first send is always sooner than a person.
  await page.emulateMedia({ reducedMotion: "reduce" });
  const inbox = await watchInbox(page);
  await open(page, "/contact/");
  await write(page);
  await send(page);
  await expect(page.locator(".formError")).toContainText("That was quick");
  expect(inbox).toEqual([]);
  for (let round = 0; round < 3; round++) {
    await open(page, "/contact/");
    await write(page);
    await think(page);
    await send(page);
    await arrived(page);
  }
  await open(page, "/contact/");
  await write(page);
  await think(page);
  await send(page);
  await expect(page.locator(".formError")).toContainText("a few notes");
  expect(inbox).toHaveLength(3);
});

test("a bot that fills the hidden field gets no answer", async ({ page }) => {
  const inbox = await watchInbox(page);
  await open(page, "/contact/");
  await write(page);
  await page.locator('input[name="company"]').fill("Spam Ltd", { force: true });
  await think(page);
  await send(page);
  await page.waitForTimeout(1500);
  await expect(page.locator(".sendScene")).toHaveCount(0);
  await expect(page.locator(".formError")).toHaveCount(0);
  expect(inbox).toEqual([]);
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

test("the note goes to the form service and nowhere else", async ({ page }) => {
  await watchInbox(page);
  const outside = new Set<string>();
  page.on("request", (request) => {
    const host = new URL(request.url()).hostname;
    if (host !== "localhost") outside.add(host);
  });
  await open(page, "/contact/");
  await write(page);
  expect([...outside]).toEqual([]);
  await think(page);
  await send(page);
  await arrived(page);
  expect([...outside]).toEqual(["formsubmit.co"]);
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

test("the thank-you page also stands on its own", async ({ page }) => {
  await open(page, "/thank-you/");
  await expect(page.locator("h1")).toHaveText("Talk soon.");
  await page.getByRole("link", { name: "Write another note" }).click();
  await expect(page).toHaveURL(/\/contact\/$/);
});
