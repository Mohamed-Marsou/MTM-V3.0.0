/** Contrast between two colours, measured the way the accessibility guidelines do. */

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const channel = parseInt(hex.slice(at, at + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Between 1 and 21, for colours written like "#a7a9ba". */
export function contrastRatio(first: string, second: string): number {
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

/** Rounded down, so a near miss never reads as a pass. */
export const ratioText = (ratio: number) => (Math.floor(ratio * 10) / 10).toFixed(1);

export const LEVELS = [
  { label: "Body text, AA", need: 4.5 },
  { label: "Large text, AA", need: 3 },
  { label: "Body text, AAA", need: 7 },
] as const;
