// After the build, and after the pages get their script policy: writes out/sw.js
// with the list of files to keep for offline visits. The version comes from the
// contents of those files, so it changes only when something visitors get changes.
import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { addressOf, buildWorker, isSavedAhead, OFFLINE_PATH, WORKER_PATH } from "../src/lib/pwa.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "out");

const entries = await readdir(out, { recursive: true, withFileTypes: true });
const files = entries.filter((entry) => entry.isFile()).map((entry) => join(entry.parentPath, entry.name));
const saved = files
  .map((file) => ({ file, address: addressOf(relative(out, file)) }))
  .filter(({ address }) => isSavedAhead(address) || address === OFFLINE_PATH)
  .sort((a, b) => a.address.localeCompare(b.address));
if (!saved.some(({ address }) => address === OFFLINE_PATH)) throw new Error("public/offline.html is missing.");

const template = await readFile(join(root, "scripts", "worker.template.js"), "utf8");
const version = createHash("sha256").update(template);
let bytes = 0;
for (const { file, address } of saved) {
  const data = await readFile(file);
  bytes += data.length;
  version.update(address).update(data);
}

const list = saved.map(({ address }) => address).filter((address) => address !== OFFLINE_PATH);
await writeFile(join(out, WORKER_PATH), buildWorker(template, version.digest("hex").slice(0, 12), list));
console.log(`Offline copy: ${saved.length} files, ${(bytes / 1024 / 1024).toFixed(1)} MB before compression.`);
