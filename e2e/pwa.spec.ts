/**
 * The installable app on every screen: the manifest, the saved copy and visits
 * without a connection.
 */
import { spawn, type ChildProcess } from "node:child_process";
import { expect, open, PAGES, ready, test } from "./fixtures";

test.use({ serviceWorkers: "allow" });
// One server per test, switched off to take the connection away for real.
test.describe.configure({ mode: "serial" });

const PORT = Number(process.env.E2E_PWA_PORT ?? 4391);

async function serve(port: number): Promise<ChildProcess> {
  const server = spawn(process.execPath, ["--experimental-strip-types", "--no-warnings=ExperimentalWarning", "apps/web/scripts/serve-out.mts"], {
    env: { ...process.env, PORT: String(port) },
    stdio: "ignore",
  });
  await expect.poll(() => fetch(`http://localhost:${port}/`).then((answer) => answer.status, () => 0)).toBe(200);
  return server;
}

async function stop(server: ChildProcess) {
  if (server.exitCode !== null || server.signalCode !== null) return;
  const ended = new Promise((resolve) => server.once("exit", resolve));
  server.kill();
  await ended;
}

test("the site can be installed", async ({ page, request, browserName }) => {
  await open(page, "/");
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest.display).toBe("standalone");
  for (const icon of manifest.icons) expect((await request.get(icon.src)).status(), icon.src).toBe(200);
  const worker = await page.evaluate(async () => (await navigator.serviceWorker.ready).active?.scriptURL);
  expect(worker).toMatch(/\/sw\.js$/);
  // Only Chrome can be asked the next question.
  if (browserName !== "chromium") return;
  // The browser's own verdict on whether it would offer to install the site.
  const session = await page.context().newCDPSession(page);
  const { installabilityErrors } = (await session.send("Page.getInstallabilityErrors")) as { installabilityErrors: { errorId: string }[] };
  // A test window is a private one, which never offers to install.
  expect(installabilityErrors.map((error) => error.errorId).filter((id) => id !== "in-incognito")).toEqual([]);
});

/** Real screens, since the test devices do not all report one an iPhone or iPad has. */
const APPLE_SCREENS = [
  { name: "iPhone 16 upright", width: 393, height: 852, ratio: 3 },
  { name: "iPhone 16 Pro Max upright", width: 440, height: 956, ratio: 3 },
  { name: "iPad 11th generation upright", width: 820, height: 1180, ratio: 2 },
  { name: "iPad 11th generation sideways", width: 1180, height: 820, ratio: 2 },
  { name: "iPad Pro 13 sideways", width: 1376, height: 1032, ratio: 2 },
];

test("iPhone and iPad get an icon, a name and one launch picture", async ({ browser, browserName, request }, info) => {
  test.skip(browserName !== "webkit" || info.project.name !== "desktop-safari", "once, in Apple's engine");
  for (const screen of APPLE_SCREENS) {
    const size = { width: screen.width, height: screen.height };
    // iOS reports the upright size however the device is held.
    const upright = { width: Math.min(size.width, size.height), height: Math.max(size.width, size.height) };
    const context = await browser.newContext({ viewport: size, screen: upright, deviceScaleFactor: screen.ratio, baseURL: info.project.use.baseURL });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator('meta[name="apple-mobile-web-app-capable"]')).toHaveAttribute("content", "yes");
    await expect(page.locator('meta[name="apple-mobile-web-app-title"]')).toHaveAttribute("content", "MTM");
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveCount(1);
    const matching = await page.$$eval('link[rel="apple-touch-startup-image"]', (links) =>
      links.filter((link) => matchMedia(link.getAttribute("media")!).matches).map((link) => link.getAttribute("href")!),
    );
    expect(matching, screen.name).toEqual([`/splash/${size.width * screen.ratio}x${size.height * screen.ratio}.png`]);
    expect((await request.get(matching[0])).status(), screen.name).toBe(200);
    await context.close();
  }
});

test("after one visit, every page opens without a connection", async ({ page, errors }, info) => {
  test.slow();
  const port = PORT + info.workerIndex;
  const address = (path: string) => `http://localhost:${port}${path}`;
  const server = await serve(port);
  try {
    await open(page, address("/"));
    // Ready once the whole copy is saved and the worker is looking after the page.
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
      if (!navigator.serviceWorker.controller) {
        await new Promise((resolve) => navigator.serviceWorker.addEventListener("controllerchange", resolve, { once: true }));
      }
    });
    await stop(server);
    // Pictures never seen before are the one thing allowed to be missing.
    const missing: string[] = [];
    page.on("requestfailed", (request) => {
      // Chrome and Safari word a request cut off by the next page differently.
      const cutOff = /abort|cancel/i.test(request.failure()?.errorText ?? "");
      if (!cutOff && request.resourceType() !== "image") missing.push(`${request.method()} ${request.url()} ${request.failure()?.errorText}`);
    });

    for (const path of PAGES) {
      const response = await page.goto(address(path));
      expect(response?.status(), path).toBe(200);
      await ready(page);
      await expect(page.locator("h1"), path).toBeVisible();
    }
    // Queries and a missing final slash reach the same saved page.
    await open(page, address("/contact/?needs=seo"));
    await expect(page.locator(".letter")).toBeVisible();
    await open(page, address("/about"));
    await expect(page.locator("h1")).toBeVisible();

    // Moving inside the app works too, without loading a new document.
    await open(page, address("/"));
    await page.evaluate(() => Object.assign(window, { sameDocument: true }));
    await page.locator("footer").getByRole("link", { name: "Work", exact: true }).click();
    await expect(page).toHaveURL(address("/work/"));
    await expect(page.locator("h1")).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { sameDocument?: boolean }).sameDocument)).toBe(true);

    // An address that was never saved explains itself.
    await page.goto(address("/never-saved/"));
    await expect(page.getByRole("heading", { name: "You are offline." })).toBeVisible();
    await expect(page.getByRole("link", { name: "Try again" })).toBeVisible();

    expect(missing).toEqual([]);
    // What is left in the console is those pictures.
    errors.splice(0, errors.length, ...errors.filter((error) => !error.startsWith("Failed to load resource")));
  } finally {
    await stop(server);
  }
});
