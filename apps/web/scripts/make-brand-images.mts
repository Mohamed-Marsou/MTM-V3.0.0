// Draws the share card of every page (public/og/*.jpg) and the home screen icons.
// Run after changing the brand: npm run brand
// Uses the installed Google Chrome. The icons stay PNG and ICO because phones and
// browsers require those formats, and the share cards are JPEG because some apps
// that preview links do not show WebP. Every other image is WebP.
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
// The Eclipse mark on its 24 unit grid.
const mark = `<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="3" y1="5" x2="20" y2="22"><stop stop-color="#ff9e6b"/><stop offset="1" stop-color="#9dacff"/></linearGradient></defs>
  <path fill="url(#g)" d="M13.67 1.72A11 11 0 1 0 22.28 10.33A6.2 6.2 0 0 1 18.12 11.36A6.2 6.2 0 1 1 12.88 7.04A6.2 6.2 0 0 1 13.67 1.72Z"/>
  <circle cx="18.8" cy="5.2" r="4.2" fill="#ff9e6b"/>`;

const CARDS: { file: string; kicker: string; title: string }[] = [
  { file: "home", kicker: "MTM · Designer and developer", title: "The work <em>is</em><br>the <em>portrait.</em>" },
  { file: "about", kicker: "About MTM", title: "Pretty is<br>the start.<br><em>I build what's<br>underneath.</em>" },
  { file: "work", kicker: "Selected work", title: "Made to<br><em>be used.</em>" },
  { file: "case-study", kicker: "Case study", title: "How it was<br><em>built.</em>" },
  { file: "services", kicker: "Services", title: "Free design<br><em>in 48 hours.</em>" },
  { file: "faq", kicker: "Questions", title: "Straight<br><em>answers.</em>" },
  { file: "blog", kicker: "The MTM blog", title: "Notes from<br><em>the night side.</em>" },
  { file: "contact", kicker: "Contact MTM", title: "Let's make<br>it <em>glow.</em>" },
  { file: "cv", kicker: "Curriculum vitae", title: "The short<br><em>version.</em>" },
  { file: "privacy", kicker: "Privacy", title: "Your words<br>stay <em>yours.</em>" },
  { file: "accessibility", kicker: "Accessibility", title: "Made for<br><em>everyone.</em>" },
];

const stars = [
  [90, 70], [310, 40], [560, 96], [720, 52], [1010, 40], [1150, 130], [1120, 520], [880, 590], [620, 560],
  [300, 590], [60, 480], [470, 30], [760, 540], [1170, 330], [200, 130],
]
  .map(([x, y], i) => `radial-gradient(${i % 3 === 0 ? 2 : 1.2}px ${i % 3 === 0 ? 2 : 1.2}px at ${x}px ${y}px, #e3e6ff, transparent)`)
  .join(",");

const card = (kicker: string, title: string) => `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@600&family=Outfit:wght@300;400&display=block">
<style>
body{margin:0;width:1200px;height:630px;overflow:hidden;position:relative;background:${stars},#090a0f;color:#eeedf4;font-family:Outfit,sans-serif}
.glow,.moon,.ring{position:absolute;border-radius:50%}
.ring{right:44px;top:69px;width:492px;height:492px;border:1px dashed rgba(238,237,244,.14)}
.glow{right:80px;top:105px;width:420px;height:420px;filter:blur(34px);background:conic-gradient(from 20deg,#ff9e6b,transparent 24%,#9dacff 47%,transparent 66%,#ffd2b0 82%,#ff9e6b)}
.moon{right:130px;top:155px;width:320px;height:320px;display:grid;place-items:center;background:radial-gradient(circle at 35% 30%,#1a1c28,#090a0f 62%);box-shadow:inset 0 0 40px rgba(157,172,255,.12),0 0 0 1px rgba(255,200,170,.3)}
.moon svg{width:168px;filter:drop-shadow(0 0 22px rgba(255,158,107,.35))}
.text{position:absolute;left:84px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;gap:30px}
.kicker{display:flex;align-items:center;gap:16px;font:600 24px Figtree,sans-serif;color:#a7a9ba}
.kicker:before{content:"";width:48px;height:2px;background:#ff9e6b}
h1{margin:0;font-weight:300;font-size:88px;line-height:1.06;letter-spacing:-.035em}
em{font-style:normal;font-weight:400;background:linear-gradient(100deg,#ff9e6b 10%,#9dacff 95%);-webkit-background-clip:text;background-clip:text;color:transparent}
</style></head><body>
<div class="ring"></div><div class="glow"></div><div class="moon"><svg viewBox="0 0 24 24">${mark}</svg></div>
<div class="text"><div class="kicker">${kicker}</div><h1>${title}</h1></div>
</body></html>`;

mkdirSync(join(root, "public", "og"), { recursive: true });
mkdirSync(join(root, "public", "icons"), { recursive: true });

const written: string[] = [];
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const { file, kicker, title } of CARDS) {
    await page.setContent(card(kicker, title), { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const shot = await page.screenshot({ type: "png" });
    const target = join("public", "og", `${file}.jpg`);
    // Full colour sampling keeps the thin coloured lettering sharp.
    await sharp(shot).jpeg({ quality: 88, chromaSubsampling: "4:4:4", mozjpeg: true }).toFile(join(root, target));
    written.push(target);
  }
} finally {
  await browser.close();
}

// Square icons; phones round the corners themselves. `scale` keeps the mark inside
// the area a maskable icon may be cropped to.
const icon = (size: number, scale: number) => {
  const offset = (24 * (1 - scale)) / 2;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24">
  <rect width="24" height="24" fill="#090a0f"/><g transform="translate(${offset} ${offset}) scale(${scale})">${mark}</g></svg>`);
};
const png = (size: number, scale: number) =>
  sharp(icon(size, scale), { density: 72 * Math.ceil(size / 24) }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

const save = async (target: string, data: Buffer) => {
  writeFileSync(join(root, target), data);
  written.push(target);
};
await save(join("src", "app", "apple-icon.png"), await png(180, 0.7));
await save(join("public", "icons", "icon-192.png"), await png(192, 0.74));
await save(join("public", "icons", "icon-512.png"), await png(512, 0.74));
await save(join("public", "icons", "icon-maskable-512.png"), await png(512, 0.58));

// favicon.ico for browsers and crawlers that ask for it: one 32px PNG inside.
const small = await png(32, 0.92);
const header = Buffer.alloc(22);
header.writeUInt16LE(1, 2); // icon
header.writeUInt16LE(1, 4); // one image
header.writeUInt8(32, 6);
header.writeUInt8(32, 7);
header.writeUInt16LE(1, 10); // colour planes
header.writeUInt16LE(32, 12); // bits per pixel
header.writeUInt32LE(small.length, 14);
header.writeUInt32LE(22, 18);
await save(join("src", "app", "favicon.ico"), Buffer.concat([header, small]));

for (const file of written) console.log(`${file}: ${(statSync(join(root, file)).size / 1024).toFixed(1)} KB`);
// Fails early if a card was not written as JPEG.
for (const { file } of CARDS) {
  if (readFileSync(join(root, "public", "og", `${file}.jpg`)).readUInt16BE(0) !== 0xffd8) throw new Error(`${file} is not JPEG`);
}
