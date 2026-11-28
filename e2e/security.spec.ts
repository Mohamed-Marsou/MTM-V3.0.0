/** The live headers and the script policy, served by the preview as Vercel serves them. */
import { expect, open, PAGES, ready, test } from "./fixtures";

test.beforeEach(({}, info) => {
  test.skip(!["desktop-chrome", "desktop-safari"].includes(info.project.name), "one of each engine");
});

test("every page sends the security headers", async ({ request }) => {
  for (const path of [...PAGES, "/nothing-here/"]) {
    const headers = (await request.get(path)).headers();
    expect(headers["content-security-policy"], path).toContain("frame-ancestors 'none'");
    expect(headers["content-security-policy"], path).toContain("object-src 'none'");
    expect(headers["x-content-type-options"], path).toBe("nosniff");
    expect(headers["x-frame-options"], path).toBe("DENY");
    expect(headers["referrer-policy"], path).toBe("strict-origin-when-cross-origin");
    expect(headers["permissions-policy"], path).toContain("camera=()");
    expect(headers["cross-origin-opener-policy"], path).toBe("same-origin");
  }
});

test("no page asks anything of another site or breaks its own policy", async ({ page }) => {
  // Every page, each with its loading screen.
  test.slow();
  const outside: string[] = [];
  const violations: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).hostname !== "localhost") outside.push(request.url());
  });
  await page.exposeFunction("violated", (text: string) => violations.push(text));
  await page.addInitScript(() =>
    document.addEventListener("securitypolicyviolation", (event) =>
      (window as unknown as { violated(text: string): void }).violated(`${event.violatedDirective} ${event.blockedURI}`),
    ),
  );
  for (const path of PAGES) {
    await open(page, path);
    await page.waitForTimeout(200);
  }
  // Moving between pages inside the app, and switching sky, stay within the policy too.
  await open(page, "/");
  for (const name of ["About", "Work", "Services", "Blog", "Contact"]) {
    await page.locator("footer").getByRole("link", { name, exact: true }).click();
    // The contact page is reached behind a letter; wait for it to open.
    await expect(page.locator(".unzip")).toHaveCount(0, { timeout: 15_000 });
    await ready(page);
    await page.waitForTimeout(200);
  }
  await page.getByRole("button", { name: /Switch to light mode/ }).click();
  expect(violations).toEqual([]);
  expect(outside).toEqual([]);
});

test("a script added to the page is refused", async ({ page, errors }) => {
  await open(page, "/");
  const ran = await page.evaluate(async () => {
    const script = document.createElement("script");
    script.textContent = "window.injected = true";
    document.body.append(script);
    const image = document.createElement("img");
    image.setAttribute("onerror", "window.injected = true");
    image.src = "/missing.png";
    document.body.append(image);
    await new Promise((resolve) => setTimeout(resolve, 500));
    return (window as unknown as { injected?: boolean }).injected === true;
  });
  expect(ran).toBe(false);
  // The browser reports the refusals, as it should.
  expect(errors.some((error) => /Content Security Policy|Refused/i.test(error))).toBe(true);
  errors.splice(0);
});

test("hidden files are not served", async ({ request }) => {
  for (const path of ["/.env", "/.htaccess", "/.git/config", "/%2e%2e/package.json", "/..%2fvercel.json"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test("links that open a new tab cannot reach back", async ({ page }) => {
  for (const path of PAGES) {
    await open(page, path);
    const bad = await page.$$eval("a[target='_blank']", (links) => links.filter((link) => !/noopener/.test(link.getAttribute("rel") ?? "")).length);
    expect(bad, path).toBe(0);
  }
});

test("addresses with code in them change nothing", async ({ page }) => {
  await page.addInitScript(() => ((window as unknown as { alerts: number }).alerts = 0));
  page.on("dialog", () => {
    throw new Error("a dialog opened");
  });
  await open(page, `/contact/?needs=${encodeURIComponent('<img src=x onerror=alert(1)>,seo')}`);
  await expect(page.locator(".letter")).toContainText("SEO and speed");
  await expect(page.locator(".letter")).not.toContainText("onerror");
  await open(page, `/work/#${encodeURIComponent('project-"><script>alert(1)</script>')}`);
  await expect(page.locator("h1")).toBeVisible();
});
