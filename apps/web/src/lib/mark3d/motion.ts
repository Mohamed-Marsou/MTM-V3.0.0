/**
 * How the 3D mark moves: a sun that follows the hand, drifts where it is left and
 * glides home, and a ring that turns with inertia and floats. Pure functions, so
 * they can be tested without a screen.
 */
import { clampToReach, HOME, type Vec3 } from "./geometry";

/** How long the sun floats where it was left before it returns. */
export const FLOAT_MS = 5000;

export interface Body {
  position: Vec3;
  velocity: Vec3;
}

export const restingSun = (): Body => ({ position: { ...HOME }, velocity: { x: 0, y: 0, z: 0 } });

/** One step of a damped spring pulling each axis toward its target. */
export function spring(body: Body, target: Vec3, stiffness: number, damping: number, dt: number): void {
  for (const axis of ["x", "y", "z"] as const) {
    const force = (target[axis] - body.position[axis]) * stiffness - body.velocity[axis] * damping;
    body.velocity[axis] += force * dt;
    body.position[axis] += body.velocity[axis] * dt;
  }
}

/** Free drifting that slows down and stays within reach. */
export function drift(body: Body, dt: number): void {
  const slow = Math.exp(-2.6 * dt);
  body.velocity.x *= slow;
  body.velocity.y *= slow;
  body.position.x += body.velocity.x * dt;
  body.position.y += body.velocity.y * dt;
  body.position.z += (0 - body.position.z) * Math.min(1, dt * 6);
  const inside = clampToReach(body.position);
  if (inside !== body.position) {
    body.position = inside;
    // Reaching the edge turns the sun back, gently.
    body.velocity.x *= -0.35;
    body.velocity.y *= -0.35;
  }
}

export const settled = (body: Body, target: Vec3) =>
  Math.hypot(body.position.x - target.x, body.position.y - target.y, body.position.z - target.z) < 0.002 &&
  Math.hypot(body.velocity.x, body.velocity.y, body.velocity.z) < 0.01;

export function limit(value: number, max: number): number {
  return Math.max(-max, Math.min(max, value));
}
