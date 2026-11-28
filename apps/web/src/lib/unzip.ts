/**
 * The way to the contact page: a letter crosses the screen on a winding route
 * and the cover opens behind it like a zip. This file is the geometry, kept apart
 * from the screen so it can be tested.
 */
/** Smooth from start to finish, with no sudden rush in the middle. */
const glide = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;

export interface Point {
  x: number;
  y: number;
}

/** How long the letter takes to cross and open the cover, in milliseconds. */
export const UNZIP_MS = 2400;
/** The letter is gone at this share of the time. */
const CROSSED = 0.72;
/** The two halves start to leave at this share of the time. */
const PARTING = 0.52;

/** The route across the middle of the screen, running past both edges. */
export function crossingPath(width: number, height: number): string {
  // On a tall screen the curves are made gentler, so the route stays smooth.
  const curve = Math.min(1, 0.4 + (0.6 * width) / height);
  const at = (x: number, y: number) => `${Math.round(x * width)} ${Math.round((0.5 + (y - 0.5) * curve) * height)}`;
  return `M ${at(-0.2, 0.56)} C ${at(0, 0.7)} ${at(0.14, 0.72)} ${at(0.26, 0.56)} S ${at(0.4, 0.28)} ${at(0.52, 0.42)} S ${at(0.66, 0.74)} ${at(0.8, 0.54)} S ${at(1.04, 0.28)} ${at(1.2, 0.42)}`;
}

/** The height of the route at `x`, between the samples either side of it. */
export function heightAt(route: Point[], x: number): number {
  if (x <= route[0].x) return route[0].y;
  const next = route.findIndex((point) => point.x >= x);
  if (next < 0) return route[route.length - 1].y;
  const a = route[next - 1] ?? route[next];
  const b = route[next];
  return b.x === a.x ? b.y : a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);
}

const line = (points: Point[]) => points.map((point) => `${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(" L ");
const clamp = (value: number) => Math.min(1, Math.max(0, value));

export interface ZipFrame {
  /** The two halves of the cover, as SVG paths. */
  top: string;
  bottom: string;
  /** The teeth along each half, only where the letter has already been. */
  topTeeth: string;
  bottomTeeth: string;
  letter: Point & { angle: number };
}

/** What the screen shows `t` of the way through, from 0 to 1. */
export function zipFrame(route: Point[], width: number, height: number, t: number): ZipFrame {
  const from = route[0].x;
  const to = route[route.length - 1].x;
  const x = from + (to - from) * glide(clamp(t / CROSSED));
  // After the letter, both halves slide right out of sight.
  const parting = clamp((t - PARTING) / (1 - PARTING)) ** 2 * height * 1.15;

  const opening = (at: number) => {
    const behind = x - at;
    return parting + (behind > 0 ? height * 0.17 * (1 - Math.exp(-behind / (width * 0.28))) : 0);
  };
  // Closed halves overlap by a hair, so no line shows between them.
  const upper = route.map((point) => ({ x: point.x, y: point.y - opening(point.x) + (opening(point.x) ? 0 : 0.7) }));
  const lower = route.map((point) => ({ x: point.x, y: point.y + opening(point.x) - (opening(point.x) ? 0 : 0.7) }));

  const teeth = (edge: Point[]) => {
    const passed = edge.filter((point) => point.x < x);
    return passed.length ? `M ${line([...passed, { x, y: heightAt(edge, x) }])}` : "";
  };

  const y = heightAt(route, x);
  const angle = (Math.atan2(heightAt(route, x + 12) - heightAt(route, x - 12), 24) * 180) / Math.PI;
  const edge = 40;

  return {
    top: `M ${from - edge} ${-height} L ${to + edge} ${-height} L ${line([...upper].reverse())} Z`,
    bottom: `M ${from - edge} ${height * 2} L ${to + edge} ${height * 2} L ${line([...lower].reverse())} Z`,
    topTeeth: teeth(upper),
    bottomTeeth: teeth(lower),
    letter: { x, y, angle },
  };
}

interface Click {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  defaultPrevented: boolean;
  target: unknown;
}

/**
 * The address to travel to, when a click is a plain one on a link to the contact
 * page from some other page. Anything else is left to the browser.
 */
export function contactTarget(click: Click, here: { origin: string; pathname: string }, contactPath: string): string | null {
  if (click.defaultPrevented || click.button !== 0 || click.metaKey || click.ctrlKey || click.shiftKey || click.altKey) return null;
  const link = (click.target as Partial<Element> | null)?.closest?.("a[href]") as HTMLAnchorElement | null | undefined;
  if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return null;
  const url = new URL(link.href, here.origin);
  if (url.origin !== here.origin || url.pathname !== contactPath || here.pathname === contactPath) return null;
  return `${url.pathname}${url.search}${url.hash}`;
}
