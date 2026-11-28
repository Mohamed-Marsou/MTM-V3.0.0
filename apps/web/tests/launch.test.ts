/** The release checks, the saved sky and the loading screen's numbers. */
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

/** Runs the head script in a pretend browser. */
function visit({ stored, blocked }: { stored?: string; blocked?: boolean }) {
  const values = new Map<string, string>(stored ? [["mtm-theme", stored]] : []);
  const attributes = new Map<string, string>([["data-theme", "dark"]]);
  const listeners = new Map<string, (event: object) => void>();
  const document = {
    documentElement: {
      getAttribute: (name: string) => attributes.get(name) ?? null,
      setAttribute: (name: string, value: string) => void attributes.set(name, value),
    },
  };
  const localStorage = {
    getItem: (key: string) => {
      if (blocked) throw new Error("blocked");
      return values.get(key) ?? null;
    },
    setItem: (key: string, value: string) => void values.set(key, value),
  };
  runInNewContext(themeScript, {
    document,
    localStorage,
    Event,
    dispatchEvent: () => true,
    addEventListener: (type: string, listener: (event: object) => void) => void listeners.set(type, listener),
  });
  return { theme: () => attributes.get("data-theme"), saved: () => values.get("mtm-theme"), fire: (type: string, event: object) => listeners.get(type)?.(event), values };
}

describe("the saved sky", () => {
  it("is dark on a first visit, and saved", () => {
    const page = visit({});
    expect(page.theme()).toBe("dark");
    expect(page.saved()).toBe("dark");
  });

  it("keeps a saved choice", () => {
    expect(visit({ stored: "light" }).theme()).toBe("light");
  });

  it("repairs a broken value", () => {
    const page = visit({ stored: "blue" });
    expect(page.theme()).toBe("dark");
    expect(page.saved()).toBe("dark");
  });

  it("works with storage blocked", () => {
    expect(visit({ blocked: true }).theme()).toBe("dark");
  });

  it("follows another tab and the back button", () => {
    const page = visit({});
    page.fire("storage", { key: "mtm-theme", newValue: "light" });
    expect(page.theme()).toBe("light");
    page.fire("storage", { key: "other", newValue: "dark" });
    expect(page.theme()).toBe("light");
    page.values.set("mtm-theme", "dark");
    page.fire("pageshow", { persisted: true });
    expect(page.theme()).toBe("dark");
  });
});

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
    const start = (waited: number) => {
      const set: string[] = [];
      const document = { documentElement: { setAttribute: (name: string) => set.push(name) }, readyState: "loading" };
      const nothing = () => 0;
      const run = new Function("document", "window", "performance", "requestAnimationFrame", "addEventListener", "setTimeout", loaderScript());
      run(document, {}, { now: () => waited }, nothing, nothing, nothing);
      return set;
    };
    expect(start(200)).toEqual(["data-loading"]);
    expect(start(LOADER_SKIP_AFTER_MS + 1)).toEqual([]);
  });
});
