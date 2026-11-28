import { describe, expect, it } from "vitest";
import { ECLIPSE_MS, MARK } from "@/lib/eclipse";
import {
  apply,
  clampToReach,
  eclipseAt,
  HOLE_CENTRE,
  HOLE_RADIUS,
  HOME,
  project,
  REACH,
  rotation,
  shapeAt,
  size,
  transpose,
  unproject,
} from "@/lib/mark3d/geometry";
import { drift, restingSun, settled, spring } from "@/lib/mark3d/motion";

describe("the 3D mark", () => {
  it("matches the flat logo at rest", () => {
    const home = eclipseAt(0);
    expect(home.sun.x).toBeCloseTo(HOME.x);
    expect(home.radius).toBeCloseTo(size(MARK.sun.r));
    expect(home.bite).toBeCloseTo(size(MARK.bite));
    expect(eclipseAt(ECLIPSE_MS)).toEqual(home);
  });

  it("grows the sun and closes the ring as it reaches the middle", () => {
    const middle = shapeAt(HOLE_CENTRE);
    expect(middle.radius).toBeGreaterThan(shapeAt(HOME).radius);
    expect(middle.bite).toBeLessThan(HOLE_RADIUS);
    expect(shapeAt(HOME).radius).toBeCloseTo(size(MARK.sun.r));
  });

  it("keeps a moved sun within reach", () => {
    const far = clampToReach({ x: 4, y: 3, z: 0.1 });
    expect(Math.hypot(far.x, far.y)).toBeCloseTo(REACH);
    expect(far.z).toBe(0.1);
  });

  it("turns points and turns them back", () => {
    const matrix = rotation(0.7, -0.4);
    const point = { x: 0.3, y: -0.8, z: 0.2 };
    const back = apply(transpose(matrix), apply(matrix, point));
    expect(back.x).toBeCloseTo(point.x);
    expect(back.y).toBeCloseTo(point.y);
    expect(back.z).toBeCloseTo(point.z);
  });

  it("finds the same point under the pointer that it drew", () => {
    for (const [yaw, pitch, bob] of [
      [0, 0, 0],
      [0.5, -0.3, 0.04],
      [-0.9, 0.6, -0.05],
    ]) {
      const frame = { width: 300, height: 300, bob, matrix: rotation(yaw, pitch) };
      const point = { x: 0.62, y: 0.45, z: 0 };
      const on = project(point, frame);
      const found = unproject(on.x, on.y, frame)!;
      expect(found.x).toBeCloseTo(point.x, 4);
      expect(found.y).toBeCloseTo(point.y, 4);
    }
  });

  it("draws the middle of the mark in the middle of the view", () => {
    const frame = { width: 200, height: 200, bob: 0, matrix: rotation(0, 0) };
    expect(project({ x: 0, y: 0, z: 0 }, frame)).toMatchObject({ x: 100, y: 100 });
  });
});

describe("how the sun moves", () => {
  it("springs home and settles", () => {
    const sun = restingSun();
    sun.position = { x: -0.5, y: -0.6, z: 0 };
    for (let step = 0; step < 240; step++) spring(sun, HOME, 60, 12.5, 1 / 60);
    expect(settled(sun, HOME)).toBe(true);
  });

  it("drifts where it was thrown, slows down and stays within reach", () => {
    const sun = restingSun();
    sun.velocity = { x: 6, y: 4, z: 0 };
    for (let step = 0; step < 300; step++) {
      drift(sun, 1 / 60);
      expect(Math.hypot(sun.position.x, sun.position.y)).toBeLessThanOrEqual(REACH + 1e-9);
    }
    expect(Math.hypot(sun.velocity.x, sun.velocity.y)).toBeLessThan(0.01);
  });
});
