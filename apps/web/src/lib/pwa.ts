/**
 * What the installed app keeps on the device. Used by scripts/make-worker.mts,
 * which writes out/sw.js after the build.
 */

/** Shown when a page is asked for offline and was never saved. A file in public/. */
export const OFFLINE_PATH = "/offline.html";
export const WORKER_PATH = "/sw.js";

/** Error pages, which have no address of their own. */
const ERROR_PAGES = /^\/(404(\.html|\/)|_not-found\/)/;

/** The address a browser asks for to get one file of the build. */
export function addressOf(file: string): string {
  const path = `/${file.replaceAll("\\", "/")}`.replace(/\/index\.html$/, "/");
  return encodeURI(path);
}

/**
 * True for what a visit without a connection needs: every page, the data used to
 * move between pages, scripts, styles, typefaces and the app icons. Pictures are
 * saved as they are seen, so the first visit stays light.
 */
export function isSavedAhead(address: string): boolean {
  if (address === OFFLINE_PATH) return false; // Saved on its own, always.
  if (ERROR_PAGES.test(address)) return false;
  // The French and Arabic copies are saved as they are read, not all up front.
  if (/^\/(fr|ar|es)\//.test(address)) return false;
  if (address.endsWith("/")) return true;
  if (address.startsWith("/_next/static/")) return /\.(js|css|woff2)$/.test(address);
  // Page data. "__next._full.txt" repeats "index.txt" and is never asked for.
  if (address.endsWith(".txt")) return /\/(index|__next\.[^/]+)\.txt$/.test(address) && !address.endsWith("/__next._full.txt");
  return ["/manifest.webmanifest", "/icon.svg", "/favicon.ico", "/icons/icon-192.png"].includes(address);
}

/** The worker with this build's version and file list written into it. */
export function buildWorker(template: string, version: string, files: string[]): string {
  const values: Record<string, string> = {
    __VERSION__: JSON.stringify(version),
    __OFFLINE__: JSON.stringify(OFFLINE_PATH),
    __FILES__: JSON.stringify([...files].sort()),
  };
  const worker = template.replace(/__(VERSION|OFFLINE|FILES)__/g, (name) => values[name]);
  for (const name of Object.keys(values)) {
    if (!template.includes(name)) throw new Error(`The worker template has no ${name}`);
  }
  return worker;
}

/**
 * Screen sizes of iPhones and iPads: width and height in points held upright, and
 * pixels per point. iOS shows a launch picture only when one matches exactly;
 * Android and computers draw their own from the manifest. Add a line for a new
 * screen size, then run `npm run splash -w @mtm/web`.
 */
export const IOS_SCREENS: readonly (readonly [width: number, height: number, ratio: number])[] = [
  // iPhone
  [320, 568, 2],
  [375, 667, 2],
  [414, 736, 3],
  [375, 812, 3],
  [414, 896, 2],
  [414, 896, 3],
  [390, 844, 3],
  [428, 926, 3],
  [393, 852, 3],
  [430, 932, 3],
  [402, 874, 3],
  [440, 956, 3],
  [420, 912, 3],
  // iPad
  [744, 1133, 2],
  [768, 1024, 2],
  [810, 1080, 2],
  [820, 1180, 2],
  [834, 1112, 2],
  [834, 1194, 2],
  [834, 1210, 2],
  [1024, 1366, 2],
  [1032, 1376, 2],
];

/** One launch picture for every screen, upright and sideways. */
export function startupImages() {
  return IOS_SCREENS.flatMap(([width, height, ratio]) =>
    (["portrait", "landscape"] as const).map((orientation) => {
      const upright = orientation === "portrait";
      const pixels = { width: (upright ? width : height) * ratio, height: (upright ? height : width) * ratio };
      return {
        ...pixels,
        url: `/splash/${pixels.width}x${pixels.height}.png`,
        // iOS reports the upright size however the device is held.
        media: `screen and (device-width: ${width}px) and (device-height: ${height}px) and (-webkit-device-pixel-ratio: ${ratio}) and (orientation: ${orientation})`,
      };
    }),
  );
}
