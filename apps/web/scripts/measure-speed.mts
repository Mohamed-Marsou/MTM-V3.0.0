// Loads every kind of page in Chrome on a phone-sized screen, with a slowed
// processor and the network speeds of Chrome's own developer tools, and records
// how fast each one shows. Run `npm run build` first, then `npm run speed`.
//
//   SPEED_PROFILES=5g,4g   only these networks (5g, 4g, slow4g, 3g)
//   SPEED_PAGES=/,/work/   only these pages
//   SPEED_RUNS=5           cold visits per page and network (the middle one counts)
//   SPEED_OUT=file.json    where to write the numbers
//   SPEED_URL=http://...   measure a server that is already running
import { spawn, type ChildProcess } from "node:child_process";
import { writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, devices, type Browser } from "@playwright/test";

const web = join(dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 4355;
/** How much slower than this computer the processor is made, close to a mid-range phone. */
const CPU = 4;

const kbps = (value: number) => (value * 1000) / 8;
/** `3g` and the two `4g` rows match the presets in Chrome's developer tools. */
const PROFILES = {
  "5g": { label: "5G", latency: 20, down: kbps(50_000), up: kbps(10_000), runs: 3 },
  "4g": { label: "Fast 4G", latency: 165, down: kbps(8_100), up: kbps(1_350), runs: 3 },
  slow4g: { label: "Slow 4G", latency: 562, down: kbps(1_440), up: kbps(675), runs: 3 },
  "3g": { label: "Slow 3G", latency: 2000, down: kbps(400), up: kbps(400), runs: 1 },
};
type ProfileName = keyof typeof PROFILES;

const PAGES = [
  "/",
  "/about/",
  "/work/",
  "/work/theo-hartley-bus-tours/",
  "/work/deverda/",
  "/services/",
  "/faq/",
  "/blog/",
  "/blog/workmanship-like-a-pro/",
  "/contact/",
  "/privacy/",
  "/thank-you/",
  "/no-such-page/",
];

interface Visit {
  /** First byte of the page. */
  ttfb: number;
  /** First thing painted, which may be the loading screen. */
  fcp: number;
  /** The page itself can be seen: first paint, or the loading screen starting to leave. */
  shown: number;
  /** Largest text or picture painted. */
  lcp: number;
  /** Buttons and menus answer. */
  ready: number;
  /** The browser's load event. */
  load: number;
  /** Time the main thread was too busy to answer a tap. */
  blocked: number;
  /** How much the layout moved on its own. */
  shift: number;
  kb: number;
  requests: number;
  /** From a click on a link to the next page standing there. */
  next: number;
  errors: string[];
}

const probe = () => {
  const found = { fcp: 0, lcp: 0, shift: 0, tasks: [] as [number, number][], left: 0, loader: false, ready: 0 };
  Object.assign(window, { speed: found });
  const watch = (type: string, take: (entry: PerformanceEntry) => void) =>
    new PerformanceObserver((list) => list.getEntries().forEach(take)).observe({ type, buffered: true });
  watch("paint", (entry) => {
    if (entry.name === "first-contentful-paint") found.fcp = entry.startTime;
  });
  watch("largest-contentful-paint", (entry) => (found.lcp = entry.startTime));
  watch("layout-shift", (entry) => {
    const shift = entry as PerformanceEntry & { value: number; hadRecentInput: boolean };
    if (!shift.hadRecentInput) found.shift += shift.value;
  });
  watch("longtask", (entry) => found.tasks.push([entry.startTime, entry.duration]));
  new MutationObserver(() => {
    const state = document.documentElement?.getAttribute("data-loading");
    if (state === "run") found.loader = true;
    else if (found.loader && !found.left) found.left = performance.now();
  }).observe(document, { attributes: true, subtree: true, attributeFilter: ["data-loading"] });
  const timer = setInterval(() => {
    const button = document.querySelector(".themeBtn");
    if (!button || !Object.keys(button).some((key) => key.startsWith("__react"))) return;
    found.ready = performance.now();
    clearInterval(timer);
  }, 25);
};

async function visit(browser: Browser, base: string, path: string, profile: ProfileName): Promise<Visit> {
  const context = await browser.newContext({ ...devices["Pixel 7"] });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    // The missing page is meant to answer 404.
    if (message.type() === "error" && !(path === "/no-such-page/" && message.text().includes("404"))) errors.push(message.text());
  });
  await page.addInitScript(probe);
  const client = await context.newCDPSession(page);
  await client.send("Network.enable");
  await client.send("Network.setCacheDisabled", { cacheDisabled: false });
  const { latency, down, up } = PROFILES[profile];
  await client.send("Network.emulateNetworkConditions", { offline: false, latency, downloadThroughput: down, uploadThroughput: up });
  await client.send("Emulation.setCPUThrottlingRate", { rate: CPU });

  let bytes = 0;
  let requests = 0;
  let open = 0;
  let quietSince = Date.now();
  client.on("Network.requestWillBeSent", () => {
    requests++;
    open++;
  });
  const finished = () => {
    open = Math.max(0, open - 1);
    quietSince = Date.now();
  };
  client.on("Network.loadingFinished", (event) => {
    bytes += event.encodedDataLength;
    finished();
  });
  client.on("Network.loadingFailed", finished);

  await page.goto(base + path, { waitUntil: "load", timeout: 180_000 });
  await page.waitForFunction(() => (window as unknown as { speed: { ready: number } }).speed.ready > 0, undefined, { timeout: 180_000 });
  // Waits for pages fetched ahead of time, then a moment for the last paint.
  const limit = Date.now() + 90_000;
  while (Date.now() < limit && (open > 0 || Date.now() - quietSince < 2500)) await page.waitForTimeout(200);

  const timing = await page.evaluate(() => {
    const found = (window as unknown as { speed: { fcp: number; lcp: number; shift: number; tasks: [number, number][]; left: number; loader: boolean; ready: number } }).speed;
    const [entry] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    const end = entry.loadEventEnd + 3000;
    return {
      ttfb: entry.responseStart,
      fcp: found.fcp,
      shown: found.loader ? found.left : found.fcp,
      lcp: found.lcp,
      ready: found.ready,
      load: entry.loadEventEnd,
      blocked: found.tasks.filter(([start]) => start >= found.fcp && start <= end).reduce((sum, [, long]) => sum + Math.max(0, long - 50), 0),
      shift: found.shift,
    };
  });
  const kb = bytes / 1024;
  const count = requests;

  const target = path === "/work/" ? "/services/" : "/work/";
  const next = await page.evaluate(async (href) => {
    const link = document.querySelector<HTMLAnchorElement>(`footer a[href="${href}"]`);
    if (!link) return 0;
    const heading = document.querySelector("main h1");
    const start = performance.now();
    link.click();
    while (performance.now() - start < 60_000) {
      const now = document.querySelector("main h1");
      if (location.pathname === href && now && now !== heading) break;
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
    return performance.now() - start;
  }, target);

  await context.close();
  return { ...timing, kb, requests: count, next, errors };
}

const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor((values.length - 1) / 2)];

function combine(visits: Visit[]): Visit {
  const keys = ["ttfb", "fcp", "shown", "lcp", "ready", "load", "blocked", "shift", "kb", "requests", "next"] as const;
  const result = { errors: [...new Set(visits.flatMap((item) => item.errors))] } as unknown as Visit;
  for (const key of keys) {
    const middle = median(visits.map((item) => item[key]));
    result[key] = key === "shift" ? Math.round(middle * 1000) / 1000 : Math.round(middle);
  }
  return result;
}

const list = (name: string) => process.env[name]?.split(",").map((item) => item.trim()).filter(Boolean);
const profiles = (list("SPEED_PROFILES") ?? Object.keys(PROFILES)) as ProfileName[];
const pages = list("SPEED_PAGES") ?? PAGES;

let server: ChildProcess | null = null;
let base = process.env.SPEED_URL ?? "";
if (!base) {
  base = `http://localhost:${PORT}`;
  server = spawn(process.execPath, ["--experimental-strip-types", "--no-warnings=ExperimentalWarning", join(web, "scripts", "serve-out.mts")], {
    env: { ...process.env, PORT: String(PORT) },
    stdio: ["ignore", "pipe", "inherit"],
  });
  await new Promise<void>((resolve, reject) => {
    server!.stdout!.once("data", () => resolve());
    server!.once("exit", () => reject(new Error("The preview server did not start. Run `npm run build` first.")));
  });
}

// The graphics chip draws, as on a real device, so the 3D mark does not tie up the processor.
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const results: Record<string, Record<string, Visit>> = {};
try {
  for (const profile of profiles) {
    results[profile] = {};
    console.log(`\n${PROFILES[profile].label}`);
    console.log("page".padEnd(32) + ["fcp", "shown", "lcp", "ready", "load", "blocked", "shift", "kb", "req", "next"].map((name) => name.padStart(8)).join(""));
    for (const path of pages) {
      const visits: Visit[] = [];
      const runs = Number(process.env.SPEED_RUNS) || PROFILES[profile].runs;
      for (let run = 0; run < runs; run++) visits.push(await visit(browser, base, path, profile));
      const r = combine(visits);
      results[profile][path] = r;
      console.log(path.padEnd(32) + [r.fcp, r.shown, r.lcp, r.ready, r.load, r.blocked, r.shift, r.kb, r.requests, r.next].map((value) => String(value).padStart(8)).join(""));
      if (r.errors.length) console.log(`  errors: ${r.errors.join(" | ")}`);
    }
  }
} finally {
  await browser.close();
  server?.kill();
}
if (process.env.SPEED_OUT) await writeFile(process.env.SPEED_OUT, JSON.stringify(results, null, 2));
