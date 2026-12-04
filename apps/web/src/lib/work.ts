/** Where each project's planet sits, in percent of the little solar system. */
const PLACES = [
  { x: 74, y: 30 },
  { x: 23, y: 66 },
  { x: 72, y: 82 },
  { x: 17, y: 17 },
  { x: 43, y: 85 },
  { x: 45, y: 8 },
];

/** The designed places come first; more projects are spread along an outer ring. */
export function planetPlace(index: number): { x: number; y: number } {
  if (index < PLACES.length) return PLACES[index];
  const angle = ((index - PLACES.length) * 137.5 + 200) * (Math.PI / 180);
  const round = (value: number) => Math.round(value * 10) / 10;
  return { x: round(50 + 40 * Math.cos(angle)), y: round(50 + 40 * Math.sin(angle)) };
}
