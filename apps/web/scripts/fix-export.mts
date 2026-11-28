// Next.js 16 on Windows writes page data as folders ("__next.about/__PAGE__.txt")
// while the browser asks for "__next.about.__PAGE__.txt". Move each file to the name
// that is requested, so moving between pages stays instant. Does nothing on systems
// that already write the right names.
import { readdir, rename, rm } from "node:fs/promises";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const out = join(dirname(fileURLToPath(import.meta.url)), "..", "out");
let moved = 0;

async function filesIn(folder: string): Promise<string[]> {
  const found: string[] = [];
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) found.push(...(await filesIn(path)));
    else found.push(path);
  }
  return found;
}

async function walk(folder: string): Promise<void> {
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === "_next") continue;
    const path = join(folder, entry.name);
    if (!entry.name.startsWith("__next.")) {
      await walk(path);
      continue;
    }
    for (const file of await filesIn(path)) {
      await rename(file, join(folder, relative(folder, file).split(sep).join(".")));
      moved++;
    }
    // Windows may hold a folder for a moment, for example while a preview reads it.
    await rm(path, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  }
}

await walk(out);
if (moved > 0) console.log(`Fixed the names of ${moved} page data files.`);
