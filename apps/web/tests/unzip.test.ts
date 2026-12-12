/** The geometry and the link rules of the way to the contact page. */
import { describe, expect, it } from "vitest";
import { turnAround } from "../scripts/i18n/rtl.mts";
import { approachFrame, contactTarget, crossingPath, heightAt, waitingSpot, zipFrame, type Point } from "@/lib/unzip";

const WIDTH = 400;
const HEIGHT = 800;
const route: Point[] = Array.from({ length: 61 }, (_, index) => {
  const x = -80 + (560 * index) / 60;
  return { x, y: 400 + 90 * Math.sin(x / 70) };
});

const heights = (path: string) => [...path.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((match) => Number(match[2]));

describe("the zip", () => {
  it("starts closed, with the letter off the left edge and no teeth", () => {
    const frame = zipFrame(route, WIDTH, HEIGHT, 0);
    expect(frame.letter.x).toBeLessThan(0);
    expect(frame.topTeeth).toBe("");
    // Both halves follow the route, overlapping by a hair.
    for (const point of route) {
      expect(frame.top).toContain(`${point.x.toFixed(1)} ${(point.y + 0.7).toFixed(1)}`);
      expect(frame.bottom).toContain(`${point.x.toFixed(1)} ${(point.y - 0.7).toFixed(1)}`);
    }
  });

  it("opens only behind the letter", () => {
    const frame = zipFrame(route, WIDTH, HEIGHT, 0.36);
    expect(frame.letter.x).toBeGreaterThan(0);
    expect(frame.letter.x).toBeLessThan(WIDTH);
    const ahead = route.find((point) => point.x > frame.letter.x)!;
    const behind = route.find((point) => point.x > 0)!;
    expect(frame.top).toContain(`${ahead.x.toFixed(1)} ${(ahead.y + 0.7).toFixed(1)}`);
    expect(frame.top).not.toContain(`${behind.x.toFixed(1)} ${(behind.y + 0.7).toFixed(1)}`);
    expect(frame.topTeeth).toMatch(/^M /);
  });

  it("ends with the letter gone and both halves off the screen", () => {
    const frame = zipFrame(route, WIDTH, HEIGHT, 1);
    expect(frame.letter.x).toBeGreaterThan(WIDTH);
    // Skip the two corner points that close each shape far outside.
    expect(Math.max(...heights(frame.top).slice(2))).toBeLessThan(0);
    expect(Math.min(...heights(frame.bottom).slice(2))).toBeGreaterThan(HEIGHT);
  });

  it("flies into view with the cover still closed", () => {
    expect(approachFrame(route, WIDTH, HEIGHT, 0).letter.x).toBeLessThan(0);
    const landed = approachFrame(route, WIDTH, HEIGHT, 1);
    expect(landed.letter.x).toBeCloseTo(waitingSpot(WIDTH));
    for (const point of route) expect(landed.top).toContain(`${point.x.toFixed(1)} ${(point.y + 0.7).toFixed(1)}`);
  });

  it("sets off from the waiting spot without a jump", () => {
    const landed = approachFrame(route, WIDTH, HEIGHT, 1);
    expect(zipFrame(route, WIDTH, HEIGHT, 0, waitingSpot(WIDTH))).toEqual(landed);
    expect(zipFrame(route, WIDTH, HEIGHT, 1, waitingSpot(WIDTH)).letter.x).toBeGreaterThan(WIDTH);
  });

  it("reads the height between two samples", () => {
    expect(heightAt([{ x: 0, y: 10 }, { x: 10, y: 30 }], 5)).toBe(20);
    expect(heightAt(route, -999)).toBe(route[0].y);
    expect(heightAt(route, 999)).toBe(route.at(-1)!.y);
  });

  it("crosses the whole screen", () => {
    const numbers = crossingPath(1000, 600).match(/-?\d+/g)!.map(Number);
    expect(numbers[0]).toBeLessThan(0);
    expect(numbers.at(-2)).toBeGreaterThan(1000);
  });
});

describe("which clicks travel by letter", () => {
  const here = { origin: "https://mtm.test", pathname: "/work/" };
  const click = (href: string, extra: object = {}, attributes: { target?: string; download?: boolean } = {}) => {
    const link = { href, target: attributes.target ?? "", hasAttribute: () => !!attributes.download };
    return {
      button: 0,
      metaKey: false,
      ctrlKey: false,
      shiftKey: false,
      altKey: false,
      defaultPrevented: false,
      target: { closest: () => link },
      ...extra,
    };
  };
  const go = (value: ReturnType<typeof click>, from = here) => contactTarget(value, from, "/contact/");

  it("takes a plain click on a contact link, keeping what it asks for", () => {
    expect(go(click("https://mtm.test/contact/"))).toBe("/contact/");
    expect(go(click("/contact/?needs=seo"))).toBe("/contact/?needs=seo");
  });

  it.each([
    ["another page", click("/work/")],
    ["another site", click("https://other.test/contact/")],
    ["a new tab", click("/contact/", {}, { target: "_blank" })],
    ["a held key", click("/contact/", { ctrlKey: true })],
    ["a middle click", click("/contact/", { button: 1 })],
    ["a click already handled", click("/contact/", { defaultPrevented: true })],
    ["a download", click("/contact/", {}, { download: true })],
    ["no link at all", click("/contact/", { target: { closest: () => null } })],
  ])("leaves %s alone", (_label, value) => {
    expect(go(value)).toBeNull();
  });

  it("works on the French, Arabic and Spanish sites, where the address starts with the language", () => {
    const french = { ...here, pathname: "/fr/work/" };
    expect(contactTarget(click("/fr/contact/?needs=seo"), french, "/fr/contact/")).toBe("/fr/contact/?needs=seo");
    // The English link does not count on the French site, and the French one not on the contact page.
    expect(contactTarget(click("/contact/"), french, "/fr/contact/")).toBeNull();
    expect(contactTarget(click("/fr/contact/"), { ...here, pathname: "/fr/contact/" }, "/fr/contact/")).toBeNull();
  });

  it("does nothing on the contact page itself", () => {
    expect(go(click("/contact/"), { ...here, pathname: "/contact/" })).toBeNull();
  });
});

describe("the Arabic styles", () => {
  it("leave the letter alone: a script places it from the left edge", () => {
    const css = turnAround(".unzipLetter{position:absolute;left:0;top:0}.unzipBody{left:calc(var(--letter) / -2)}.card{margin-left:4px}");
    expect(css).toContain(".unzipLetter{position:absolute;left:0;top:0}");
    expect(css).toContain(".unzipBody{left:calc(var(--letter) / -2)}");
    // Everything else is still turned around.
    expect(css).toContain(".card{margin-right:4px}");
  });
});
