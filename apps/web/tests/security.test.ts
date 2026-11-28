/** Checks on the source and the hosting settings that protect visitors. */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { inlineScripts, policy, withPolicy } from "@/lib/csp";
import { loaderScript } from "@/lib/loader";
import { prefsScript } from "@/lib/prefs";
import { securityTxt } from "@/lib/security-txt";
import { jsonLdText } from "@/lib/seo";
import { themeScript } from "@/lib/theme";

const root = join(__dirname, "..", "..", "..");
const sources = (folder: string): string[] =>
  readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    if (["node_modules", ".next", "out"].includes(entry.name)) return [];
    const path = join(folder, entry.name);
    return entry.isDirectory() ? sources(path) : /\.(tsx?|mts|json)$/.test(entry.name) ? [path] : [];
  });

const files = [...sources(join(root, "apps", "web", "src")), ...sources(join(root, "packages", "shared", "src"))].map((path) => ({
  name: relative(root, path).replaceAll("\\", "/"),
  text: readFileSync(path, "utf8"),
}));

describe("source", () => {
  it.each([
    ["eval", /\beval\s*\(/],
    ["new Function", /new\s+Function\s*\(/],
    ["innerHTML writes", /\.(inner|outer)HTML\s*=|insertAdjacentHTML/],
    ["document.write", /document\.write/],
    ["javascript: links", /href\s*=\s*["'{`]\s*javascript:/i],
    ["hard-coded secrets", /(api[_-]?key|secret|password|token)\s*[:=]\s*["'][A-Za-z0-9_\-]{12,}["']/i],
    ["private keys", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ])("has no %s", (_label, pattern) => {
    expect(files.filter((file) => pattern.test(file.text)).map((file) => file.name)).toEqual([]);
  });

  it("writes raw HTML only for escaped structured data and the three fixed head scripts", () => {
    const users = files.filter((file) => file.text.includes("dangerouslySetInnerHTML")).map((file) => file.name);
    expect(users.sort()).toEqual(["apps/web/src/app/layout.tsx", "apps/web/src/components/ui/JsonLd.tsx"]);
    const layout = files.find((file) => file.name === "apps/web/src/app/layout.tsx")!.text;
    expect([...layout.matchAll(/__html: (\w+)/g)].map((match) => match[1])).toEqual(["themeScript", "prefsScript", "loaderScript"]);
  });

  it("opens new tabs without a way back", () => {
    for (const file of files) {
      const links = file.text.match(/<a\b[^>]*target="_blank"[^>]*>/g) ?? [];
      for (const link of links) expect(link, file.name).toContain("noopener");
    }
  });

  it("cannot let structured data close its script tag", () => {
    const text = jsonLdText({ name: "</script><script>alert(1)</script>" });
    expect(text).not.toContain("</script>");
    expect(JSON.parse(text).name).toBe("</script><script>alert(1)</script>");
  });

  it("has head scripts that are plain, valid JavaScript", () => {
    for (const script of [themeScript, prefsScript, loaderScript()]) {
      expect(() => new Function(script)).not.toThrow();
      expect(script).not.toContain("</script");
    }
  });
});

describe("the script policy", () => {
  const html = [
    '<html><head><meta charSet="utf-8"/><script>run()</script>',
    '<script src="/a.js"></script><script type="application/ld+json">{"a":1}</script>',
    '<script type="module">go()</script></head><body></body></html>',
  ].join("");

  it("finds only the inline scripts a browser would run", () => {
    expect(inlineScripts(html)).toEqual(["run()", "go()"]);
  });

  it("lists each script by hash and allows no other", () => {
    const hash = createHash("sha256").update("run()").digest("base64");
    const value = policy([hash, hash], "https://api.example.org");
    expect(value).toContain(`script-src 'self' 'sha256-${hash}';`);
    expect(value).not.toContain("unsafe-inline'; style");
    expect(value.split("script-src")[1].split(";")[0]).not.toContain("unsafe");
    expect(value).toContain("connect-src 'self' https://api.example.org");
    expect(value).toContain("object-src 'none'");
  });

  it("goes first in the head, once", () => {
    const secured = withPolicy(html, "default-src 'self'");
    expect(secured.indexOf("Content-Security-Policy")).toBeLessThan(secured.indexOf("<script"));
    expect(secured.indexOf('charSet="utf-8"')).toBeLessThan(secured.indexOf("Content-Security-Policy"));
    expect(withPolicy(secured, "default-src 'self'")).toBe(secured);
  });
});

describe("security.txt", () => {
  const now = new Date("2026-01-01T10:00:00.000Z");

  it("says where to write, and until when it holds", () => {
    const text = securityTxt({ email: "hi@mtm.dev", site: "https://mtm.dev", now })!;
    expect(text).toContain("Contact: mailto:hi@mtm.dev\n");
    expect(text).toContain("Contact: https://mtm.dev/contact/\n");
    expect(text).toContain("Expires: 2027-01-01T10:00:00Z\n");
    expect(text).toContain("Canonical: https://mtm.dev/.well-known/security.txt\n");
  });

  it("is left out when there is no way to write", () => {
    expect(securityTxt({ email: "", site: "", now })).toBeNull();
  });
});

describe("hosting headers", () => {
  const config = JSON.parse(readFileSync(join(root, "vercel.json"), "utf8")) as {
    headers: { source: string; headers: { key: string; value: string }[] }[];
  };
  const everywhere = Object.fromEntries(config.headers.find((rule) => rule.source === "/(.*)")!.headers.map((item) => [item.key, item.value]));

  it("protects every page", () => {
    expect(everywhere["Content-Security-Policy"]).toContain("frame-ancestors 'none'");
    expect(everywhere["Content-Security-Policy"]).toContain("default-src 'self'");
    expect(everywhere["Strict-Transport-Security"]).toMatch(/max-age=\d{7,}/);
    expect(everywhere["X-Content-Type-Options"]).toBe("nosniff");
    expect(everywhere["X-Frame-Options"]).toBe("DENY");
    expect(everywhere["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(everywhere["Permissions-Policy"]).toContain("geolocation=()");
  });

  it("keeps hashed build files for a year", () => {
    const rule = config.headers.find((item) => item.source.startsWith("/_next/static"))!;
    expect(rule.headers[0].value).toContain("immutable");
  });

  it("keeps project pictures for a week, without touching the pages beside them", () => {
    const rule = config.headers.find((item) => item.source.startsWith("/work/"))!;
    expect(rule.headers[0].value).toContain("max-age=604800");
    const matches = new RegExp(`^${rule.source}$`);
    expect(matches.test("/work/deverda/every-screen-640.webp")).toBe(true);
    expect(matches.test("/work/deverda/")).toBe(false);
  });
});
