import { useId, type Ref } from "react";
import { MARK } from "@/lib/eclipse";

interface LogoProps {
  className?: string;
  label?: string;
  /** Needed to play the animation on this mark. */
  ref?: Ref<SVGSVGElement>;
}

/** The Eclipse mark. The ring sweeps in and the sun pops when it first appears. */
export default function Logo({ className, label, ref }: LogoProps) {
  const id = useId();
  const gradient = `${id}-light`;
  const cut = `${id}-cut`;
  const { ring, hole, sun, bite } = MARK;

  return (
    <svg
      ref={ref}
      className={className ? `logo ${className}` : "logo"}
      viewBox="0 0 24 24"
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      <defs>
        <linearGradient id={gradient} gradientUnits="userSpaceOnUse" x1="3" y1="5" x2="20" y2="22">
          <stop className="gA" offset="0" />
          <stop className="gB" offset="1" />
        </linearGradient>
        {/* White keeps, black cuts: a disc, minus its hole, minus the sun's bite. */}
        <mask id={cut} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
          <circle cx={ring.x} cy={ring.y} r={ring.r} fill="#fff" />
          <circle cx={hole.x} cy={hole.y} r={hole.r} fill="#000" />
          <circle data-part="bite" cx={sun.x} cy={sun.y} r={bite} fill="#000" />
        </mask>
      </defs>
      <g className="eclipseRing">
        <rect width="24" height="24" fill={`url(#${gradient})`} mask={`url(#${cut})`} />
      </g>
      <circle data-part="sun" className="eclipseSun" cx={sun.x} cy={sun.y} r={sun.r} />
    </svg>
  );
}
