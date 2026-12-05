// Checks the built site the way a search engine and a careful visitor would.
// Run after a build: npm run seo
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const web = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(web, "out");
if (!existsSync(out)) {
  console.error("No build found. Run `npm run build` first.");
  process.exit(1);
}

const problems: string[] = [];
const report = (page: string, problem: string) => problems.push(`${page}: ${problem}`);

function walk(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

const files = walk(out);
const addressOf = (file: string) => `/${relative(out, file).split(sep).join("/")}`.replace(/index\.html$/, "");
const pages = files
  .filter((file) => file.endsWith("index.html") && !addressOf(file).startsWith("/_not-found") && addressOf(file) !== "/404/")
  .map((file) => ({ address: addressOf(file), html: readFileSync(file, "utf8") }));

const decode = (text: string) =>
  text.replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
const first = (html: string, pattern: RegExp) => decode(pattern.exec(html)?.[1] ?? "");
const all = (html: string, pattern: RegExp) => [...html.matchAll(pattern)].map((match) => decode(match[1]));
const meta = (html: string, name: string) => first(html, new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`));

/** The path a link points at, for links within this site. */
function internal(href: string, site: string): { path: string; anchor: string } | null {
  if (href.startsWith("mailto:") || href.startsWith("tel:")) return null;
  const url = new URL(href, `${site}/`);
  if (url.origin !== new URL(site).origin) return null;
  return { path: decodeURIComponent(url.pathname), anchor: decodeURIComponent(url.hash.slice(1)) };
}

const home = pages.find((page) => page.address === "/");
const site = new URL(first(home?.html ?? "", /<link rel="canonical" href="([^"]+)"/) || "http://localhost:3000/").origin;

const titles = new Map<string, string>();
const descriptions = new Map<string, string>();
const ids = new Map(pages.map((page) => [page.address, new Set(all(page.html, /\sid="([^"]+)"/g))]));
const hidden = new Set<string>();

for (const { address, html } of pages) {
  const lang = address.match(/^\/(fr|ar|es)\//)?.[1] ?? "en";
  if (html.match(/<html[^>]*\slang="([a-z]+)"/)?.[1] !== lang) report(address, "missing lang");

  const title = first(html, /<title>([^<]*)<\/title>/);
  if (title.length < 5 || title.length > 60) report(address, `title length ${title.length}: "${title}"`);
  const description = meta(html, "description");
  if (description.length < 50 || description.length > 160) report(address, `description length ${description.length}`);

  const noindex = /noindex/.test(meta(html, "robots"));
  if (noindex) hidden.add(address);
  if (titles.has(lang + title)) report(address, `same title as ${titles.get(lang + title)}`);
  titles.set(lang + title, address);
  if (descriptions.has(lang + description)) report(address, `same description as ${descriptions.get(lang + description)}`);
  descriptions.set(lang + description, address);

  const canonical = first(html, /<link rel="canonical" href="([^"]+)"/);
  if (new URL(canonical || "x:", site).href !== new URL(address, `${site}/`).href) report(address, `canonical is "${canonical}"`);

  const headings = [...html.matchAll(/<h1[\s>]/g)].length;
  if (headings !== 1) report(address, `${headings} main headings`);
  for (const image of all(html, /<img\s([^>]*)>/g)) if (!/\balt=/.test(image)) report(address, "image without alt text");

  for (const name of ["og:title", "og:description", "og:image", "twitter:card"]) if (!meta(html, name)) report(address, `missing ${name}`);
  const card = meta(html, "og:image");
  if (card && !existsSync(join(out, new URL(card, site).pathname))) report(address, `share card missing: ${card}`);
  if (card && !card.endsWith(".jpg")) report(address, `share card is not JPEG: ${card}`);

  for (const block of all(html.replaceAll("&", "&amp;"), /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(block);
    } catch {
      report(address, "structured data does not parse");
    }
  }

  if (!/<meta http-equiv="Content-Security-Policy"/.test(html)) report(address, "no script policy");

  for (const href of all(html, /<a\s[^>]*?href="([^"]+)"/g)) {
    const target = internal(href.startsWith("#") ? `${address}${href}` : href, site);
    if (!target) continue;
    const file = join(out, target.path, target.path.endsWith("/") ? "index.html" : "");
    if (!existsSync(file) || !statSync(file).isFile()) {
      report(address, `broken link ${href}`);
      continue;
    }
    // "#top" is the page's own start; other anchors must exist on the target page.
    if (target.anchor && target.anchor !== "top" && !ids.get(target.path)?.has(target.anchor)) report(address, `missing anchor ${href}`);
  }

  const text = html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ");
  for (const leftover of [/lorem ipsum/i, /almanac/i, /\[your [^\]]*\]/i, /\btodo\b/i]) {
    // "todo" is an everyday Spanish word.
    if (lang === "es" && leftover.source.includes("todo")) continue;
    if (leftover.test(text)) report(address, `leftover text matching ${leftover}`);
  }
}

// Sitemap and robots.
const sitemap = readFileSync(join(out, "sitemap.xml"), "utf8");
const listed = all(sitemap, /<loc>([^<]+)<\/loc>/g).map((loc) => new URL(loc).pathname);
for (const path of listed) {
  if (!pages.some((page) => page.address === path)) report("sitemap.xml", `lists a page that does not exist: ${path}`);
  if (hidden.has(path) && !/localhost/.test(site)) report("sitemap.xml", `lists a page hidden from search: ${path}`);
}
const indexable = !/Disallow: \/\s*$/m.test(readFileSync(join(out, "robots.txt"), "utf8"));
if (indexable) {
  if (!/Sitemap: https:\/\//.test(readFileSync(join(out, "robots.txt"), "utf8"))) report("robots.txt", "does not point to the sitemap");
  for (const page of pages) {
    // French and Arabic are named in the English entries' language links.
    if (!/^\/(fr|ar|es)\//.test(page.address) && !hidden.has(page.address) && !listed.includes(page.address)) report("sitemap.xml", `misses ${page.address}`);
  }
}

const notFound = join(out, "404.html");
if (!existsSync(notFound) || !/noindex/.test(readFileSync(notFound, "utf8"))) report("404.html", "missing, or not hidden from search");
for (const file of ["blog/feed.xml", "manifest.webmanifest", "icon.svg", "favicon.ico", ".well-known/security.txt"]) {
  if (!existsSync(join(out, file))) report(file, "missing");
}

// Only WebP pictures ship. The exceptions: the home screen icons and iOS launch
// pictures phones require, and the JPEG share cards for apps that do not show WebP.
for (const file of files) {
  const address = addressOf(file);
  if (!/\.(png|jpe?g|gif|avif|bmp|tiff?)$/i.test(address)) continue;
  if (!/^\/((?:(?:fr|ar|es)\/)?(?:splash\/\d+x\d+\.png|icons\/icon-[\w-]+\.png|og\/[\w-]+\.jpg|apple-icon\.png|_next\/static\/media\/apple-icon\.[\w-]+\.png))$/.test(address)) {
    report(address, "picture is not WebP");
  }
}

if (problems.length) {
  console.error(`${problems.length} problems:\n${problems.map((problem) => `  - ${problem}`).join("\n")}`);
  process.exit(1);
}
console.log(`SEO check passed: ${pages.length} pages, ${listed.length} in the sitemap${indexable ? "" : " (search engines blocked: preview build)"}.`);
