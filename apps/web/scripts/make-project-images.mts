// Turns a project's original pictures into the WebP files the site ships:
//   npm run images -w @mtm/web -- <folder of originals> <project slug>
// The list below gives each original a plain name. Originals are only read.
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const WIDTHS = [640, 960, 1200, 1800];
/** No shipped picture may be heavier than this. A width that cannot meet it is left out. */
const LIMIT = 200 * 1024;
const QUALITIES = [80, 76, 72, 68, 62, 56];

const PROJECTS: Record<string, Record<string, string>> = {
  // Screenshots of the live sites, 1440 x 900 at twice the density; "phones" is three phone views side by side.
  altio: { "home.png": "home", "services.png": "services", "work.png": "work", "project.png": "project", "phones.png": "phones" },
  halfway: { "home.png": "home", "menu.png": "menu", "lunch.png": "lunch", "club.png": "club", "beans.png": "beans", "visit.png": "visit", "phones.png": "phones" },
  "theo-hartley": { "home.png": "home", "journeys.png": "journeys", "journey.png": "journey", "bus.png": "bus", "prints.png": "prints", "gallery.png": "gallery", "phones.png": "phones" },
  deverda: {
    "17.jpg": "phone-in-hand",
    "18.jpg": "tablet-home",
    "81595 copiegdg.jpg": "three-phones",
    "OXNIO01 copieg.jpg": "laptop-about",
    "fdhdh.jpg": "laptop-story",
    "feet copie25.jpg": "tablet-product",
    "fsfsff.jpg": "desktop-home",
    "gdgdgr.jpg": "laptop-cafe",
    "gdshf.jpg": "phone-and-tablet",
    "hghfhf.jpg": "every-screen",
    "peinture-numerique-montagne-arbre-colore-au-premier-plan copyfdssf.jpg": "brand-banner",
    "symbol.jpg": "brand-symbol",
  },
};

const web = join(dirname(fileURLToPath(import.meta.url)), "..");
const [from, slug] = process.argv.slice(2);
const names = PROJECTS[slug ?? ""];
if (!from || !names) {
  console.error(`Usage: <folder of originals> <${Object.keys(PROJECTS).join("|")}>`);
  process.exit(1);
}

const out = join(web, "public", "work", slug);
await mkdir(out, { recursive: true });
const sizes: Record<string, { width: number; height: number; widths: number[] }> = {};

for (const [original, name] of Object.entries(names)) {
  const source = join(from, original);
  const meta = await sharp(source).metadata();
  const widths: number[] = [];
  for (const width of WIDTHS.filter((item) => item <= meta.width!)) {
    let picture: Buffer | null = null;
    for (const quality of QUALITIES) {
      picture = await sharp(source).rotate().resize({ width }).webp({ quality, effort: 6 }).toBuffer();
      if (picture.length < LIMIT) break;
    }
    if (picture!.length >= LIMIT) continue;
    widths.push(width);
    await writeFile(join(out, `${name}-${width}.webp`), picture!);
    console.log(`${name}-${width}.webp  ${Math.round(picture!.length / 1024)} KB`);
  }
  const largest = widths.at(-1)!;
  sizes[name] = { width: largest, height: Math.round((meta.height! * largest) / meta.width!), widths };
}
console.log(JSON.stringify(sizes));
