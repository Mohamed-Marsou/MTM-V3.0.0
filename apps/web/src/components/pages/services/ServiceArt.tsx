import type { Service } from "@mtm/shared";
import type { CSSProperties } from "react";

const heights = [42, 64, 50, 82, 60, 94, 74];

/** A small moving drawing for each service. */
export default function ServiceArt({ art }: { art: Service["art"] }) {
  switch (art) {
    case "site":
      return (
        <div className="svArt svArtDesign" aria-hidden="true">
          <b className="disp">Aa</b>
          <span className="sw">
            <i />
            <i />
            <i />
            <i />
            <i />
          </span>
          <span className="pills">
            <i />
            <i />
          </span>
        </div>
      );
    case "store":
      return (
        <div className="svArt svArtStore" aria-hidden="true">
          {[0, 1, 2].map((item) => (
            <span key={item} style={{ "--i": item } as CSSProperties}>
              <i />
              <b />
            </span>
          ))}
          <em />
        </div>
      );
    case "app":
      return (
        <div className="svArt svArtDash" aria-hidden="true">
          <span className="kp">
            <i />
            <i />
            <i />
          </span>
          <span className="bars">
            {heights.map((height, index) => (
              <i key={index} style={{ "--h": `${height}%` } as CSSProperties} />
            ))}
          </span>
        </div>
      );
    case "managed":
      return (
        <div className="svArt svArtLaunch" aria-hidden="true">
          {["Hosting", "Updates", "Fixes", "Report"].map((check, index) => (
            <span key={check} style={{ "--i": index } as CSSProperties}>
              {check}
            </span>
          ))}
          <b>Live</b>
        </div>
      );
  }
}
