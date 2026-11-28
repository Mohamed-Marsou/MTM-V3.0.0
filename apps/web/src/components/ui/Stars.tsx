import type { CSSProperties } from "react";
import { makeStars } from "@/lib/stars";

/** The scattered, twinkling sky behind a page's first screen. */
export default function Stars({ count }: { count: number }) {
  return (
    <div className="starfield" aria-hidden="true">
      {makeStars(count).map((star, index) => (
        <span
          key={index}
          className={`st ${star.kind}`}
          style={
            {
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: star.size,
              height: star.size,
              animationDuration: `${star.duration}s`,
              animationDelay: `-${star.delay}s`,
            } as CSSProperties
          }
        />
      ))}
      <span className="shoot sh1" />
      <span className="shoot sh2" />
    </div>
  );
}
