import { expect, isCompact, open, PAGES, test, walkDown } from "./fixtures";

for (const path of PAGES) {
  test.describe(path, () => {
    test("loads with one heading, a description and its own address", async ({ page }) => {
      const response = await open(page, path);
      expect(response?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{50,160}/);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`${path}$`));
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/og\/[\w-]+\.jpg$/);
      expect((await page.title()).length).toBeLessThanOrEqual(60);
      const data = await page.$$eval('script[type="application/ld+json"]', (scripts) => scripts.map((script) => JSON.parse(script.textContent!)));
      expect(data.length).toBeGreaterThan(0);
    });

    test("never scrolls sideways or cuts off text", async ({ page }) => {
      await open(page, path);
      await walkDown(page);
      const result = await page.evaluate(() => {
        const width = document.documentElement.clientWidth;
        const clipped: string[] = [];
        // Rows that are meant to scroll sideways, and decoration, are left out.
        const skip = '[aria-hidden="true"], .marquee, .visually-hidden, .trap, .skipLink, .alMonths, .csScreens, .arCode pre';
        for (const element of document.querySelectorAll<HTMLElement>(".site *")) {
          if (element.closest(skip)) continue;
          const hasText = [...element.childNodes].some((node) => node.nodeType === 3 && node.textContent?.trim());
          if (!hasText) continue;
          const box = element.getBoundingClientRect();
          const describe = `${element.tagName}.${element.getAttribute("class")} "${element.textContent?.trim().slice(0, 30)}"`;
          if (box.width > 0 && (box.right > width + 1 || box.left < -1)) clipped.push(describe);
          else if (element.scrollWidth > element.clientWidth + 2 && getComputedStyle(element).overflowX === "hidden") clipped.push(describe);
        }
        return { overflow: document.documentElement.scrollWidth - width, clipped };
      });
      expect(result.overflow, "sideways scroll in pixels").toBeLessThanOrEqual(0);
      expect(result.clipped, "text outside the screen").toEqual([]);
    });

    test("has controls big enough to tap and inputs that do not zoom iPhones", async ({ page }) => {
      test.skip(!isCompact(page), "touch sizes matter on phones and tablets");
      await open(page, path);
      await walkDown(page);
      const problems = await page.evaluate(() => {
        const out: string[] = [];
        for (const element of document.querySelectorAll<HTMLElement>("a[href], button, input, textarea, summary")) {
          if (element.closest('[aria-hidden="true"], .trap, .skipLink, .visually-hidden')) continue;
          const box = element.getBoundingClientRect();
          const style = getComputedStyle(element);
          if (box.width === 0 || style.visibility === "hidden" || style.opacity === "0") continue;
          const toggle = element.matches('input[type="checkbox"], input[type="color"]');
          // A link inside a sentence follows the text; everything else needs 40 pixels.
          const inline = style.display.startsWith("inline") && element.matches("p a, .consent a");
          if (!toggle && !inline && (box.height < 40 || box.width < 40)) {
            out.push(`${element.tagName}.${element.getAttribute("class")} ${Math.round(box.width)}x${Math.round(box.height)}`);
          }
          if (element.matches('input:not([type="checkbox"]):not([type="color"]), textarea') && parseFloat(style.fontSize) < 16) {
            out.push(`small text in ${element.tagName}.${element.getAttribute("class")}`);
          }
        }
        return out;
      });
      expect(problems).toEqual([]);
    });
  });
}

test("no text is cut off at any width from 320 to 1920 pixels", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop-chrome", "once is enough");
  test.setTimeout(240_000);
  // Without the loading screen and entrances, so 110 page views stay quick.
  await page.emulateMedia({ reducedMotion: "reduce" });
  const failures: string[] = [];
  for (const width of [320, 360, 390, 412, 430, 600, 768, 961, 1100, 1280, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of PAGES) {
      await open(page, path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (overflow > 0) failures.push(`${path} at ${width}: ${overflow}px sideways`);
    }
  }
  expect(failures).toEqual([]);
});

test("every link on the site leads somewhere", async ({ page, request, baseURL }, info) => {
  test.skip(info.project.name !== "desktop-chrome", "once is enough");
  test.setTimeout(120_000);
  const links = new Set<string>();
  for (const path of PAGES) {
    await open(page, path);
    const found = await page.$$eval("a[href]", (anchors) => anchors.map((anchor) => anchor.getAttribute("href")!));
    for (const href of found) {
      const url = new URL(href, `${baseURL}${path}`);
      if (url.origin === new URL(baseURL!).origin) links.add(url.pathname + url.hash);
    }
  }
  expect(links.size).toBeGreaterThan(20);
  for (const link of links) {
    const [path, hash] = link.split("#");
    const response = await request.get(path);
    expect(response.status(), link).toBe(200);
    if (hash && hash !== "top") expect(await response.text(), link).toContain(`id="${hash}"`);
  }
});

test("serves the files search engines and phones ask for", async ({ request }, info) => {
  test.skip(info.project.name !== "desktop-chrome", "once is enough");
  for (const [file, type] of [
    ["/robots.txt", "text/plain"],
    ["/sitemap.xml", "xml"],
    ["/blog/feed.xml", "rss"],
    ["/manifest.webmanifest", "manifest"],
    ["/og/home.jpg", "image/jpeg"],
    ["/icon.svg", "svg"],
    ["/favicon.ico", "icon"],
    ["/apple-icon.png", "image/png"],
    ["/icons/icon-192.png", "image/png"],
    ["/icons/icon-maskable-512.png", "image/png"],
  ]) {
    const response = await request.get(file);
    expect(response.status(), file).toBe(200);
    expect(response.headers()["content-type"], file).toContain(type);
  }
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  for (const icon of manifest.icons) expect((await request.get(icon.src)).status(), icon.src).toBe(200);
});

test("adds the final slash to a page address", async ({ request }, info) => {
  test.skip(info.project.name !== "desktop-chrome", "once is enough");
  const response = await request.get("/about?x=1", { maxRedirects: 0 });
  expect(response.status()).toBe(308);
  expect(response.headers().location).toBe("/about/?x=1");
});

test("shows its own 404 page", async ({ page, errors }) => {
  const response = await page.goto("/nothing-here/");
  expect(response?.status()).toBe(404);
  await expect(page.locator("h1")).toContainText("part of the sky");
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
  await expect(page.getByRole("navigation", { name: "Other places" }).getByRole("link")).toHaveText(["About", "Work", "Services", "Free design", "Blog", "FAQ", "Contact"]);
  // The browser logs the expected 404 itself.
  errors.splice(0, errors.length, ...errors.filter((text) => !text.includes("404")));
});
