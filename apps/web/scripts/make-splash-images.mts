// Draws the launch pictures iPhone and iPad show while the installed app opens
// (public/splash/*.png): the app icon centred on its own background, so the two
// join without an edge. Run after `npm run brand` or a new screen size.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { startupImages } from "../src/lib/pwa.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const folder = join(root, "public", "splash");
const icon = readFileSync(join(root, "public", "icons", "icon-512.png"));
// The corner of the icon is its background colour.
const [r, g, b] = await sharp(icon).removeAlpha().extract({ left: 0, top: 0, width: 1, height: 1 }).raw().toBuffer();

rmSync(folder, { recursive: true, force: true });
mkdirSync(folder, { recursive: true });

let bytes = 0;
for (const { url, width, height } of startupImages()) {
  // The mark fills about three quarters of the icon.
  const size = Math.round(Math.min(width, height) * 0.36);
  const mark = await sharp(icon).resize(size, size).toBuffer();
  const data = await sharp({ create: { width, height, channels: 3, background: { r, g, b } } })
    .composite([{ input: mark, gravity: "centre" }])
    .png({ compressionLevel: 9, palette: true })
    .toBuffer();
  writeFileSync(join(root, "public", url), data);
  bytes += data.length;
}
console.log(`${startupImages().length} launch pictures, ${(bytes / 1024).toFixed(0)} KB together.`);
