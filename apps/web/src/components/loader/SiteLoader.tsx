import { MARK } from "@/lib/eclipse";
import { LOADER_ID } from "@/lib/loader";

/** The mark alone, centred, while the site loads. The head script animates it. */
export default function SiteLoader() {
  const { ring, hole, sun, bite } = MARK;
  return (
    <div id={LOADER_ID} className="loader" aria-hidden="true">
      <div className="loaderStage">
        <span className="loaderGlow" />
        <span className="loaderOrbit">
          <i />
        </span>
        <svg viewBox="0 0 24 24">
          <defs>
            <linearGradient id="loaderLight" gradientUnits="userSpaceOnUse" x1="3" y1="5" x2="20" y2="22">
              <stop className="gA" offset="0" />
              <stop className="gB" offset="1" />
            </linearGradient>
            <mask id="loaderCut" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
              <circle cx={ring.x} cy={ring.y} r={ring.r} fill="#fff" />
              <circle cx={hole.x} cy={hole.y} r={hole.r} fill="#000" />
              {/* The head script is already moving these two when React arrives. */}
              <circle data-part="bite" cx={sun.x} cy={sun.y} r={bite} fill="#000" suppressHydrationWarning />
            </mask>
          </defs>
          <g className="loaderRing">
            <rect width="24" height="24" fill="url(#loaderLight)" mask="url(#loaderCut)" />
          </g>
          <circle data-part="sun" className="loaderSun" cx={sun.x} cy={sun.y} r={sun.r} suppressHydrationWarning />
        </svg>
      </div>
    </div>
  );
}
