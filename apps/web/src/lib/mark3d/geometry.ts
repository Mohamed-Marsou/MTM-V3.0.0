/**
 * The Eclipse mark as a 3D object: its measurements, how the camera sees it and
 * how a pointer finds a place on it. World units: the ring's radius is 1, the
 * centre of the 24-unit logo grid is the origin and y points up.
 */
import { eclipseFrame, MARK, type EclipseFrame } from "../eclipse";

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

const UNIT = 1 / MARK.ring.r;

export const toWorld = (x: number, y: number, z = 0): Vec3 => ({ x: (x - 12) * UNIT, y: (12 - y) * UNIT, z });
export const size = (units: number) => units * UNIT;

export const RING_CENTRE = toWorld(MARK.ring.x, MARK.ring.y);
export const HOLE_CENTRE = toWorld(MARK.hole.x, MARK.hole.y);
export const HOLE_RADIUS = size(MARK.hole.r);
export const HOME = toWorld(MARK.sun.x, MARK.sun.y);

/** The furthest the sun may be moved from the middle. */
export const REACH = 1.16;
/** Half the height of the view, in world units, where the mark sits. */
export const VIEW_HALF = 1.6;
export const CAMERA_Z = 5;

/** The sun and the gap it cuts, from a frame of the flat animation. */
export function fromFrame(frame: EclipseFrame): { sun: Vec3; radius: number; bite: number } {
  return { sun: toWorld(frame.x, frame.y), radius: size(frame.r), bite: size(frame.bite) };
}

export function eclipseAt(ms: number) {
  return fromFrame(eclipseFrame(ms));
}

/**
 * A sun moved by hand grows as it nears the middle of the ring, and its gap
 * narrows so the ring closes around it, just as in the animation.
 */
export function shapeAt(sun: Vec3): { radius: number; bite: number } {
  const span = Math.hypot(HOME.x - HOLE_CENTRE.x, HOME.y - HOLE_CENTRE.y);
  const near = Math.min(1, Math.hypot(sun.x - HOLE_CENTRE.x, sun.y - HOLE_CENTRE.y) / span);
  return { radius: size(5.3 + (MARK.sun.r - 5.3) * near), bite: size(5.8 + (MARK.bite - 5.8) * near) };
}

export function clampToReach(point: Vec3): Vec3 {
  const distance = Math.hypot(point.x, point.y);
  if (distance <= REACH) return point;
  const scale = REACH / distance;
  return { x: point.x * scale, y: point.y * scale, z: point.z };
}

/* ---------- Rotation: yaw about the vertical axis, then pitch ---------- */

/** Object space to view space, as a column-major 3x3 matrix. */
export function rotation(yaw: number, pitch: number): number[] {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cx = Math.cos(pitch);
  const sx = Math.sin(pitch);
  // Rx(pitch) * Ry(yaw)
  return [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy];
}

export function apply(m: number[], v: Vec3): Vec3 {
  return {
    x: m[0] * v.x + m[3] * v.y + m[6] * v.z,
    y: m[1] * v.x + m[4] * v.y + m[7] * v.z,
    z: m[2] * v.x + m[5] * v.y + m[8] * v.z,
  };
}

/** The transpose of a rotation is its inverse. */
export function transpose(m: number[]): number[] {
  return [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
}

/* ---------- The camera ---------- */

export interface Frame {
  width: number;
  height: number;
  /** Vertical drift of the floating mark. */
  bob: number;
  matrix: number[];
}

/** Where a point of the mark appears, in pixels from the top left of the view. */
export function project(point: Vec3, frame: Frame): { x: number; y: number; scale: number } {
  const view = apply(frame.matrix, point);
  const eyeY = view.y + frame.bob;
  const depth = CAMERA_Z - view.z;
  const factor = CAMERA_Z / depth;
  const half = frame.height / 2;
  return {
    x: frame.width / 2 + ((view.x * factor) / VIEW_HALF) * half,
    y: half - ((eyeY * factor) / VIEW_HALF) * half,
    /** Pixels per world unit at that depth. */
    scale: (factor / VIEW_HALF) * half,
  };
}

/** The point on the mark's face (z = 0) under a pointer, or null if edge-on. */
export function unproject(px: number, py: number, frame: Frame): Vec3 | null {
  const half = frame.height / 2;
  const target: Vec3 = { x: ((px - frame.width / 2) / half) * VIEW_HALF, y: ((half - py) / half) * VIEW_HALF, z: 0 };
  const eye: Vec3 = { x: 0, y: -frame.bob, z: CAMERA_Z };
  const ray: Vec3 = { x: target.x, y: target.y - frame.bob - eye.y, z: -CAMERA_Z };
  const inverse = transpose(frame.matrix);
  const origin = apply(inverse, eye);
  const direction = apply(inverse, ray);
  if (Math.abs(direction.z) < 1e-4) return null;
  const t = -origin.z / direction.z;
  if (t <= 0) return null;
  return { x: origin.x + direction.x * t, y: origin.y + direction.y * t, z: 0 };
}
