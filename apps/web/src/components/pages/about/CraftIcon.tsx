import type { ReactNode } from "react";
import type { CraftIconName } from "@/content/about";

/**
 * One drawing for each craft, on a 24 unit grid. The parts marked a, b and c
 * move when the tile wakes up (styles/sections/_craft-icons.scss). These are
 * drawings of what each tool is for, not the tools' logos.
 */
const ART: Record<CraftIconName, ReactNode> = {
  // Code tags that open around a slash.
  php: (
    <>
      <path className="a" d="M7.5 7l-5 5 5 5" />
      <path className="b" d="M16.5 7l5 5-5 5" />
      <path className="c" d="M13.8 5l-3.6 14" />
    </>
  ),
  // Layers of a back end that lift apart.
  laravel: (
    <>
      <path className="a" d="M12 3l9 4.5-9 4.5-9-4.5z" />
      <path className="b" d="M3 12.2l9 4.5 9-4.5" />
      <path className="c" d="M3 16.6l9 4.5 9-4.5" />
    </>
  ),
  // A solid block that turns.
  dotnet: (
    <>
      <path className="a" d="M12 2.8l8 4.6v9.2l-8 4.6-8-4.6V7.4z" />
      <path className="b" d="M4 7.4l8 4.6 8-4.6M12 12v9.2" />
    </>
  ),
  // A bolt that strikes.
  next: (
    <>
      <path className="a" d="M13 2.5L5 13.5h6l-1 8 9-11.5h-6.5z" />
      <path className="b" d="M3.5 5.5l2.5 2M20.5 18.5L18 16.5" />
    </>
  ),
  // Orbits around a centre.
  react: (
    <>
      <ellipse cx="12" cy="12" rx="10" ry="4" />
      <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" />
      <circle className="c" cx="12" cy="12" r="1.7" />
    </>
  ),
  // Braces around a check that draws itself.
  typescript: (
    <>
      <path className="a" d="M7.5 4C4.5 4 6.5 10.5 3 12c3.5 1.5 1.5 8 4.5 8" />
      <path className="b" d="M16.5 4c3 0 1 6.5 4.5 8-3.5 1.5-1.5 8-4.5 8" />
      <path className="c" pathLength={1} d="M8.8 12.4l2.3 2.3 4.2-4.8" />
    </>
  ),
  // A stack of data.
  sql: (
    <>
      <path className="a" d="M4.5 6c0-1.7 3.4-3 7.5-3s7.5 1.3 7.5 3-3.4 3-7.5 3-7.5-1.3-7.5-3z" />
      <path className="b" d="M4.5 10.5c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3" />
      <path className="c" d="M4.5 6v12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6" />
    </>
  ),
  // A shopping bag that swings.
  shopify: (
    <>
      <path className="a" d="M8.8 10V6.8a3.2 3.2 0 0 1 6.4 0V10" />
      <path className="b" d="M5 8h14l-1.1 12.5H6.1z" />
    </>
  ),
  // A pencil writing on a page.
  wordpress: (
    <>
      <path className="b" d="M13 3.5H5.5a1 1 0 0 0-1 1v15a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V15" />
      <path className="c" pathLength={1} d="M8 9h4M8 12.5h2.5M8 16h6" />
      <path className="a" d="M12.5 14.5l.8-3.2 6.4-6.4a1.7 1.7 0 0 1 2.4 2.4l-6.4 6.4z" />
    </>
  ),
  // A parcel dropping into a cart.
  commerce: (
    <>
      <path className="b" d="M2.5 4H5l2.4 11.2h10.2L20.5 8H6" />
      <path className="a" d="M11 3h4.5v3.2H11z" />
      <g className="c">
        <circle cx="9" cy="19.2" r="1.4" />
        <circle cx="16.5" cy="19.2" r="1.4" />
      </g>
    </>
  ),
  // A phone that buzzes.
  mobile: (
    <>
      <path d="M8.5 2.5h7a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2z" />
      <path d="M11 18.5h2" />
      <circle className="c" cx="17.5" cy="4.5" r="2" />
      <path className="a" d="M3.5 9v6M20.5 9v6" />
    </>
  ),
  // A screen filling with lines.
  desktop: (
    <>
      <path d="M3 4.5h18v12H3z" />
      <path d="M8.5 20.5h7M12 16.5v4" />
      <path className="a" pathLength={1} d="M7 8.5h10" />
      <path className="b" pathLength={1} d="M7 12.5h6" />
    </>
  ),
  // Bars that grow.
  dashboard: (
    <>
      <path d="M3.5 3.5v17h17" />
      <path className="a" d="M8 17v-5" />
      <path className="b" d="M12.5 17V7" />
      <path className="c" d="M17 17v-8" />
    </>
  ),
  // A palette with three dabs of paint.
  brand: (
    <>
      <path d="M12 3a9 9 0 1 0 0 18c1.4 0 2.1-1 1.7-2.2-.4-1.4.4-2.6 1.9-2.6H18a3 3 0 0 0 3-3C21 7.4 17 3 12 3z" />
      <circle className="a" cx="7.5" cy="12" r="1.3" />
      <circle className="b" cx="10" cy="7.8" r="1.3" />
      <circle className="c" cx="15" cy="7.8" r="1.3" />
    </>
  ),
  // A pen nib drawing a line.
  logo: (
    <>
      <g className="a">
        <path d="M12 2.5l5.5 9.5-2.5 6.5H9L6.5 12z" />
        <path d="M12 2.5v7.8" />
        <circle cx="12" cy="12" r="1.6" />
      </g>
      <path className="c" pathLength={1} d="M5 21.5h14" />
    </>
  ),
  // A new star, with a spark beside it.
  spark: (
    <>
      <path className="a" d="M10.5 3.5l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />
      <path className="b" d="M18.5 15.5v5M16 18h5" />
      <path className="c" d="M18.5 3.5v3M17 5h3" />
    </>
  ),
  // A layout whose blocks settle into place.
  layout: (
    <>
      <path d="M3 4.5h18v15H3z" />
      <path className="a" d="M3 9h18" />
      <path className="b" d="M9 9v10.5" />
      <path className="c" d="M12.5 12.5h5v3.5h-5z" />
    </>
  ),
  // A magnifier that searches, over a rising line.
  search: (
    <g className="a">
      <circle cx="10.5" cy="10.5" r="7" />
      <path d="M20.5 20.5l-4.8-4.8" />
      <path className="c" pathLength={1} d="M7 12.5l2.5-3 2 1.8 3-3.8" />
    </g>
  ),
  // A cloud taking an upload.
  hosting: (
    <>
      <path className="a" d="M7.5 17.5H7a4.3 4.3 0 0 1-.4-8.6 6 6 0 0 1 11.4 1.3 3.7 3.7 0 0 1-.5 7.3h-1" />
      <path className="b" d="M12 21v-8.5M8.8 15.5L12 12.3l3.2 3.2" />
    </>
  ),
  // A flask with rising bubbles.
  testing: (
    <>
      <path d="M9 3h6M10 3v6l-5.2 9.2A1.9 1.9 0 0 0 6.5 21h11a1.9 1.9 0 0 0 1.7-2.8L14 9V3" />
      <path d="M7.4 15h9.2" />
      <circle className="a" cx="10.5" cy="18" r=".9" />
      <circle className="b" cx="14" cy="17.5" r=".7" />
    </>
  ),
};

export default function CraftIcon({ name }: { name: CraftIconName }) {
  return (
    <svg className={`craftIcon ci-${name}`} viewBox="0 0 24 24" aria-hidden="true">
      {ART[name]}
    </svg>
  );
}
