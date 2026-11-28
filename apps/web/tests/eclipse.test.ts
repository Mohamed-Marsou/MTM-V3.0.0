import { describe, expect, it } from "vitest";
import { ECLIPSE_MS, eclipseFrame, MARK } from "@/lib/eclipse";

const times = Array.from({ length: ECLIPSE_MS / 5 + 1 }, (_, index) => index * 5);
const fromHole = (frame: { x: number; y: number }) => Math.hypot(frame.x - MARK.hole.x, frame.y - MARK.hole.y);

describe("the eclipse animation", () => {
  it("starts and ends on the resting mark", () => {
    const home = { x: MARK.sun.x, y: MARK.sun.y, r: MARK.sun.r, bite: MARK.bite };
    expect(eclipseFrame(0)).toEqual(home);
    expect(eclipseFrame(ECLIPSE_MS)).toEqual(home);
    expect(eclipseFrame(ECLIPSE_MS + 1000)).toEqual(home);
  });

  it("moves the sun inside, grows it and leaves the ring whole", () => {
    const biggest = times.map(eclipseFrame).reduce((best, frame) => (frame.r > best.r ? frame : best));
    expect(biggest.r).toBeGreaterThan(MARK.sun.r + 1);
    expect(fromHole(biggest)).toBeLessThan(0.01);
    // The gap fits inside the hole, so nothing is cut out of the ring.
    expect(biggest.bite).toBeLessThan(MARK.hole.r);
    expect(biggest.r).toBeLessThan(MARK.hole.r);
  });

  it("keeps a halo around the sun and never jumps", () => {
    let previous = eclipseFrame(0);
    for (const time of times) {
      const frame = eclipseFrame(time);
      expect(frame.bite).toBeGreaterThan(frame.r);
      expect(Math.hypot(frame.x - previous.x, frame.y - previous.y)).toBeLessThan(0.5);
      expect(Math.abs(frame.r - previous.r)).toBeLessThan(0.25);
      previous = frame;
    }
  });
});
