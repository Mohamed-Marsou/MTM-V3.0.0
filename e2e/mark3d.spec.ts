/** The 3D mark in the middle of the home page eclipse. */
import type { Page } from "@playwright/test";
import { expect, open, solidMark, test } from "./fixtures";

const HOME = { x: 0.618, y: 0.618 };

const read = async (page: Page, key: "sun" | "turn") => {
  const value = await page.locator(".markCanvas").getAttribute(`data-${key}`);
  const [x, y] = (value ?? "0,0").split(",").map(Number);
  return { x, y };
};

const distance = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

async function arrive(page: Page) {
  await open(page, "/");
  await solidMark(page);
  // The hero's own entrance moves the moon into place first.
  await page.waitForTimeout(2600);
}

const centre = async (page: Page, selector: string) => {
  const box = (await page.locator(selector).boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, width: box.width };
};

test("replaces the flat logo and floats", async ({ page }) => {
  await arrive(page);
  await expect(page.locator(".monogram .heroLogo")).toHaveCSS("opacity", "0");
  await expect(page.locator(".markCanvas")).toHaveCSS("opacity", "1");
  const before = await read(page, "turn");
  await page.waitForTimeout(900);
  expect(distance(await read(page, "turn"), before)).toBeGreaterThan(0.01);
  // It really draws: the middle of the ring's left side is coloured.
  const lit = await page.evaluate(
    () =>
      new Promise<number>((resolve) =>
        requestAnimationFrame(() => {
          const canvas = document.querySelector<HTMLCanvasElement>(".markCanvas")!;
          const copy = document.createElement("canvas");
          copy.width = canvas.width;
          copy.height = canvas.height;
          const context = copy.getContext("2d")!;
          context.drawImage(canvas, 0, 0);
          resolve(context.getImageData(Math.round(canvas.width * 0.24), Math.round(canvas.height * 0.52), 1, 1).data[3]);
        }),
      ),
  );
  expect(lit).toBeGreaterThan(200);
});

test("the sun can be dragged with a mouse, floats there, then goes home", async ({ page, hasTouch }) => {
  test.skip(!!hasTouch, "mouse");
  await arrive(page);
  const canvas = await centre(page, ".markCanvas");
  const handle = await centre(page, ".sunHandle");
  expect(distance(await read(page, "sun"), HOME)).toBeLessThan(0.02);

  await page.mouse.move(handle.x, handle.y);
  await expect(page.locator("html")).toHaveAttribute("data-cursor", "drag");
  await page.mouse.down();
  await page.mouse.move(canvas.x - canvas.width * 0.27, canvas.y + canvas.width * 0.16, { steps: 16 });
  await page.waitForTimeout(500);
  const dragged = await read(page, "sun");
  expect(dragged.x).toBeLessThan(-0.4);
  expect(dragged.y).toBeLessThan(-0.2);
  await page.mouse.up();
  await page.mouse.move(5, 300);
  await page.waitForTimeout(1500);
  expect(distance(await read(page, "sun"), HOME)).toBeGreaterThan(0.6);
  // Moving it never opens the name card.
  await expect(page.getByRole("tooltip")).toBeHidden();
  // Where there is no graphics card to draw with, the glide home takes longer.
  await expect.poll(async () => distance(await read(page, "sun"), HOME), { timeout: 20_000 }).toBeLessThan(0.03);
});

test("a finger can drag the sun without scrolling the page", async ({ page, hasTouch, browserName }) => {
  test.skip(!hasTouch || browserName !== "chromium", "real touch input is simulated in Chrome");
  await arrive(page);
  const canvas = await centre(page, ".markCanvas");
  const handle = await centre(page, ".sunHandle");
  const session = await page.context().newCDPSession(page);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", x: number, y: number) =>
    session.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  await touch("touchStart", handle.x, handle.y);
  const target = { x: canvas.x - canvas.width * 0.2, y: canvas.y + canvas.width * 0.22 };
  for (let step = 1; step <= 12; step++) {
    await touch("touchMove", handle.x + ((target.x - handle.x) * step) / 12, handle.y + ((target.y - handle.y) * step) / 12);
    await page.waitForTimeout(16);
  }
  await page.waitForTimeout(300);
  expect((await read(page, "sun")).y).toBeLessThan(-0.2);
  await touch("touchEnd", target.x, target.y);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test("a finger swiping down over the mark still scrolls the page", async ({ page, hasTouch, browserName }) => {
  test.skip(!hasTouch || browserName !== "chromium", "real touch input is simulated in Chrome");
  await arrive(page);
  const mark = await centre(page, ".monogram");
  const session = await page.context().newCDPSession(page);
  const x = Math.round(mark.x);
  const y = Math.round(mark.y + mark.width * 0.3);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", at: number) =>
    session.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y: at }] });
  await touch("touchStart", y);
  for (let step = 1; step <= 15; step++) {
    await touch("touchMove", y - step * 16);
    await page.waitForTimeout(16);
  }
  await touch("touchEnd", y - 240);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(120);
});

test("dragging the ring turns it in 3D", async ({ page, hasTouch }) => {
  test.skip(!!hasTouch, "mouse");
  await arrive(page);
  const mark = await centre(page, ".monogram");
  await page.mouse.move(mark.x - mark.width * 0.25, mark.y + mark.width * 0.2);
  await page.mouse.down();
  const before = (await read(page, "turn")).x;
  await page.mouse.move(mark.x + mark.width * 0.3, mark.y + mark.width * 0.2, { steps: 12 });
  await page.waitForTimeout(100);
  const dragged = (await read(page, "turn")).x;
  expect(dragged - before).toBeGreaterThan(0.6);
  await page.mouse.up();
  // The release is not a click on the name.
  await expect(page.getByRole("tooltip")).toBeHidden();
  // It swings back to its resting angle.
  await page.mouse.move(mark.x, mark.y - mark.width * 2);
  await expect.poll(async () => (await read(page, "turn")).x, { timeout: 6000 }).toBeLessThan(dragged - 0.5);
});

test("the sun moves with the arrow keys and Home sends it back", async ({ page, hasTouch }) => {
  test.skip(!!hasTouch, "keyboard users");
  await arrive(page);
  const handle = page.getByRole("button", { name: /Move the sun/ });
  await handle.focus();
  for (let press = 0; press < 5; press++) await page.keyboard.press("ArrowLeft");
  await expect.poll(async () => (await read(page, "sun")).x).toBeLessThan(0.1);
  await page.keyboard.press("Home");
  await expect.poll(async () => distance(await read(page, "sun"), HOME)).toBeLessThan(0.03);
});

test("with reduced motion it rests still but can be moved", async ({ page, hasTouch }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "/");
  await solidMark(page);
  await page.waitForTimeout(500);
  const before = await read(page, "turn");
  await page.waitForTimeout(800);
  expect(await read(page, "turn")).toEqual(before);
  if (hasTouch) return;
  await page.getByRole("button", { name: /Move the sun/ }).focus();
  await page.keyboard.press("ArrowDown");
  await expect.poll(async () => (await read(page, "sun")).y).toBeLessThan(HOME.y);
});

test("without 3D support the flat logo stays and still opens the name", async ({ page, hasTouch }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      return kind.startsWith("webgl") ? null : original.call(this, kind as "2d", ...(rest as []));
    } as typeof original;
  });
  await open(page, "/");
  await page.waitForTimeout(3200);
  await expect(page.locator(".markArea")).not.toHaveClass(/solid/);
  await expect(page.locator(".monogram .heroLogo")).toHaveCSS("opacity", "1");
  await expect(page.locator(".sunHandle")).toBeHidden();
  const mark = page.getByRole("button", { name: "MTM, show full name" });
  if (hasTouch) await mark.tap();
  else await mark.hover();
  await expect(page.getByRole("tooltip")).toBeVisible({ timeout: 3500 });
});

test("comes back after the graphics card resets", async ({ page }, info) => {
  test.skip(!["desktop-chrome", "android"].includes(info.project.name), "Chrome");
  await arrive(page);
  await page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>(".markCanvas")!;
    const lose = canvas.getContext("webgl")!.getExtension("WEBGL_lose_context")!;
    (window as unknown as { lose: typeof lose }).lose = lose;
    lose.loseContext();
  });
  await expect(page.locator(".markArea")).not.toHaveClass(/solid/);
  await page.evaluate(() => (window as unknown as { lose: { restoreContext(): void } }).lose.restoreContext());
  await solidMark(page);
});

test("the 3D code is loaded only on the home page, after it is ready", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop-chrome", "once is enough");
  const scripts: string[] = [];
  page.on("response", (response) => {
    if (response.url().endsWith(".js")) scripts.push(response.url());
  });
  await open(page, "/about/");
  await page.waitForTimeout(800);
  const about = await Promise.all(scripts.map(async (url) => (await page.request.get(url)).text()));
  expect(about.some((text) => text.includes("gl_FragColor"))).toBe(false);
});
