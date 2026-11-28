/**
 * Whether the page should hold still: the device asks for less motion, or the
 * visitor paused motion in the footer (see lib/prefs.ts).
 */
export const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";

export function deviceReducesMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia(REDUCE_QUERY).matches;
}

export function motionPaused(): boolean {
  return typeof document !== "undefined" && document.documentElement.dataset.motion === "paused";
}

export function motionOff(): boolean {
  return motionPaused() || deviceReducesMotion();
}
