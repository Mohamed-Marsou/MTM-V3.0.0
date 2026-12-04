// Lists the English words per file. `--missing fr` lists those without a translation.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { find, readable, translateData } from "./source.mts";
import { loadWords, type Lang } from "./words.mts";

export const web = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
/** Files with no words for visitors, or handled by their own code. */
const IGNORE = /mark3d|lib[\\/](csp|launch|security-txt|anchors|paths|highlight|unzip|content[\\/])|config[\\/]verification|content[\\/]icons|fonts\.ts|i18n/;

export function sources(): string[] {
  const roots = [join(web, "src"), join(web, "..", "..", "packages", "shared", "src")];
  return roots.flatMap((root) =>
    readdirSync(root, { recursive: true, encoding: "utf8" })
      .map((name) => join(root, name))
      .filter((file) => /\.(tsx?|json)$/.test(file) && !IGNORE.test(file) && !/shared[\\/]src[\\/](content|contact|index)\.ts$/.test(file)),
  );
}

export function wordsByFile(): [string, string[]][] {
  const seenAll = new Set<string>();
  return sources().map((file) => {
    const code = readFileSync(file, "utf8");
    const keys = new Set<string>();
    if (file.endsWith(".json")) translateData(JSON.parse(code), {}, keys);
    else for (const item of find(file, code)) if (readable(item.key)) keys.add(item.key);
    const fresh = [...keys].filter((key) => !seenAll.has(key));
    fresh.forEach((key) => seenAll.add(key));
    return [relative(web, file).replaceAll("\\", "/"), fresh];
  });
}

if (process.argv[1]?.endsWith("extract.mts")) {
  const locale = process.argv[2];
  const words = locale ? loadWords(locale as Lang) : {};
  for (const [file, keys] of wordsByFile()) {
    const left = keys.filter((key) => !(key in words));
    if (left.length) console.log(`## ${file}\n${left.map((key) => JSON.stringify(key)).join("\n")}`);
  }
}
