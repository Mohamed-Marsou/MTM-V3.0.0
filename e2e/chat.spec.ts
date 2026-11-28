/** The chat helper in the corner. */
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, open, test, watchOpens } from "./fixtures";

const launcher = (page: Page) => page.getByRole("button", { name: "Open the chat helper" });
const panel = (page: Page) => page.getByRole("dialog", { name: "MTM helper" });
const start = async (page: Page, path = "/about/") => {
  await open(page, path);
  await launcher(page).click();
  await expect(panel(page)).toBeVisible();
};

test("opens with a greeting and five questions, and closes again", async ({ page }) => {
  await open(page, "/");
  await expect(panel(page)).toHaveCount(0);
  await launcher(page).click();
  await expect(panel(page)).toContainText("Hi, good to see you.");
  await expect(panel(page).getByRole("list", { name: "Suggested questions" }).getByRole("button")).toHaveCount(5);

  // The whole panel is on the screen.
  const view = page.viewportSize()!;
  await expect.poll(async () => {
    const box = (await panel(page).boundingBox())!;
    return box.x >= 0 && box.y >= 0 && box.x + box.width <= view.width && box.y + box.height <= view.height;
  }).toBe(true);

  await page.keyboard.press("Escape");
  await expect(panel(page)).toBeHidden();
  await expect(launcher(page)).toBeFocused();
  await launcher(page).click();
  await panel(page).getByRole("button", { name: "Close chat" }).click();
  await expect(panel(page)).toBeHidden();
});

test("each question gets its saved answer and a WhatsApp reply", async ({ page }) => {
  await start(page);
  const picks = panel(page).getByRole("list", { name: "Suggested questions" }).getByRole("button");
  const labels = await picks.allInnerTexts();
  for (const [index, label] of labels.entries()) {
    await picks.nth(index).click();
    await expect(panel(page).locator(".chatMsg.visitor").nth(index)).toContainText(label);
    const reply = panel(page).locator(".chatMsg.helper").nth(index);
    await expect(reply).toBeVisible();
    const link = reply.getByRole("link", { name: "Reply on WhatsApp" });
    await expect(link).toHaveAttribute("rel", /noopener/);
    const href = new URL((await link.getAttribute("href"))!);
    expect(href.pathname).toBe("/212772692178");
    expect(href.searchParams.get("text")).toContain(label);
  }
  await expect(panel(page).locator(".chatThinking")).toHaveCount(0);
});

test("anything typed is handed to a person, after thinking", async ({ page }) => {
  const outside: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).hostname !== "localhost") outside.push(request.url());
  });
  await start(page);
  const box = panel(page).getByRole("textbox", { name: "Your message" });
  await box.fill("Can you build a <b>shop</b> & a blog?");
  await box.press("Enter");
  await expect(box).toHaveValue("");
  await expect(panel(page).locator(".chatThinking")).toBeVisible();
  const reply = panel(page).locator(".chatMsg.helper");
  await expect(reply).toContainText("better talked over with a person");
  // Shown as written, never as markup.
  await expect(panel(page).locator(".chatMsg.visitor p")).toHaveText("Can you build a <b>shop</b> & a blog?");
  await expect(reply.getByRole("link", { name: "WhatsApp" })).toHaveAttribute("href", /^https:\/\/wa\.me\/212772692178\?text=.*shop/);
  await expect(reply.getByRole("link", { name: "Gmail" })).toHaveAttribute("href", /^mailto:.+\?subject=.+&body=.*shop/);
  await expect(reply).toContainText("Instagram");
  expect(outside).toEqual([]);
});

test("takes many messages in a row, and ignores empty ones", async ({ page }) => {
  await start(page);
  const box = panel(page).getByRole("textbox", { name: "Your message" });
  const send = panel(page).getByRole("button", { name: "Send message" });
  await send.click();
  await box.fill("    ");
  await box.press("Enter");
  await expect(panel(page).locator(".chatMsg")).toHaveCount(0);
  for (const text of ["one", "two", "three"]) {
    await box.fill(text);
    await send.click();
  }
  await panel(page).getByRole("button", { name: "Is there a payment plan?" }).click();
  await box.fill("x".repeat(900));
  await expect(box).toHaveValue("x".repeat(500));
  await box.press("Enter");
  await expect(panel(page).locator(".chatMsg.visitor")).toHaveCount(5);
  await expect(panel(page).locator(".chatMsg.helper")).toHaveCount(5);
  await expect(panel(page).locator(".chatThinking")).toHaveCount(0);
  const overflow = await panel(page).locator(".chatLog").evaluate((element) => element.scrollWidth - element.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);

  // The talk is still there after closing, and on the next page.
  await panel(page).getByRole("button", { name: "Close chat" }).click();
  await page.locator("footer").getByRole("link", { name: "Services", exact: true }).click();
  await expect(page).toHaveURL(/\/services\/$/);
  await launcher(page).click();
  await expect(panel(page).locator(".chatMsg")).toHaveCount(10);
});

test("the open chat passes the accessibility checks", async ({ page }, info) => {
  test.skip(!["desktop-chrome", "iphone-14-pro-max"].includes(info.project.name), "one desktop and one phone");
  for (const theme of ["dark", "light"]) {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript((value) => localStorage.setItem("mtm-sky", value), theme);
    await start(page);
    await panel(page).getByRole("button", { name: "Is there a payment plan?" }).click();
    await panel(page).getByRole("textbox", { name: "Your message" }).fill("Hello");
    await panel(page).getByRole("button", { name: "Send message" }).click();
    await expect(panel(page).locator(".chatMsg.helper")).toHaveCount(2);
    const { violations } = await new AxeBuilder({ page }).include(".chat").withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
    expect(violations.map((item) => `${item.id} ${item.nodes[0]?.target}`)).toEqual([]);
  }
});

test("opens nothing by itself", async ({ page }) => {
  const opened = await watchOpens(page);
  await start(page);
  await panel(page).getByRole("button", { name: "Is there a payment plan?" }).click();
  await expect(panel(page).locator(".chatMsg.helper")).toBeVisible();
  expect(await opened()).toEqual([]);
});
