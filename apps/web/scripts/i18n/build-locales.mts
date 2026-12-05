// After the English build: builds the French, Arabic and Spanish sites from translated
// copies of the source, into out/fr, out/ar and out/es. Arabic styles are turned around.
import { execSync } from "node:child_process";
import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import nextEnv from "@next/env";
import { sources } from "./extract.mts";
import { turnAround } from "./rtl.mts";
import { translateCode, translateData } from "./source.mts";
import { loadWords, wordsFor, type Lang } from "./words.mts";

const web = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const repo = join(web, "..", "..");
const shared = join(repo, "packages", "shared");
nextEnv.loadEnvConfig(web, false, { info: () => {}, error: console.error });

const root = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "")
).replace(/\/+$/, "");

async function translate(file: string, to: string, all: Record<string, string>) {
  const { words, own } = wordsFor(all, file);
  const code = await readFile(file, "utf8");
  const next = file.endsWith(".json") ? JSON.stringify(translateData(JSON.parse(code), words), null, 2) : translateCode(file, code, words, own);
  await writeFile(to, next);
}

const only = process.argv.slice(2) as Lang[];
for (const lang of only.length ? only : (["fr", "ar", "es"] as const)) {
  const work = join(repo, ".locales", lang, "web");
  const lib = join(work, "node_modules", "@mtm", "shared");
  await rm(work, { recursive: true, force: true });
  await mkdir(work, { recursive: true });
  for (const name of ["src", "public", "scripts", "next.config.ts", "tsconfig.json", "package.json"]) {
    await cp(join(web, name), join(work, name), { recursive: true });
  }
  await cp(shared, lib, { recursive: true, filter: (path) => !path.includes("node_modules") });

  const words = loadWords(lang);
  for (const file of sources()) {
    const inShared = relative(shared, file);
    await translate(file, inShared.startsWith("..") ? join(work, relative(web, file)) : join(lib, inShared), words);
  }

  const env = {
    ...process.env,
    NEXT_PUBLIC_LOCALE: lang,
    MTM_ROOT: repo,
    ...(root ? { NEXT_PUBLIC_SITE_URL: `${root}/${lang}` } : {}),
  };
  const run = (command: string) => execSync(command, { cwd: work, env, stdio: "inherit" });
  run("npx next build");
  for (const script of ["fix-export", "secure-export"]) {
    run(`node --experimental-strip-types --no-warnings=ExperimentalWarning scripts/${script}.mts`);
  }

  const out = join(work, "out");
  if (lang === "ar") {
    for (const entry of await readdir(out, { recursive: true, withFileTypes: true })) {
      if (!entry.name.endsWith(".css")) continue;
      const path = join(entry.parentPath, entry.name);
      await writeFile(path, turnAround(await readFile(path, "utf8")));
    }
  }
  // Pictures and icons are asked for at the root, so these copies are never used.
  for (const unused of ["splash", "icons", "work"]) {
    for (const entry of await readdir(join(out, unused), { recursive: true, withFileTypes: true }).catch(() => [])) {
      if (/\.(png|webp)$/.test(entry.name)) await rm(join(entry.parentPath, entry.name));
    }
  }
  // The host serves one 404 page, the English one.
  for (const name of ["404", "404.html", "_not-found"]) await rm(join(out, name), { recursive: true, force: true });
  await rm(join(web, "out", lang), { recursive: true, force: true });
  await cp(out, join(web, "out", lang), { recursive: true });
  console.log(`Built the ${lang} site into out/${lang}.`);
}
await rm(join(repo, ".locales"), { recursive: true, force: true });
