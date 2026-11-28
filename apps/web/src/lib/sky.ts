const HEIGHTS = [56, 24, 58, 32, 76, 48, 22, 62, 40, 72];

/** Where each note sits in the night sky, in percent: the newest on the right. */
export function skyPoints(count: number): { x: number; y: number }[] {
  return Array.from({ length: count }, (_, index) => ({
    x: count === 1 ? 50 : Math.round((92 - (index * 84) / (count - 1)) * 10) / 10,
    y: HEIGHTS[index % HEIGHTS.length],
  }));
}
