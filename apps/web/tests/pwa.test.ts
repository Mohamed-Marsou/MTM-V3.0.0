/** The installable app and the copy it keeps for offline visits. */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import manifest from "@/app/manifest";
import { addressOf, buildWorker, IOS_SCREENS, isSavedAhead, OFFLINE_PATH, startupImages, WORKER_PATH } from "@/lib/pwa";

const web = join(__dirname, "..");
const read = (...path: string[]) => readFileSync(join(web, ...path), "utf8");

describe("the manifest", () => {
  const app = manifest();

  it("describes an app that opens on its own", () => {
    expect(app).toMatchObject({ id: "/", start_url: "/", scope: "/", display: "standalone", short_name: "MTM" });
  });

  it("offers the icons phones need, each of them present", () => {
    expect(app.icons?.map((icon) => `${icon.sizes} ${icon.purpose ?? "any"}`)).toEqual(["192x192 any", "512x512 any", "512x512 maskable"]);
    for (const icon of app.icons!) expect(existsSync(join(web, "public", icon.src)), icon.src).toBe(true);
  });

  it("points its shortcuts at real pages", () => {
    for (const shortcut of app.shortcuts!) {
      expect(existsSync(join(web, "src", "app", shortcut.url.replaceAll("/", ""), "page.tsx")), shortcut.url).toBe(true);
    }
  });
});

describe("iPhone and iPad", () => {
  const images = startupImages();

  it("have a launch picture for every screen, upright and sideways", () => {
    expect(images).toHaveLength(IOS_SCREENS.length * 2);
    expect(new Set(images.map((image) => image.media)).size).toBe(images.length);
    expect(new Set(images.map((image) => image.url)).size).toBe(images.length);
  });

  it("find each picture in the size it promises, and small", () => {
    for (const { url, width, height } of images) {
      const data = readFileSync(join(web, "public", url));
      // A PNG states its width and height right after its signature.
      expect([data.readUInt32BE(16), data.readUInt32BE(20)], url).toEqual([width, height]);
      expect(data.length, url).toBeLessThan(100 * 1024);
    }
  });

  it("have no picture left over", () => {
    expect(readdirSync(join(web, "public", "splash")).sort()).toEqual(images.map((image) => image.url.split("/").pop()).sort());
  });

  it("do not download them ahead of time", () => {
    for (const { url } of images) expect(isSavedAhead(url), url).toBe(false);
  });
});

describe("the offline copy", () => {
  it("names files the way a browser asks for them", () => {
    expect(addressOf("index.html")).toBe("/");
    expect(addressOf("work\\deverda\\index.html")).toBe("/work/deverda/");
    expect(addressOf("blog/a-post/__next.blog.$d$slug.__PAGE__.txt")).toBe("/blog/a-post/__next.blog.$d$slug.__PAGE__.txt");
  });

  it("saves pages, page data, code, typefaces and icons", () => {
    const wanted = [
      "/",
      "/about/",
      "/index.txt",
      "/about/__next._tree.txt",
      "/_next/static/chunks/a.js",
      "/_next/static/chunks/a.css",
      "/_next/static/media/a.woff2",
      "/manifest.webmanifest",
      "/icons/icon-192.png",
    ];
    for (const address of wanted) expect(isSavedAhead(address), address).toBe(true);
  });

  it("leaves pictures, error pages and repeats for later", () => {
    const left = [
      "/work/deverda/desktop-home-640.webp",
      "/og/home.webp",
      "/404.html",
      "/404/",
      "/_not-found/",
      "/_not-found/index.txt",
      "/about/__next._full.txt",
      "/robots.txt",
      "/sitemap.xml",
      WORKER_PATH,
      OFFLINE_PATH,
    ];
    for (const address of left) expect(isSavedAhead(address), address).toBe(false);
  });

  const template = read("scripts", "worker.template.js");
  const worker = buildWorker(template, "abc123", ["/b/", "/a/"]);

  it("writes a worker that is valid JavaScript with nothing left to fill in", () => {
    expect(() => new Function(worker)).not.toThrow();
    expect(worker).not.toMatch(/__(VERSION|OFFLINE|FILES)__/);
    expect(worker).toContain('const VERSION = "abc123";');
    expect(worker).toContain('const FILES = ["/a/","/b/"];');
  });

  it("refuses a template that lost a value", () => {
    expect(() => buildWorker("const a = 1;", "v", [])).toThrow(/__VERSION__/);
  });

  it("answers only for this site, and never for sent forms", () => {
    const listeners: Record<string, (event: unknown) => void> = {};
    const self = {
      location: { origin: "https://mtm.test" },
      addEventListener: (name: string, listener: (event: unknown) => void) => (listeners[name] = listener),
    };
    // A request nobody answers goes to the network untouched.
    const answered = (address: string, method = "GET", headers: Record<string, string> = {}) => {
      let taken = false;
      const unsettled = new Promise<never>(() => {});
      new Function("self", "caches", "fetch", worker)(self, { match: () => unsettled }, () => unsettled);
      const request = { url: address, method, mode: "cors", headers: new Headers(headers) };
      listeners.fetch({ request, respondWith: () => (taken = true), waitUntil: () => {} });
      return taken;
    };
    expect(answered("https://mtm.test/about/")).toBe(true);
    expect(answered("https://mtm.test/about/", "HEAD")).toBe(true);
    expect(answered("https://mtm.test/contact", "POST")).toBe(false);
    expect(answered("https://formsubmit.co/ajax/someone")).toBe(false);
    expect(answered("https://mtm.test/film.mp4", "GET", { range: "bytes=0-" })).toBe(false);
    expect(answered("https://mtm.test/sw.js")).toBe(false);
  });

  it("waits its turn instead of taking over open pages", () => {
    expect(worker).not.toContain("skipWaiting");
  });

  it("has its offline page", () => {
    const page = read("public", OFFLINE_PATH);
    expect(page).toContain('<meta charset="utf-8">');
    expect(page).toContain('content="noindex"');
  });

  it("is always checked for a newer version", () => {
    const config = JSON.parse(read("..", "..", "vercel.json")) as { headers: { source: string; headers: { key: string; value: string }[] }[] };
    expect(config.headers.find((rule) => rule.source === WORKER_PATH)?.headers).toEqual([
      { key: "Cache-Control", value: "public, max-age=0, must-revalidate" },
    ]);
  });

  it("is built by both the build and the release", () => {
    const { scripts } = JSON.parse(read("package.json")) as { scripts: Record<string, string> };
    for (const name of ["postbuild", "release"]) {
      expect(scripts[name].indexOf("make-worker.mts"), name).toBeGreaterThan(scripts[name].indexOf("secure-export.mts"));
    }
  });
});
