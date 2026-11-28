// Serves the static export locally the way Vercel does: the same headers from
// vercel.json, the 404 page, and a final slash added to page addresses.
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { createGzip } from "node:zlib";

const web = join(dirname(fileURLToPath(import.meta.url)), "..");
const root = join(web, "out");
const port = Number(process.env.PORT) || 4300;
const types: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".pdf": "application/pdf",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};
const compressible = new Set([".html", ".css", ".js", ".json", ".webmanifest", ".txt", ".xml", ".svg"]);

interface HeaderRule {
  source: string;
  headers: { key: string; value: string }[];
}
const { headers: rules } = JSON.parse(readFileSync(join(web, "..", "..", "vercel.json"), "utf8")) as { headers: HeaderRule[] };

function headersFor(path: string): Record<string, string> {
  const found: Record<string, string> = {};
  for (const rule of rules) {
    if (!new RegExp(`^${rule.source}$`).test(path)) continue;
    for (const { key, value } of rule.headers) found[key] = value;
  }
  // This preview is plain http, so the browser must not be told to switch to https.
  if (found["Content-Security-Policy"]) {
    found["Content-Security-Policy"] = found["Content-Security-Policy"].replace(/;\s*upgrade-insecure-requests/, "");
  }
  delete found["Strict-Transport-Security"];
  return found;
}

if (!existsSync(root)) {
  console.error("No build found. Run `npm run build` first.");
  process.exit(1);
}

function pathOf(url: string): string | null {
  try {
    return decodeURIComponent(new URL(url, "http://localhost").pathname);
  } catch {
    return null;
  }
}

function resolveFile(path: string): string | null {
  // Hidden files are never served; /.well-known is the public exception.
  if (path.split("/").some((part) => part.startsWith(".") && part !== ".well-known")) return null;
  let file = normalize(join(root, path));
  if (file !== root && !file.startsWith(root + sep)) return null;
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  return existsSync(file) && statSync(file).isFile() ? file : null;
}

createServer((request, response) => {
  const path = pathOf(request.url ?? "/");
  if (path && !path.endsWith("/") && !extname(path) && resolveFile(path)) {
    const query = new URL(request.url ?? "/", "http://localhost").search;
    response.writeHead(308, { Location: `${path}/${query}` });
    response.end();
    return;
  }
  const found = path ? resolveFile(path) : null;
  const file = found ?? join(root, "404.html");
  const extension = extname(file);
  const gzip = compressible.has(extension) && /\bgzip\b/.test(String(request.headers["accept-encoding"] ?? ""));
  response.writeHead(found ? 200 : 404, {
    "Content-Type": types[extension] ?? "application/octet-stream",
    ...(gzip ? { "Content-Encoding": "gzip", Vary: "Accept-Encoding" } : {}),
    ...headersFor(path ?? "/"),
  });
  const stream = createReadStream(file);
  if (gzip) stream.pipe(createGzip()).pipe(response);
  else stream.pipe(response);
}).listen(port, "127.0.0.1", () => console.log(`Static preview on http://localhost:${port}`));
