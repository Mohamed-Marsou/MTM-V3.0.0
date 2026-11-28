// After the build: gives every page a content security policy that allows only
// its own scripts, listed by hash (the headers in vercel.json add the rest), and
// writes /.well-known/security.txt.
import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import nextEnv from "@next/env";
import { inlineScripts, policy, withPolicy } from "../src/lib/csp.ts";
import { siteAddress } from "../src/lib/launch.ts";
import { securityTxt } from "../src/lib/security-txt.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
nextEnv.loadEnvConfig(root, false, { info: () => {}, error: console.error });
const details = JSON.parse(await readFile(join(root, "src", "config", "contact.json"), "utf8")) as { email: string; formEndpoint: string };
const setting = (name: string, fallback = "") => (process.env[name] ?? "").trim() || fallback;
const originOf = (address: string) => (address && address.toLowerCase() !== "off" ? new URL(address).origin : "");
// The only other places a page may send to.
const origins = [originOf(setting("NEXT_PUBLIC_API_URL")), originOf(setting("NEXT_PUBLIC_FORM_ENDPOINT", details.formEndpoint))];

async function htmlFiles(folder: string): Promise<string[]> {
  const found: string[] = [];
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) found.push(...(await htmlFiles(path)));
    else if (entry.name.endsWith(".html")) found.push(path);
  }
  return found;
}

const files = await htmlFiles(join(root, "out"));
for (const file of files) {
  const html = await readFile(file, "utf8");
  const hashes = inlineScripts(html).map((script) => createHash("sha256").update(script, "utf8").digest("base64"));
  await writeFile(file, withPolicy(html, policy(hashes, ...origins)));
}
console.log(`Added a script policy to ${files.length} pages.`);

const security = securityTxt({
  email: setting("NEXT_PUBLIC_CONTACT_EMAIL", details.email),
  site: siteAddress(process.env),
  now: new Date(),
});
if (security) {
  await mkdir(join(root, "out", ".well-known"), { recursive: true });
  await writeFile(join(root, "out", ".well-known", "security.txt"), security);
  console.log("Wrote .well-known/security.txt.");
}
