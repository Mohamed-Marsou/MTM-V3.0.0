// The translations: files in i18n/, in groups of three lines (English, French,
// Arabic) parted by blank lines. "File.tsx::Words" applies to that file only.
// "∅" is an empty translation. Spanish is in i18n/es/.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const folder = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "i18n");

export type Lang = "fr" | "ar" | "es";

export function loadWords(lang: Lang): Record<string, string> {
  const words: Record<string, string> = {};
  // Spanish has its own folder, in pairs (English, Spanish).
  const from = lang === "es" ? join(folder, "es") : folder;
  const size = lang === "es" ? 2 : 3;
  for (const name of readdirSync(from).filter((file) => file.endsWith(".txt")).sort()) {
    const blocks = readFileSync(join(from, name), "utf8").replace(/\r/g, "").split(/\n\s*\n/);
    for (const block of blocks) {
      const lines = block.split("\n").filter((line) => line.trim());
      if (!lines.length) continue;
      if (lines.length !== size) throw new Error(`${name}: expected ${size} lines, got:\n${block}`);
      const to = lines[lang === "ar" ? 2 : 1].trim();
      words[lines[0].trim()] = to === "∅" ? "" : to;
    }
  }
  return words;
}

/** The words as one file sees them: its own entries win. */
export function wordsFor(all: Record<string, string>, file: string): { words: Record<string, string>; own: Set<string> } {
  const prefix = `${file.replaceAll("\\", "/").split("/").pop()}::`;
  const words = { ...all };
  const own = new Set<string>();
  for (const [key, value] of Object.entries(all)) {
    if (!key.startsWith(prefix)) continue;
    words[key.slice(prefix.length)] = value;
    own.add(key.slice(prefix.length));
  }
  return { words, own };
}
