/**
 * The Eclipse mark and its animation, on the mark's 24 unit grid: a ring, the
 * hole inside it, and a small sun that takes a bite out of the top corner.
 */
export const MARK = {
  ring: { x: 11.5, y: 12.5, r: 11 },
  hole: { x: 12.2, y: 13.2, r: 6.2 },
  sun: { x: 18.8, y: 5.2, r: 4.2 },
  /** Radius of the gap the sun cuts out of the ring. */
  bite: 6.2,
} as const;

// One run, in milliseconds: the sun moves inside (the ring closes), grows,
// rests, then shrinks back home.
const MOVE_IN = 420;
const GROW = 300;
const REST = 180;
const GO_HOME = 460;
export const ECLIPSE_MS = MOVE_IN + GROW + REST + GO_HOME;
/** The big mark on the home page moves at a calmer pace than the small ones. */
export const HERO_PACE = 1.35;

/** The sun at its biggest. The hole is wider, so a thin dark halo stays. */
const BIG = 5.3;
/** Narrower than the hole, so once the sun is inside the ring is whole. */
const INNER_BITE = 5.8;

export interface EclipseFrame {
  x: number;
  y: number;
  r: number;
  bite: number;
}

const HOME: EclipseFrame = { x: MARK.sun.x, y: MARK.sun.y, r: MARK.sun.r, bite: MARK.bite };

const mix = (from: number, to: number, t: number) => from + (to - from) * t;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
// Overshoots a little before settling.
const easeOutBack = (t: number) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;

/** Where the sun is, how big it is, and how wide its gap is, `ms` into a run. */
export function eclipseFrame(ms: number): EclipseFrame {
  if (ms <= 0 || ms >= ECLIPSE_MS) return HOME;
  const centre = { x: MARK.hole.x, y: MARK.hole.y, bite: INNER_BITE };

  if (ms < MOVE_IN) {
    const t = easeInOut(ms / MOVE_IN);
    return { x: mix(HOME.x, centre.x, t), y: mix(HOME.y, centre.y, t), r: HOME.r, bite: mix(HOME.bite, centre.bite, t) };
  }
  if (ms < MOVE_IN + GROW) {
    return { ...centre, r: mix(HOME.r, BIG, easeOutBack((ms - MOVE_IN) / GROW)) };
  }
  if (ms < MOVE_IN + GROW + REST) {
    return { ...centre, r: BIG };
  }
  const t = easeInOut((ms - MOVE_IN - GROW - REST) / GO_HOME);
  return {
    x: mix(centre.x, HOME.x, t),
    y: mix(centre.y, HOME.y, t),
    // It shrinks a little ahead of the journey back.
    r: mix(BIG, HOME.r, Math.min(1, t * 1.5)),
    bite: mix(centre.bite, HOME.bite, t),
  };
}

function draw(svg: SVGSVGElement, frame: EclipseFrame) {
  const place = (part: string, radius: number) => {
    const circle = svg.querySelector(`[data-part="${part}"]`);
    circle?.setAttribute("cx", frame.x.toFixed(3));
    circle?.setAttribute("cy", frame.y.toFixed(3));
    circle?.setAttribute("r", radius.toFixed(3));
  };
  place("sun", frame.r);
  place("bite", frame.bite);
}

/**
 * Runs the animation once on a mark; a pace above 1 is slower. Returns a function
 * that stops it and resets the mark.
 */
export function playEclipse(svg: SVGSVGElement, onDone: () => void, pace = 1): () => void {
  let request = 0;
  let start: number | null = null;
  const step = (now: number) => {
    start ??= now;
    const elapsed = (now - start) / pace;
    draw(svg, eclipseFrame(elapsed));
    if (elapsed < ECLIPSE_MS) request = requestAnimationFrame(step);
    else onDone();
  };
  request = requestAnimationFrame(step);
  return () => {
    cancelAnimationFrame(request);
    draw(svg, HOME);
  };
}
