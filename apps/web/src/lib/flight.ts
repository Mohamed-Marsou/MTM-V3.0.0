/** Small helpers for the letters that fly across the screen. */

export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
/** Starts gently and leaves fast, like something thrown. */
export const takeOff = (t: number) => t * t * (2 - t * 0.7) * (1 / 1.3);

/**
 * Calls `frame` with 0 to 1 over `duration` milliseconds. Returns a stop.
 * No frame counts for more than `longestStep`, so a busy moment holds the
 * flight back instead of skipping over it.
 */
export function animate(duration: number, frame: (t: number) => void, done?: () => void, longestStep = Infinity): () => void {
  let request = 0;
  let last: number | null = null;
  let spent = 0;
  const step = (now: number) => {
    if (last !== null) spent += Math.min(longestStep, Math.max(0, now - last));
    last = now;
    const t = Math.min(1, spent / duration);
    frame(t);
    if (t < 1) request = requestAnimationFrame(step);
    else done?.();
  };
  request = requestAnimationFrame(step);
  return () => cancelAnimationFrame(request);
}

export interface Place {
  x: number;
  y: number;
  /** Direction of travel, in degrees. */
  angle: number;
}

/** Where a traveller is, `t` of the way along a path, and which way it heads. */
export function alongPath(path: Pick<SVGPathElement, "getPointAtLength">, length: number, t: number): Place {
  const at = Math.min(length, Math.max(0, t * length));
  const point = path.getPointAtLength(at);
  const before = path.getPointAtLength(Math.max(0, at - 2));
  const after = path.getPointAtLength(Math.min(length, at + 2));
  return { x: point.x, y: point.y, angle: (Math.atan2(after.y - before.y, after.x - before.x) * 180) / Math.PI };
}

/**
 * The route of a sent letter: from the middle of the screen, a dip to the left,
 * a climb over the top, then away past the right edge.
 */
export function departurePath(width: number, height: number): string {
  const x = width / 2;
  const y = height / 2;
  const at = (dx: number, dy: number) => `${Math.round(x + dx * width)} ${Math.round(y + dy * height)}`;
  return `M ${at(0, 0)} C ${at(-0.34, 0.04)} ${at(-0.36, 0.34)} ${at(-0.1, 0.26)} S ${at(0.02, -0.34)} ${at(0.24, -0.22)} S ${at(0.4, 0.14)} ${at(0.72, -0.34)}`;
}
