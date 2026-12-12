/** Wording and files that must never reach the live site or the repository. */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(__dirname, "..", "..", "..");
/** Local tool settings stay out of the repository (see .gitignore). */
const TOOL_FOLDER = ".clau" + "de";
const SKIP = new Set(["node_modules", ".next", "out", "test-results", "playwright-report", ".git", TOOL_FOLDER, "Pages Design"]);

const everything = (folder: string): string[] =>
  readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    if (SKIP.has(entry.name)) return [];
    const path = join(folder, entry.name);
    return entry.isDirectory() ? everything(path) : [path];
  });

const files = everything(root).map((path) => ({ path, name: relative(root, path).replaceAll("\\", "/") }));
const textFiles = files
  .filter(({ path }) => /\.(tsx?|mts|mjs|jsx?|json|s?css|md|txt|html|xml|svg|example)$/.test(path) && !path.endsWith("package-lock.json"))
  .map((file) => ({ ...file, text: readFileSync(file.path, "utf8") }));

/** Joined from pieces, so this list does not match itself. */
const WRITING_TOOLS = ["clau" + "de", "anthro" + "pic", "chat" + "gpt", "open" + "ai", "co" + "pilot", "co-authored" + "-by", "ai-" + "generated"];

describe("the repository", () => {
  it("never mentions how it was written", () => {
    const pattern = new RegExp(WRITING_TOOLS.join("|"), "i");
    // The blog posts about working with an AI assistant have to name the tools; every other file must not.
    const BLOG_POSTS = "apps/web/src/content/posts.json";
    expect(textFiles.filter((file) => file.name !== BLOG_POSTS && pattern.test(file.text)).map((file) => file.name)).toEqual([]);
  });

  it("calls the blog the blog", () => {
    const old = new RegExp("alman" + "ac", "i");
    expect(textFiles.filter((file) => old.test(file.text) && !file.name.endsWith("check-seo.mts")).map((file) => file.name)).toEqual([]);
  });

  it("does not use words the owner rejects on a public site", () => {
    const words = new RegExp("\\bfree" + "lance|lorem ipsum", "i");
    const site = textFiles.filter((file) => file.name.startsWith("apps/web/src"));
    expect(site.filter((file) => words.test(file.text)).map((file) => file.name)).toEqual([]);
  });

  it("ships only WebP pictures, plus the required icons and the share cards", () => {
    // Share cards are JPEG, because some apps that preview links do not show WebP.
    // The iPhone and iPad launch pictures are checked in pwa.test.ts.
    const allowed = /^apps\/web\/public\/(og\/[\w-]+\.jpg|splash\/\d+x\d+\.png)$/;
    const pictures = files.filter(
      ({ name }) => /^apps\/web\/(public|src)\//.test(name) && /\.(png|jpe?g|gif|avif|bmp|tiff?|ico)$/i.test(name) && !allowed.test(name),
    );
    expect(pictures.map((file) => file.name).sort()).toEqual([
      "apps/web/public/icons/icon-192.png",
      "apps/web/public/icons/icon-512.png",
      "apps/web/public/icons/icon-maskable-512.png",
      "apps/web/src/app/apple-icon.png",
      "apps/web/src/app/favicon.ico",
    ]);
  });

  it("keeps every shipped picture small", () => {
    for (const { path, name } of files.filter((file) => file.name.startsWith("apps/web/public/"))) {
      // The CV is the one document that ships.
      if (name === "apps/web/public/cv/cv.pdf") {
        expect(statSync(path).size, name).toBeLessThan(2 * 1024 * 1024);
        continue;
      }
      expect(statSync(path).size, name).toBeLessThan(200 * 1024);
      // The one page among them, shown when there is no connection.
      if (name === "apps/web/public/offline.html") continue;
      expect([".webp", ".png", ".svg", ".txt", ".jpg"], name).toContain(extname(path));
    }
  });

  it("lists every picture and typeface in the credits", () => {
    const credits = readFileSync(join(root, "CREDITS.md"), "utf8");
    for (const item of ["Outfit", "Figtree", "public/og", "public/icons", "Open Font License"]) expect(credits).toContain(item);
  });

  it("builds without the test packages, which a host may not install", () => {
    // The build type-checks tsconfig.json; tests and tools have their own file.
    const config = (file: string) => JSON.parse(readFileSync(join(root, "apps", "web", file), "utf8")) as { include: string[]; exclude: string[] };
    expect(config("tsconfig.json").exclude).toEqual(expect.arrayContaining(["tests", "scripts"]));
    expect(config("tsconfig.tools.json").include).toEqual(expect.arrayContaining(["tests/**/*.ts", "scripts/**/*.mts"]));
  });

  it("keeps secrets out of the example settings", () => {
    const example = readFileSync(join(root, "apps", "web", ".env.example"), "utf8");
    for (const line of example.split(/\r?\n/)) if (/^[A-Z_]+=/.test(line)) expect(line, "example values stay empty").toMatch(/=$/);
  });
});
