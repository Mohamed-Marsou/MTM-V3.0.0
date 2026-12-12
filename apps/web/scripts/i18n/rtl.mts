// Turns the built styles around for Arabic, then adds what a mirror cannot do.
// Things that have no reading direction (logo, moon, sky, clocks, photos and the
// picture viewer) are left exactly as drawn. So is the letter that unzips on the way to the
// contact page: a script places it from the left edge, so mirroring would send it off screen.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import postcss, { type Rule } from "postcss";
import rtlcss from "rtlcss";

const KEEP = /brand|logo|\.mtm|moon|phase|\.orb|orbit|\.sat|ring|corona|eclipse|stars|\.sky|dial|clock|portrait|hmark|lost|\.gal|csShot|seat|toggle|switch|unzip/i;

export function turnAround(css: string): string {
  const root = postcss.parse(css);
  root.walkRules((rule: Rule) => {
    if (KEEP.test(rule.selector)) return;
    const parent = rule.parent;
    if (parent?.type === "atrule" && /keyframes/i.test((parent as postcss.AtRule).name)) return;
    const flipped = postcss.parse(rtlcss.process(rule.toString()));
    rule.replaceWith(flipped.nodes);
  });
  root.walkAtRules(/keyframes/i, (frames) => {
    if (!KEEP.test(frames.params)) frames.replaceWith(postcss.parse(rtlcss.process(frames.toString())).nodes);
  });
  const extra = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "rtl-extra.css"), "utf8");
  return `${root.toString()}\n${extra}`;
}
