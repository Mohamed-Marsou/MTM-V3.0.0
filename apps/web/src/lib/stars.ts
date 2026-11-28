export interface Star {
  kind: "stA" | "stB" | "stC";
  /** Percent of the hero. */
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
}

/**
 * A fixed scatter: the same input always gives the same sky, so the server and
 * the browser agree.
 */
export function makeStars(count: number): Star[] {
  return Array.from({ length: count }, (_, index) => {
    const random = (seed: number) => {
      const value = Math.sin((index + 1) * seed) * 43758.5453;
      return value - Math.floor(value);
    };
    const round = (value: number) => Math.round(value * 100) / 100;
    const glint = index % 9 === 0;
    return {
      kind: glint ? "stC" : index % 3 === 0 ? "stB" : "stA",
      x: round(random(12.9898) * 100),
      y: round(random(78.233) * 100),
      size: glint ? 10 : round(1.2 + random(39.42) * 1.6),
      duration: round(7 + random(11.13) * 11),
      delay: round(random(5.71) * 18),
    };
  });
}
