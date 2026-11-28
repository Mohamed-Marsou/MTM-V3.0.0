/** The release checks, the saved choices and the loading screen's numbers. */
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { ECLIPSE_MS, MARK } from "@/lib/eclipse";
import details from "@/config/contact.json";
import { checkLaunch, mayBuild, siteAddress, withContactDetails } from "@/lib/launch";
import {
  LOADER_CYCLE_MS,
  LOADER_FADE_MS,
  LOADER_LIMIT_MS,
  LOADER_MIN_MS,
  LOADER_SKIP_AFTER_MS,
  loaderFrames,
  loaderScript,
} from "@/lib/loader";
import { isIndexable, pageMetadata, TITLE_LIMIT } from "@/lib/seo";
import { prefsScript } from "@/lib/prefs";
import { themeScript } from "@/lib/theme";

const content = { samplePosts: 0, unansweredQuestions: 0 };
const ready = { NEXT_PUBLIC_SITE_URL: "https://mtm.dev", NEXT_PUBLIC_CONTACT_EMAIL: "hi@mtm.dev" };

describe("going live", () => {
  it("lists what a live site still needs", () => {
    const report = checkLaunch({}, { samplePosts: 10, unansweredQuestions: 3 });
    expect(report.missing).toHaveLength(2);
    expect(report.notes.join(" ")).toContain("10 blog posts are samples");
    expect(report.errors).toEqual([]);
  });

  it("counts the details kept in contact.json", () => {
    const env = withContactDetails({ VERCEL_ENV: "production", VERCEL_PROJECT_PRODUCTION_URL: "mtm.vercel.app" }, details);
    const report = checkLaunch(env, content);
    expect(report.errors).toEqual([]);
    expect(report.missing).toEqual([]);
    expect(mayBuild(env, report, false)).toBe(true);
  });

  it("lets a setting replace a detail, and names the profiles still to come", () => {
    const empty = { email: "", whatsapp: "", instagram: "", linkedin: "", dribbble: "", behance: "", github: "", formEndpoint: "" };
    const env = withContactDetails({ NEXT_PUBLIC_WHATSAPP: "212600000001" }, { ...empty, whatsapp: "212600000002", behance: "https://behance.net/mtm" });
    expect(env.NEXT_PUBLIC_WHATSAPP).toBe("212600000001");
    expect(checkLaunch(env, content).notes.join(" ")).toContain("Instagram, LinkedIn, Dribbble:");
  });

  it("refuses a form service that is not https, and accepts off", () => {
    expect(checkLaunch({ ...ready, NEXT_PUBLIC_FORM_ENDPOINT: "http://forms.test/a" }, content).errors.join(" ")).toContain("https");
    expect(checkLaunch({ ...ready, NEXT_PUBLIC_FORM_ENDPOINT: "off" }, content).errors).toEqual([]);
  });

  it("refuses a profile address that is not https", () => {
    expect(checkLaunch({ ...ready, NEXT_PUBLIC_DRIBBBLE_URL: "http://dribbble.com/mtm" }, content).errors.join(" ")).toContain("https");
  });

  it("uses the domain Vercel provides when no address is set", () => {
    expect(siteAddress({ VERCEL_PROJECT_PRODUCTION_URL: "mtm.vercel.app" })).toBe("https://mtm.vercel.app");
    expect(siteAddress({ NEXT_PUBLIC_SITE_URL: "https://mtm.dev/" })).toBe("https://mtm.dev");
    expect(checkLaunch({ VERCEL_PROJECT_PRODUCTION_URL: "x.vercel.app", NEXT_PUBLIC_WHATSAPP: "212600000001" }, content).missing).toEqual([]);
  });

  it.each([
    [{ NEXT_PUBLIC_CONTACT_EMAIL: "not-an-address" }, "not an email"],
    [{ NEXT_PUBLIC_WHATSAPP: "0612345678" }, "country code"],
    [{ NEXT_PUBLIC_WHATSAPP: "call me" }, "phone number"],
    [{ NEXT_PUBLIC_API_URL: "http://api.mtm.dev" }, "https"],
    [{ NEXT_PUBLIC_GITHUB_URL: "javascript:alert(1)" }, "https"],
    [{ NEXT_PUBLIC_CONTACT_EMAIL: "name@example.com" }, "example value"],
    [{ NEXT_PUBLIC_WHATSAPP: "212600000000" }, "example value"],
  ])("refuses %o", (env, message) => {
    const report = checkLaunch({ ...ready, ...env }, content);
    expect(report.errors.join(" ")).toContain(message);
    expect(mayBuild(env, report, false)).toBe(false);
  });

  it("stops only production builds when something required is missing", () => {
    const missing = checkLaunch({}, content);
    expect(mayBuild({}, missing, false)).toBe(true);
    expect(mayBuild({ VERCEL_ENV: "preview" }, missing, false)).toBe(true);
    expect(mayBuild({ VERCEL_ENV: "production" }, missing, false)).toBe(false);
    expect(mayBuild({}, missing, true)).toBe(false);
    expect(mayBuild({ VERCEL_ENV: "production", ALLOW_PLACEHOLDER_BUILD: "1" }, missing, false)).toBe(true);
    expect(mayBuild({ VERCEL_ENV: "production" }, checkLaunch(ready, content), false)).toBe(true);
  });
});

describe("what waits for the owner", () => {
  it("names placeholder quotes and a missing CV without stopping the build", () => {
    const report = checkLaunch(ready, { ...content, sampleQuotes: 3, hasCv: false });
    expect(report.notes.join(" ")).toContain("3 quotes on the home page are placeholders");
    expect(report.notes.join(" ")).toContain("cv.pdf");
    expect(mayBuild(ready, report, true)).toBe(true);
  });
});

describe("search engines", () => {
  it("are let in only on the real site", () => {
    expect(isIndexable({})).toBe(false);
    expect(isIndexable({ NEXT_PUBLIC_SITE_URL: "https://mtm.dev" })).toBe(true);
    expect(isIndexable({ NEXT_PUBLIC_SITE_URL: "https://mtm.dev", VERCEL_ENV: "preview" })).toBe(false);
    expect(isIndexable({ NEXT_PUBLIC_SITE_URL: "https://mtm.dev", VERCEL_ENV: "production" })).toBe(true);
  });

  it("get a title that fits their results", () => {
    expect(pageMetadata({ title: "Work", description: "d", path: "/work/" }).title).toBe("Work");
    const long = "Getting Client Feedback That Actually Improves the Work";
    expect(`${long} · MTM`.length).toBeGreaterThan(TITLE_LIMIT);
    expect(pageMetadata({ title: long, description: "d", path: "/blog/x/" }).title).toEqual({ absolute: long });
  });
});

/** Runs the head scripts in a pretend browser. */
function visit({ stored = {}, blocked, light }: { stored?: Record<string, string>; blocked?: boolean; light?: boolean } = {}) {
  const values = new Map<string, string>(Object.entries(stored));
  const attributes = new Map<string, string>([["data-theme", "dark"]]);
  const listeners = new Map<string, ((event: object) => void)[]>();
  const listen = (type: string, listener: (event: object) => void) => void listeners.set(type, [...(listeners.get(type) ?? []), listener]);
  const device = { matches: Boolean(light), addEventListener: (_: string, listener: (event: object) => void) => listen("device", listener) };
  const document = {
    documentElement: {
      getAttribute: (name: string) => attributes.get(name) ?? null,
      setAttribute: (name: string, value: string) => void attributes.set(name, value),
      removeAttribute: (name: string) => void attributes.delete(name),
    },
  };
  const guard = () => {
    if (blocked) throw new Error("blocked");
  };
  const localStorage = {
    getItem: (key: string) => {
      guard();
      return values.get(key) ?? null;
    },
    setItem: (key: string, value: string) => void (guard(), values.set(key, value)),
    removeItem: (key: string) => void (guard(), values.delete(key)),
  };
  const matchMedia = () => device;
  for (const script of [themeScript, prefsScript]) {
    runInNewContext(script, { document, localStorage, Event, matchMedia, window: { matchMedia }, dispatchEvent: () => true, addEventListener: listen });
  }
  return {
    theme: () => attributes.get("data-theme"),
    attribute: (name: string) => attributes.get(name),
    saved: (key = "mtm-sky") => values.get(key),
    fire: (type: string, event: object = {}) => listeners.get(type)?.forEach((listener) => listener(event)),
    setDevice: (isLight: boolean) => {
      device.matches = isLight;
      listeners.get("device")?.forEach((listener) => listener({}));
    },
    values,
  };
}

describe("the sky", () => {
  it("follows the device on a first visit, and saves nothing", () => {
    expect(visit().theme()).toBe("dark");
    const page = visit({ light: true });
    expect(page.theme()).toBe("light");
    expect(page.saved()).toBeUndefined();
    page.setDevice(false);
    expect(page.theme()).toBe("dark");
  });

  it("keeps a saved choice over the device", () => {
    const page = visit({ stored: { "mtm-sky": "dark" }, light: true });
    expect(page.theme()).toBe("dark");
    page.setDevice(true);
    expect(page.theme()).toBe("dark");
  });

  it("ignores a broken value", () => {
    expect(visit({ stored: { "mtm-sky": "blue" }, light: true }).theme()).toBe("light");
  });

  it("carries over only a light choice from the first version", () => {
    const chosen = visit({ stored: { "mtm-theme": "light" } });
    expect(chosen.theme()).toBe("light");
    expect(chosen.saved()).toBe("light");
    expect(chosen.saved("mtm-theme")).toBeUndefined();
    // That version saved "dark" by itself, so it says nothing about the visitor.
    const automatic = visit({ stored: { "mtm-theme": "dark" }, light: true });
    expect(automatic.theme()).toBe("light");
    expect(automatic.saved()).toBeUndefined();
  });

  it("works with storage blocked", () => {
    expect(visit({ blocked: true, light: true }).theme()).toBe("light");
  });

  it("follows another tab and the back button", () => {
    const page = visit();
    page.fire("storage", { key: "mtm-sky", newValue: "light" });
    expect(page.theme()).toBe("light");
    page.fire("storage", { key: "other", newValue: "dark" });
    expect(page.theme()).toBe("light");
    page.values.set("mtm-sky", "dark");
    page.fire("pageshow", { persisted: true });
    expect(page.theme()).toBe("dark");
  });
});

describe("the saved display choices", () => {
  it("are off until chosen", () => {
    const page = visit();
    expect(page.attribute("data-motion")).toBeUndefined();
    expect(page.attribute("data-pointer")).toBeUndefined();
  });

  it("apply before the page is drawn", () => {
    const page = visit({ stored: { "mtm-motion": "paused", "mtm-pointer": "system" } });
    expect(page.attribute("data-motion")).toBe("paused");
    expect(page.attribute("data-pointer")).toBe("system");
  });

  it("follow another tab", () => {
    const page = visit();
    page.fire("storage", { key: "mtm-motion", newValue: "paused" });
    expect(page.attribute("data-motion")).toBe("paused");
    page.fire("storage", { key: "mtm-motion", newValue: null });
    expect(page.attribute("data-motion")).toBeUndefined();
  });

  it("do nothing harmful with storage blocked", () => {
    expect(visit({ blocked: true }).attribute("data-motion")).toBeUndefined();
  });
});

/** Runs the loader script and lists what it sets on <html>. No storage is `null`. */
function start(waited: number, storage: Map<string, string> | null = new Map()) {
  const set: string[] = [];
  const document = { documentElement: { getAttribute: () => null, setAttribute: (name: string) => set.push(name) }, readyState: "loading" };
  const localStorage = {
    getItem: (key: string) => {
      if (!storage) throw new Error("blocked");
      return storage.get(key) ?? null;
    },
    setItem: (key: string, value: string) => void storage?.set(key, value),
  };
  const nothing = () => 0;
  runInNewContext(loaderScript(), {
    document,
    window: {},
    localStorage,
    performance: { now: () => waited },
    requestAnimationFrame: nothing,
    addEventListener: nothing,
    setTimeout: nothing,
  });
  return set;
}

describe("the loading screen", () => {
  it("plays one whole eclipse from the resting mark and back", () => {
    const frames = loaderFrames();
    const home = [MARK.sun.x, MARK.sun.y, MARK.sun.r, MARK.bite];
    expect(frames[0]).toEqual(home);
    expect(frames.at(-1)).toEqual(home);
    expect(Math.max(...frames.map((frame) => frame[2]))).toBeGreaterThan(MARK.sun.r);
  });

  it("never holds a page back", () => {
    expect(LOADER_CYCLE_MS).toBeGreaterThanOrEqual(ECLIPSE_MS);
    expect(LOADER_MIN_MS + LOADER_FADE_MS).toBeLessThan(1000);
    expect(LOADER_LIMIT_MS).toBeLessThanOrEqual(2000);
  });

  it("is skipped when the visit has already been slow", () => {
    expect(start(200)).toEqual(["data-loading"]);
    expect(start(LOADER_SKIP_AFTER_MS + 1)).toEqual([]);
  });

  it("is shown once, and never when it cannot remember that", () => {
    const storage = new Map<string, string>();
    expect(start(200, storage)).toEqual(["data-loading"]);
    expect(start(200, storage)).toEqual([]);
    expect(start(200, null)).toEqual([]);
  });
});
