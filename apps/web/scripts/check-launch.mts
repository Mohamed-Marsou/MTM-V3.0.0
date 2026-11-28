// Runs before every build. Says what is missing before the site is ready for
// visitors; a Vercel production build (or `npm run release`) stops on a gap.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import nextEnv from "@next/env";
import { checkLaunch, mayBuild, withContactDetails, type ContactDetails } from "../src/lib/launch.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
nextEnv.loadEnvConfig(root, false, { info: () => {}, error: console.error });

const read = (file: string) => JSON.parse(readFileSync(join(root, "src", "content", file), "utf8"));
const posts = read("posts.json") as { sample: boolean }[];
const faq = read("faq.json") as { groups: { questions: { answer: string | null }[] }[] };
const quotes = read("quotes.json") as { sample: boolean }[];
// With an API as the source, its content is checked while the pages build.
const fromFiles = (process.env.DATA_SOURCE ?? "json").trim() !== "api";

const details = JSON.parse(readFileSync(join(root, "src", "config", "contact.json"), "utf8")) as ContactDetails;

const report = checkLaunch(withContactDetails(process.env, details), {
  samplePosts: fromFiles ? posts.filter((post) => post.sample).length : 0,
  unansweredQuestions: fromFiles ? faq.groups.flatMap((group) => group.questions).filter((item) => !item.answer).length : 0,
  sampleQuotes: fromFiles ? quotes.filter((quote) => quote.sample).length : 0,
  hasCv: existsSync(join(root, "public", "cv", "cv.pdf")),
});

const list = (title: string, items: string[]) => {
  if (items.length) console.warn(`\n${title}\n${items.map((item) => `  - ${item}`).join("\n")}`);
};
list("Wrong settings:", report.errors);
list("Needed before going live (see apps/web/.env.example and src/config/contact.json):", report.missing);
list("Notes:", report.notes);

if (!mayBuild(process.env, report, process.argv.includes("--strict"))) {
  console.error("\nBuild stopped. Fix the settings above, or set ALLOW_PLACEHOLDER_BUILD=1 for a preview.\n");
  process.exit(1);
}
console.log("");
